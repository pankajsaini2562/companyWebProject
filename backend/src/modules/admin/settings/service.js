import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all system settings
 */
export const getSettings = async () => {
  const settings = await prisma.systemSettings.findMany({
    orderBy: [
      { category: 'asc' },
      { key: 'asc' }
    ]
  });

  // Group settings by category
  const groupedSettings = settings.reduce((acc, setting) => {
    if (!acc[setting.category]) {
      acc[setting.category] = [];
    }
    acc[setting.category].push(setting);
    return acc;
  }, {});

  return groupedSettings;
};

/**
 * Get setting by key
 */
export const getSettingByKey = async (key) => {
  const setting = await prisma.systemSettings.findUnique({
    where: { key }
  });

  if (!setting) {
    throw new ApiError(404, 'Setting not found');
  }

  return setting;
};

/**
 * Update setting value
 */
export const updateSetting = async (key, value) => {
  // Check if setting exists
  const existingSetting = await prisma.systemSettings.findUnique({
    where: { key }
  });

  if (!existingSetting) {
    throw new ApiError(404, 'Setting not found');
  }

  const setting = await prisma.systemSettings.update({
    where: { key },
    data: { value },
  });

  return setting;
};

/**
 * Create or update setting
 */
export const upsertSetting = async (data) => {
  const setting = await prisma.systemSettings.upsert({
    where: { key: data.key },
    update: {
      value: data.value,
      description: data.description,
    },
    create: {
      key: data.key,
      value: data.value,
      category: data.category || 'general',
      description: data.description,
    },
  });

  return setting;
};
