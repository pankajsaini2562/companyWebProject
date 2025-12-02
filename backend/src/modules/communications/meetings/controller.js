import * as meetingService from './service.js';
import { createMeetingSchema, updateMeetingSchema, searchMeetingSchema } from './validation.js';
import logger from '../../../utils/logger.js';

export const createMeeting = async (req, res, next) => {
  try {
    const validatedData = createMeetingSchema.parse(req.body);
    const meeting = await meetingService.createMeeting(validatedData, req.user.id, req.user.role);
    logger.info(`Meeting created: ${meeting.id} by user: ${req.user.id}`);
    res.status(201).json({ success: true, message: 'Meeting created successfully', data: meeting });
  } catch (error) {
    next(error);
  }
};

export const getMeetings = async (req, res, next) => {
  try {
    const validatedQuery = searchMeetingSchema.parse(req.query);
    const filters = { search: validatedQuery.search, status: validatedQuery.status, type: validatedQuery.type, fromDate: validatedQuery.fromDate, toDate: validatedQuery.toDate };
    const pagination = { page: validatedQuery.page, limit: validatedQuery.limit };
    const result = await meetingService.getMeetings(filters, pagination, req.user.id, req.user.role);
    res.json({ success: true, message: 'Meetings fetched successfully', data: result.meetings, pagination: result.pagination });
  } catch (error) {
    next(error);
  }
};

export const getMeetingById = async (req, res, next) => {
  try {
    const meeting = await meetingService.getMeetingById(req.params.id, req.user.id, req.user.role);
    res.json({ success: true, message: 'Meeting fetched successfully', data: meeting });
  } catch (error) {
    next(error);
  }
};

export const updateMeeting = async (req, res, next) => {
  try {
    const validatedData = updateMeetingSchema.parse(req.body);
    const meeting = await meetingService.updateMeeting(req.params.id, validatedData, req.user.id, req.user.role);
    res.json({ success: true, message: 'Meeting updated successfully', data: meeting });
  } catch (error) {
    next(error);
  }
};

export const deleteMeeting = async (req, res, next) => {
  try {
    await meetingService.deleteMeeting(req.params.id, req.user.id, req.user.role);
    res.json({ success: true, message: 'Meeting deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const getUserMeetings = async (req, res, next) => {
  try {
    const { fromDate, toDate } = req.query;
    const meetings = await meetingService.getUserMeetings(req.user.id, fromDate, toDate);
    res.json({ success: true, message: 'User meetings fetched successfully', data: meetings });
  } catch (error) {
    next(error);
  }
};

export const getMeetingStatistics = async (req, res, next) => {
  try {
    const stats = await meetingService.getMeetingStatistics(req.user.id, req.user.role);
    res.json({ success: true, message: 'Meeting statistics fetched successfully', data: stats });
  } catch (error) {
    next(error);
  }
};
