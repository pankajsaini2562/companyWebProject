import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Generate JWT access token
 */
const generateAccessToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '15m' }
  );
};

/**
 * Generate JWT refresh token
 */
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d' }
  );
};

/**
 * Register new user
 */
export const registerUser = async (userData) => {
  const { email, password, firstName, lastName, phone, role = 'EMPLOYEE' } = userData;

  // Check if user already exists
  const existingUser = await prisma.user.findUnique({
    where: { email }
  });

  if (existingUser) {
    throw new ApiError(400, 'User with this email already exists');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 12);

  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      firstName,
      lastName,
      phone,
      role
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      role: true,
      status: true,
      createdAt: true
    }
  });

  // Generate tokens
  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

  // Save refresh token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      refreshToken,
      refreshTokenExp: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days
    }
  });

  return {
    user,
    accessToken,
    refreshToken
  };
};

/**
 * Login user
 */
export const loginUser = async (email, password) => {
  // Find user
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    throw new ApiError(401, 'Invalid email or password');
  }

  // Check if account is active
  if (user.status !== 'ACTIVE') {
    throw new ApiError(401, 'Your account is not active. Please contact administrator.');
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    // Increment failed login count
    await prisma.user.update({
      where: { id: user.id },
      data: {
        failedLoginCount: user.failedLoginCount + 1
      }
    });

    throw new ApiError(401, 'Invalid email or password');
  }

  // Reset failed login count and update last login
  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginCount: 0,
      lastLogin: new Date()
    }
  });

  // Generate tokens
  const accessToken = generateAccessToken(user.id);
  const refreshToken = generateRefreshToken(user.id);

  // Save refresh token
  await prisma.user.update({
    where: { id: user.id },
    data: {
      refreshToken,
      refreshTokenExp: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    }
  });

  // Return user data (exclude password)
  const { password: _, ...userWithoutPassword } = user;

  return {
    user: userWithoutPassword,
    accessToken,
    refreshToken
  };
};

/**
 * Refresh access token
 */
export const refreshAccessToken = async (refreshToken) => {
  try {
    // Verify refresh token
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

    // Find user and verify stored refresh token
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId }
    });

    if (!user || user.refreshToken !== refreshToken) {
      throw new ApiError(401, 'Invalid refresh token');
    }

    // Check if refresh token is expired
    if (user.refreshTokenExp && new Date(user.refreshTokenExp) < new Date()) {
      throw new ApiError(401, 'Refresh token expired');
    }

    // Generate new access token
    const accessToken = generateAccessToken(user.id);

    return { accessToken };
  } catch (error) {
    throw new ApiError(401, 'Invalid refresh token');
  }
};

/**
 * Logout user
 */
export const logoutUser = async (userId) => {
  // Clear refresh token
  await prisma.user.update({
    where: { id: userId },
    data: {
      refreshToken: null,
      refreshTokenExp: null
    }
  });

  return { message: 'Logged out successfully' };
};

/**
 * Get current user profile
 */
export const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      profileImage: true,
      role: true,
      status: true,
      emailVerified: true,
      lastLogin: true,
      createdAt: true,
      employee: {
        select: {
          id: true,
          employeeCode: true,
          department: true,
          designation: true,
          dateOfJoining: true,
          branch: {
            select: {
              id: true,
              name: true,
              city: true
            }
          }
        }
      }
    }
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  return user;
};

/**
 * Update user profile
 */
export const updateProfile = async (userId, updateData) => {
  const { firstName, lastName, phone, profileImage } = updateData;

  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(firstName && { firstName }),
      ...(lastName && { lastName }),
      ...(phone && { phone }),
      ...(profileImage && { profileImage })
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      phone: true,
      profileImage: true,
      role: true
    }
  });

  return user;
};

/**
 * Change password
 */
export const changePassword = async (userId, currentPassword, newPassword) => {
  // Get user
  const user = await prisma.user.findUnique({
    where: { id: userId }
  });

  if (!user) {
    throw new ApiError(404, 'User not found');
  }

  // Verify current password
  const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

  if (!isPasswordValid) {
    throw new ApiError(401, 'Current password is incorrect');
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(newPassword, 12);

  // Update password
  await prisma.user.update({
    where: { id: userId },
    data: {
      password: hashedPassword
    }
  });

  return { message: 'Password changed successfully' };
};

/**
 * Request password reset
 */
export const requestPasswordReset = async (email) => {
  const user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    // Don't reveal that user doesn't exist
    return { message: 'If the email exists, a password reset link has been sent' };
  }

  // Generate reset token (in production, save this to database with expiry)
  const resetToken = jwt.sign(
    { userId: user.id },
    process.env.JWT_SECRET,
    { expiresIn: '1h' }
  );

  // TODO: Send email with reset link
  // await sendPasswordResetEmail(user.email, resetToken);

  return {
    message: 'If the email exists, a password reset link has been sent',
    // For development only - remove in production
    resetToken: process.env.NODE_ENV === 'development' ? resetToken : undefined
  };
};

/**
 * Reset password
 */
export const resetPassword = async (resetToken, newPassword) => {
  try {
    // Verify reset token
    const decoded = jwt.verify(resetToken, process.env.JWT_SECRET);

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);

    // Update password
    await prisma.user.update({
      where: { id: decoded.userId },
      data: {
        password: hashedPassword
      }
    });

    return { message: 'Password reset successfully' };
  } catch (error) {
    throw new ApiError(400, 'Invalid or expired reset token');
  }
};
