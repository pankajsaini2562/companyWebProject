import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as settingsService from './service.js';

/**
 * @route   GET /api/v1/admin/settings
 * @desc    Get all system settings
 * @access  Private (Admin only)
 */
export const getSettings = asyncHandler(async (req, res) => {
  const settings = await settingsService.getSettings();

  res.json({
    success: true,
    data: settings
  });
});

/**
 * @route   GET /api/v1/admin/settings/:key
 * @desc    Get setting by key
 * @access  Private (Admin only)
 */
export const getSettingByKey = asyncHandler(async (req, res) => {
  const setting = await settingsService.getSettingByKey(req.params.key);

  res.json({
    success: true,
    data: setting
  });
});

/**
 * @route   PUT /api/v1/admin/settings/:key
 * @desc    Update setting value
 * @access  Private (Admin only)
 */
export const updateSetting = asyncHandler(async (req, res) => {
  const { value } = req.body;
  const setting = await settingsService.updateSetting(req.params.key, value);

  res.json({
    success: true,
    message: 'Setting updated successfully',
    data: setting
  });
});
