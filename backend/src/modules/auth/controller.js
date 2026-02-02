import { asyncHandler } from "../../middleware/error.middleware.js";
import * as authService from "./service.js";
import * as otpService from "./otp.service.js";
import * as twoFactorService from "./2fa.service.js";
import * as devicesService from "./devices.service.js";
import {
  registerSchema,
  loginSchema,
  refreshTokenSchema,
  updateProfileSchema,
  changePasswordSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from "./validation.js";

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register new user
 * @access  Public
 */
export const register = asyncHandler(async (req, res) => {
  // Validate request body
  const validatedData = registerSchema.parse(req.body);

  // Register user
  const result = await authService.registerUser(validatedData);

  res.status(201).json({
    success: true,
    message: "User registered successfully",
    data: result,
  });
});

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user
 * @access  Public
 */
export const login = asyncHandler(async (req, res) => {
  // Validate request body
  const { email, password } = loginSchema.parse(req.body);

  // Login user
  const result = await authService.loginUser(email, password);

  res.json({
    success: true,
    message: "Login successful",
    data: result,
  });
});

/**
 * @route   POST /api/v1/auth/refresh-token
 * @desc    Refresh access token
 * @access  Public
 */
export const refreshToken = asyncHandler(async (req, res) => {
  // Validate request body
  const { refreshToken } = refreshTokenSchema.parse(req.body);

  // Refresh token
  const result = await authService.refreshAccessToken(refreshToken);

  res.json({
    success: true,
    message: "Token refreshed successfully",
    data: result,
  });
});

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user
 * @access  Private
 */
export const logout = asyncHandler(async (req, res) => {
  // Logout user
  const result = await authService.logoutUser(req.user.id);

  res.json({
    success: true,
    message: result.message,
  });
});

/**
 * @route   GET /api/v1/auth/me
 * @desc    Get current user profile
 * @access  Private
 */
export const getMe = asyncHandler(async (req, res) => {
  // Get current user
  const user = await authService.getCurrentUser(req.user.id);

  res.json({
    success: true,
    data: user,
  });
});

/**
 * @route   PUT /api/v1/auth/update-profile
 * @desc    Update user profile
 * @access  Private
 */
export const updateProfile = asyncHandler(async (req, res) => {
  // Validate request body
  const validatedData = updateProfileSchema.parse(req.body);

  // Update profile
  const user = await authService.updateProfile(req.user.id, validatedData);

  res.json({
    success: true,
    message: "Profile updated successfully",
    data: user,
  });
});

/**
 * @route   PUT /api/v1/auth/change-password
 * @desc    Change user password
 * @access  Private
 */
export const changePassword = asyncHandler(async (req, res) => {
  // Validate request body
  const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);

  // Change password
  const result = await authService.changePassword(
    req.user.id,
    currentPassword,
    newPassword,
  );

  res.json({
    success: true,
    message: result.message,
  });
});

/**
 * @route   POST /api/v1/auth/forgot-password
 * @desc    Request password reset
 * @access  Public
 */
export const forgotPassword = asyncHandler(async (req, res) => {
  // Validate request body
  const { email } = forgotPasswordSchema.parse(req.body);

  // Request password reset
  const result = await authService.requestPasswordReset(email);

  res.json({
    success: true,
    message: result.message,
    ...(result.resetToken && { resetToken: result.resetToken }),
  });
});

/**
 * @route   POST /api/v1/auth/reset-password
 * @desc    Reset password
 * @access  Public
 */
export const resetPassword = asyncHandler(async (req, res) => {
  // Validate request body
  const { resetToken, newPassword } = resetPasswordSchema.parse(req.body);

  // Reset password
  const result = await authService.resetPassword(resetToken, newPassword);

  res.json({
    success: true,
    message: result.message,
  });
});

// ============================================================================
// OTP CONTROLLERS
// ============================================================================

export const sendOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const result = await otpService.sendOTP(email, "verification");
  res.json({
    success: true,
    message: "OTP sent successfully",
    data: { expiresAt: result.expiresAt },
  });
});

export const verifyOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const result = otpService.verifyOTP(email, otp);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: result.message,
      attemptsLeft: result.attemptsLeft,
    });
  }

  res.json({
    success: true,
    message: result.message,
  });
});

export const resendOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const result = await otpService.resendOTP(email);
  res.json({
    success: true,
    message: "OTP resent successfully",
    data: { expiresAt: result.expiresAt },
  });
});

// ============================================================================
// 2FA CONTROLLERS
// ============================================================================

export const setup2FA = asyncHandler(async (req, res) => {
  const result = await twoFactorService.generate2FASecret(req.user.id);
  res.json({
    success: true,
    message: "2FA setup initiated",
    data: result,
  });
});

export const enable2FA = asyncHandler(async (req, res) => {
  const { token } = req.body;
  const result = await twoFactorService.enable2FA(req.user.id, token);
  res.json({
    success: true,
    message: "2FA enabled successfully",
    data: result,
  });
});

export const disable2FA = asyncHandler(async (req, res) => {
  await twoFactorService.disable2FA(req.user.id, req.body.password);
  res.json({
    success: true,
    message: "2FA disabled successfully",
  });
});

export const verify2FA = asyncHandler(async (req, res) => {
  const { token } = req.body;
  const result = await twoFactorService.verify2FALogin(req.user.id, token);
  res.json({
    success: true,
    message: "2FA verified successfully",
    data: result,
  });
});

// ============================================================================
// DEVICE & SESSION MANAGEMENT
// ============================================================================

export const getDevices = asyncHandler(async (req, res) => {
  const devices = await devicesService.getUserDevices(req.user.id);
  res.json({
    success: true,
    data: devices,
  });
});

export const revokeDevice = asyncHandler(async (req, res) => {
  await devicesService.revokeDevice(req.user.id, req.params.id);
  res.json({
    success: true,
    message: "Device revoked successfully",
  });
});

export const revokeAllDevices = asyncHandler(async (req, res) => {
  await devicesService.revokeAllDevices(req.user.id);
  res.json({
    success: true,
    message: "All devices revoked successfully",
  });
});

export const getSessions = asyncHandler(async (req, res) => {
  const sessions = await devicesService.getUserSessions(req.user.id);
  res.json({
    success: true,
    data: sessions,
  });
});

export const revokeSession = asyncHandler(async (req, res) => {
  await devicesService.revokeSession(req.user.id, req.params.id);
  res.json({
    success: true,
    message: "Session revoked successfully",
  });
});

export const revokeAllSessions = asyncHandler(async (req, res) => {
  await devicesService.revokeAllSessions(req.user.id);
  res.json({
    success: true,
    message: "All sessions revoked successfully",
  });
});
