import * as meetingRepository from './repository.js';
import { AppError } from '../../../utils/errors.js';

export const createMeeting = async (meetingData, userId, userRole) => {
  // Validate time
  const start = new Date(meetingData.startTime);
  const end = new Date(meetingData.endTime);
  
  if (end <= start) {
    throw new AppError('End time must be after start time', 400);
  }
  
  return await meetingRepository.createMeeting(meetingData, userId);
};

export const getMeetings = async (filters, pagination, userId, userRole) => {
  return await meetingRepository.findMeetings(filters, pagination, userId, userRole);
};

export const getMeetingById = async (id, userId, userRole) => {
  const meeting = await meetingRepository.findMeetingById(id);
  if (!meeting) {
    throw new AppError('Meeting not found', 404);
  }
  return meeting;
};

export const updateMeeting = async (id, updateData, userId, userRole) => {
  const meeting = await meetingRepository.findMeetingById(id);
  if (!meeting) {
    throw new AppError('Meeting not found', 404);
  }
  
  // Validate time if updating
  if (updateData.startTime && updateData.endTime) {
    const start = new Date(updateData.startTime);
    const end = new Date(updateData.endTime);
    if (end <= start) {
      throw new AppError('End time must be after start time', 400);
    }
  }
  
  return await meetingRepository.updateMeeting(id, updateData);
};

export const deleteMeeting = async (id, userId, userRole) => {
  const meeting = await meetingRepository.findMeetingById(id);
  if (!meeting) {
    throw new AppError('Meeting not found', 404);
  }
  return await meetingRepository.deleteMeeting(id);
};

export const getUserMeetings = async (userId, fromDate, toDate) => {
  return await meetingRepository.getUserMeetings(userId, fromDate, toDate);
};

export const getMeetingStatistics = async (userId, userRole) => {
  return await meetingRepository.getMeetingStats(userId, userRole);
};
