import { asyncHandler } from '../../../middleware/error.middleware.js';
import * as assessmentService from './service.js';
import {
  createAssessmentSchema,
  createQuestionSchema,
  submitAssessmentSchema,
} from './validation.js';

export const createAssessment = asyncHandler(async (req, res) => {
  const validatedData = createAssessmentSchema.parse(req.body);
  const assessment = await assessmentService.createAssessment(validatedData);
  res.status(201).json({ success: true, message: 'Assessment created', data: assessment });
});

export const getAssessments = asyncHandler(async (req, res) => {
  const result = await assessmentService.getAssessments(req.query);
  res.json({ success: true, data: result.assessments, pagination: result.pagination });
});

export const getAssessmentById = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.getAssessmentById(req.params.id);
  if (!assessment) {
    return res.status(404).json({ success: false, message: 'Assessment not found' });
  }
  res.json({ success: true, data: assessment });
});

export const updateAssessment = asyncHandler(async (req, res) => {
  const assessment = await assessmentService.updateAssessment(req.params.id, req.body);
  res.json({ success: true, message: 'Assessment updated', data: assessment });
});

export const deleteAssessment = asyncHandler(async (req, res) => {
  await assessmentService.deleteAssessment(req.params.id);
  res.json({ success: true, message: 'Assessment deleted' });
});

export const addQuestion = asyncHandler(async (req, res) => {
  const validatedData = createQuestionSchema.parse(req.body);
  const question = await assessmentService.addQuestion(validatedData);
  res.status(201).json({ success: true, message: 'Question added', data: question });
});

export const submitAssessment = asyncHandler(async (req, res) => {
  const { assessmentId, answers } = submitAssessmentSchema.parse(req.body);
  const submission = await assessmentService.submitAssessment(assessmentId, req.user.id, answers);
  res.status(201).json({ success: true, message: 'Assessment submitted', data: submission });
});

export const getMySubmissions = asyncHandler(async (req, res) => {
  const submissions = await assessmentService.getUserSubmissions(req.user.id);
  res.json({ success: true, data: submissions });
});

export const getSubmissionById = asyncHandler(async (req, res) => {
  const submission = await assessmentService.getSubmissionById(req.params.id);
  if (!submission) {
    return res.status(404).json({ success: false, message: 'Submission not found' });
  }
  res.json({ success: true, data: submission });
});

export const getAnalytics = asyncHandler(async (req, res) => {
  const analytics = await assessmentService.getAssessmentAnalytics(req.params.id);
  res.json({ success: true, data: analytics });
});

export default {
  createAssessment,
  getAssessments,
  getAssessmentById,
  updateAssessment,
  deleteAssessment,
  addQuestion,
  submitAssessment,
  getMySubmissions,
  getSubmissionById,
  getAnalytics,
};
