import express from 'express';
import * as authController from './controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = express.Router();

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh-token', authController.refreshToken);
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password', authController.resetPassword);

// OTP routes (public)
router.post('/send-otp', authController.sendOTP);
router.post('/verify-otp', authController.verifyOTP);
router.post('/resend-otp', authController.resendOTP);

// Protected routes
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.put('/update-profile', authenticate, authController.updateProfile);
router.put('/change-password', authenticate, authController.changePassword);

// 2FA routes (protected)
router.post('/setup-2fa', authenticate, authController.setup2FA);
router.post('/enable-2fa', authenticate, authController.enable2FA);
router.post('/disable-2fa', authenticate, authController.disable2FA);
router.post('/verify-2fa', authenticate, authController.verify2FA);

// Device & Session management (protected)
router.get('/devices', authenticate, authController.getDevices);
router.delete('/devices/:id', authenticate, authController.revokeDevice);
router.delete('/devices', authenticate, authController.revokeAllDevices);

router.get('/sessions', authenticate, authController.getSessions);
router.delete('/sessions/:id', authenticate, authController.revokeSession);
router.delete('/sessions', authenticate, authController.revokeAllSessions);

export default router;

