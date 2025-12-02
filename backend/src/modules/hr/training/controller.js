import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as trainingService from './service.js';
import {
  createTrainingCourseSchema,
  updateTrainingCourseSchema,
  enrollCourseSchema,
  updateProgressSchema,
} from './validation.js';

/**
 * @route   POST /api/v1/hr/training/courses
 * @desc    Create training course
 * @access  Private (ADMIN, HR)
 */
export const createCourse = asyncHandler(async (req, res) => {
  const validatedData = createTrainingCourseSchema.parse(req.body);
  
  const course = await trainingService.createCourse(validatedData);
  
  res.status(201).json({
    success: true,
    message: 'Training course created successfully',
    data: course,
  });
});

/**
 * @route   GET /api/v1/hr/training/courses
 * @desc    Get all courses
 * @access  Private
 */
export const getCourses = asyncHandler(async (req, res) => {
  const result = await trainingService.getCourses(req.query);
  
  res.json({
    success: true,
    data: result.courses,
    pagination: result.pagination,
  });
});

/**
 * @route   GET /api/v1/hr/training/courses/:id
 * @desc    Get course by ID
 * @access  Private
 */
export const getCourseById = asyncHandler(async (req, res) => {
  const course = await trainingService.getCourseById(req.params.id);
  
  if (!course) {
    return res.status(404).json({
      success: false,
      message: 'Course not found',
    });
  }
  
  res.json({
    success: true,
    data: course,
  });
});

/**
 * @route   PUT /api/v1/hr/training/courses/:id
 * @desc    Update course
 * @access  Private (ADMIN, HR)
 */
export const updateCourse = asyncHandler(async (req, res) => {
  const validatedData = updateTrainingCourseSchema.parse(req.body);
  
  const course = await trainingService.updateCourse(req.params.id, validatedData);
  
  res.json({
    success: true,
    message: 'Course updated successfully',
    data: course,
  });
});

/**
 * @route   DELETE /api/v1/hr/training/courses/:id
 * @desc    Delete course
 * @access  Private (ADMIN, HR)
 */
export const deleteCourse = asyncHandler(async (req, res) => {
  await trainingService.deleteCourse(req.params.id);
  
  res.json({
    success: true,
    message: 'Course deleted successfully',
  });
});

/**
 * @route   POST /api/v1/hr/training/enroll
 * @desc    Enroll in course
 * @access  Private
 */
export const enrollCourse = asyncHandler(async (req, res) => {
  const { courseId } = enrollCourseSchema.parse(req.body);
  const userId = req.body.userId || req.user.id;
  
  const enrollment = await trainingService.enrollUser(courseId, userId);
  
  res.status(201).json({
    success: true,
    message: 'Enrolled successfully',
    data: enrollment,
  });
});

/**
 * @route   GET /api/v1/hr/training/my-courses
 * @desc    Get user's enrolled courses
 * @access  Private
 */
export const getMyCourses = asyncHandler(async (req, res) => {
  const enrollments = await trainingService.getUserEnrollments(req.user.id);
  
  res.json({
    success: true,
    data: enrollments,
  });
});

/**
 * @route   PUT /api/v1/hr/training/courses/:id/progress
 * @desc    Update course progress
 * @access  Private
 */
export const updateProgress = asyncHandler(async (req, res) => {
  const { progress } = updateProgressSchema.parse(req.body);
  
  const enrollment = await trainingService.updateProgress(
    req.params.id,
    req.user.id,
    progress
  );
  
  res.json({
    success: true,
    message: 'Progress updated',
    data: enrollment,
  });
});

/**
 * @route   POST /api/v1/hr/training/courses/:id/complete
 * @desc    Mark course as complete
 * @access  Private
 */
export const completeCourse = asyncHandler(async (req, res) => {
  const enrollment = await trainingService.completeCourse(req.params.id, req.user.id);
  
  res.json({
    success: true,
    message: 'Course completed!',
    data: enrollment,
  });
});

/**
 * @route   GET /api/v1/hr/training/courses/:id/certificate
 * @desc    Generate course certificate
 * @access  Private
 */
export const getCertificate = asyncHandler(async (req, res) => {
  const certificate = await trainingService.generateCertificate(req.params.id, req.user.id);
  
  res.json({
    success: true,
    message: 'Certificate generated',
    data: certificate,
  });
});

/**
 * @route   GET /api/v1/hr/training/courses/:id/statistics
 * @desc    Get course statistics
 * @access  Private (ADMIN, HR)
 */
export const getCourseStatistics = asyncHandler(async (req, res) => {
  const stats = await trainingService.getCourseStatistics(req.params.id);
  
  res.json({
    success: true,
    data: stats,
  });
});

export default {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  enrollCourse,
  getMyCourses,
  updateProgress,
  completeCourse,
  getCertificate,
  getCourseStatistics,
};
