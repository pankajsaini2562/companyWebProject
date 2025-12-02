import { PrismaClient } from '@prisma/client';
import { UAParser } from 'ua-parser-js';

const prisma = new PrismaClient();

export const registerDevice = async (userId, req) => {
  const ua = new UAParser(req.headers['user-agent']);
  const browser = ua.getBrowser();
  const os = ua.getOS();
  const device = ua.getDevice();

  const deviceInfo = {
    userId,
    deviceName: `${browser.name} on ${os.name}`,
    deviceType: device.type || 'desktop',
    browser: browser.name,
    os: os.name,
    ipAddress: req.ip || req.connection.remoteAddress,
    userAgent: req.headers['user-agent'],
    lastActive: new Date(),
   isActive: true,
  };

  const existingDevice = await prisma.device.findFirst({
    where: {
      userId,
      userAgent: deviceInfo.userAgent,
      ipAddress: deviceInfo.ipAddress,
    },
  });

  if (existingDevice) {
    return await prisma.device.update({
      where: { id: existingDevice.id },
      data: { lastActive: new Date(), isActive: true },
    });
  }

  return await prisma.device.create({
    data: deviceInfo,
  });
};

export const getUserDevices = async (userId) => {
  return await prisma.device.findMany({
    where: { userId, isActive: true },
    orderBy: { lastActive: 'desc' },
  });
};

export const revokeDevice = async (userId, deviceId) => {
  const device = await prisma.device.findFirst({
    where: { id: deviceId, userId },
  });

  if (!device) {
    throw new Error('Device not found');
  }

  return await prisma.device.update({
    where: { id: deviceId },
    data: { isActive: false },
  });
};

export const revokeAllDevices = async (userId, exceptDeviceId = null) => {
  const where = { userId, isActive: true };

  if (exceptDeviceId) {
    where.id = { not: exceptDeviceId };
  }

  return await prisma.device.updateMany({
    where,
    data: { isActive: false },
  });
};

export const createSession = async (userId, deviceId, token) => {
  return await prisma.session.create({
    data: {
      userId,
      deviceId,
      token,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      isActive: true,
    },
  });
};

export const getUserSessions = async (userId) => {
  return await prisma.session.findMany({
    where: {
      userId,
      isActive: true,
      expiresAt: { gt: new Date() },
    },
    include: {
      device: {
        select: {
          deviceName: true,
          deviceType: true,
          ipAddress: true,
          lastActive: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const revokeSession = async (userId, sessionId) => {
  const session = await prisma.session.findFirst({
    where: { id: sessionId, userId },
  });

  if (!session) {
    throw new Error('Session not found');
  }

  return await prisma.session.update({
    where: { id: sessionId },
    data: { isActive: false },
  });
};

export const revokeAllSessions = async (userId, exceptSessionId = null) => {
  const where = { userId, isActive: true };

  if (exceptSessionId) {
    where.id = { not: exceptSessionId };
  }

  return await prisma.session.updateMany({
    where,
    data: { isActive: false },
  });
};

export const updateDeviceActivity = async (deviceId) => {
  return await prisma.device.update({
    where: { id: deviceId },
    data: { lastActive: new Date() },
  });
};

export default {
  registerDevice,
  getUserDevices,
  revokeDevice,
  revokeAllDevices,
  createSession,
  getUserSessions,
  revokeSession,
  revokeAllSessions,
  updateDeviceActivity,
};
