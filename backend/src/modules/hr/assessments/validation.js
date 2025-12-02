import { z } from 'zod';

export const createAssessmentSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().optional(),
  duration: z.number().int().positive(), // in minutes
  passingScore: z.number().min(0).max(100).default(70),
  isActive: z.boolean().default(true),
});

export const createQuestionSchema = z.object({
  assessmentId: z.string().uuid(),
  question: z.string().min(5),
  type: z.enum(['MULTIPLE_CHOICE', 'TRUE_FALSE', 'SHORT_ANSWER']),
  options: z.array(z.string()).optional(),
  correctAnswer: z.string(),
  points: z.number().int().positive().default(1),
});

export const submitAssessmentSchema = z.object({
  assessmentId: z.string().uuid(),
  answers: z.record(z.string()), // questionId -> answer
});

export default {
  createAssessmentSchema,
  createQuestionSchema,
  submitAssessmentSchema,
};
