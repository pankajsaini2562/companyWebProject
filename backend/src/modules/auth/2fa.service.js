import speakeasy from 'speakeasy';
import QRCode from 'qrcode';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export const generate2FASecret = async (userId) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  
  if (!user) {
    throw new Error('User not found');
  }

  // Generate secret
  const secret = speakeasy.generateSecret({
    name: `CRM System (${user.email})`,
    length: 32,
  });

  // Store secret in database (encrypted in production)
  await prisma.user.update({
    where: { id: userId },
    data: {
      twoFactorSecret: secret.base32,
      twoFactorEnabled: false, // Not enabled until verified
    },
  });

  // Generate QR code
  const qrCodeDataURL = await QRCode.toDataURL(secret.otpauth_url);

  return {
    secret: secret.base32,
    qrCode: qrCodeDataURL,
    manualEntryKey: secret.base32,
  };
};

export const verify2FAToken = (secret, token) => {
  const verified = speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token,
    window: 2, // Allow 2 time steps before/after for clock skew
  });

  return verified;
};

export const enable2FA = async (userId, token) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || !user.twoFactorSecret) {
    throw new Error('2FA secret not found');
  }

  // Verify the token
  const isValid = verify2FAToken(user.twoFactorSecret, token);

  if (!isValid) {
    throw new Error('Invalid verification code');
  }

  // Enable 2FA
  await prisma.user.update({
    where: { id: userId },
    data: { twoFactorEnabled: true },
  });

  // Generate backup codes
  const backupCodes = generateBackupCodes();
  
  // Store backup codes (hash them in production)
  await prisma.user.update({
    where: { id: userId },
    data: {
      twoFactorBackupCodes: backupCodes,
    },
  });

  return { success: true, backupCodes };
};

export const disable2FA = async (userId, password) => {
  // Verify password before disabling
  // (Password verification should be done in the controller)
  
  await prisma.user.update({
    where: { id: userId },
    data: {
      twoFactorEnabled: false,
      twoFactorSecret: null,
      twoFactorBackupCodes: null,
    },
  });

  return { success: true };
};

export const verify2FALogin = async (userId, token) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user || !user.twoFactorSecret || !user.twoFactorEnabled) {
    throw new Error('2FA not enabled for this user');
  }

  // Check if it's a backup code
  if (user.twoFactorBackupCodes && user.twoFactorBackupCodes.includes(token)) {
    // Remove used backup code
    const updatedCodes = user.twoFactorBackupCodes.filter(code => code !== token);
    await prisma.user.update({
      where: { id: userId },
      data: { twoFactorBackupCodes: updatedCodes },
    });
    return { success: true, usedBackupCode: true };
  }

  // Verify normal TOTP token
  const isValid = verify2FAToken(user.twoFactorSecret, token);

  if (!isValid) {
    throw new Error('Invalid 2FA code');
  }

  return { success: true, usedBackupCode: false };
};

const generateBackupCodes = (count = 10) => {
  const codes = [];
  for (let i = 0; i < count; i++) {
    const code = Math.random().toString(36).substr(2, 8).toUpperCase();
    codes.push(code);
  }
  return codes;
};

export default {
  generate2FASecret,
  verify2FAToken,
  enable2FA,
  disable2FA,
  verify2FALogin,
};
