import { PrismaClient } from '@prisma/client';
import nodemailer from 'nodemailer';

const otpStore = new Map();
const OTP_EXPIRY = 5 * 60 * 1000;
const MAX_ATTEMPTS = 3;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

export const generateOTP = (length = 6) => {
  const digits = '0123456789';
  let otp = '';
  for (let i = 0; i < length; i++) {
    otp += digits[Math.floor(Math.random() * 10)];
  }
  return otp;
};

export const sendOTP = async (email, purpose = 'verification') => {
  const otp = generateOTP();
  const expiresAt = Date.now() + OTP_EXPIRY;

  otpStore.set(email, {
    otp,
    expiresAt,
    attempts: 0,
    purpose,
  });

  const mailOptions = {
    from: process.env.SMTP_FROM || 'noreply@crm.com',
    to: email,
    subject: `Your OTP Code - ${purpose}`,
    html: `
      <div style="font-family: Arial, sans-serif; padding: 20px;">
        <h2>Your OTP Code</h2>
        <p>Your one-time password (OTP) is:</p>
        <h1 style="color: #4F46E5; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
        <p>This code will expire in 5 minutes.</p>
        <p>If you didn't request this code, please ignore this email.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true, expiresAt };
  } catch (error) {
    console.error('Failed to send OTP:', error);
    throw new Error('Failed to send OTP email');
  }
};

export const verifyOTP = (email, otp) => {
  const stored = otpStore.get(email);

  if (!stored) {
    return { success: false, message: 'OTP not found or expired' };
  }

  if (Date.now() > stored.expiresAt) {
    otpStore.delete(email);
    return { success: false, message: 'OTP has expired' };
  }

  if (stored.attempts >= MAX_ATTEMPTS) {
    otpStore.delete(email);
    return { success: false, message: 'Maximum attempts exceeded' };
  }

  if (stored.otp !== otp) {
    stored.attempts++;
    return { success: false, message: 'Invalid OTP', attemptsLeft: MAX_ATTEMPTS - stored.attempts };
  }

  otpStore.delete(email);
  return { success: true, message: 'OTP verified successfully' };
};

export const resendOTP = async (email) => {
  otpStore.delete(email);
  return await sendOTP(email);
};

export default {
  sendOTP,
  verifyOTP,
  resendOTP,
  generateOTP,
};
