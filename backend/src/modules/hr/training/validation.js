import { z } from 'zod';

export const createTrainingCourseSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().optional(),
  videoUrl: z.string().url().optional(),
  duration: z.number().int().positive().optional(),
  category: z.string().min(2).max(50),
  content: z.string().optional(),
  isActive: z.boolean().default(true),
});

export const updateTrainingCourseSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  description: z.string().optional(),
  videoUrl: z.string().url().optional(),
  duration: z.number().int().positive().optional(),
  category: z.string().min(2).max(50).optional(),
  content: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const enrollCourseSchema = z.object({
  courseId: z.string().uuid(),
  userId: z.string().uuid().optional(),
});

export const updateProgressSchema = z.object({
  progress: z.number().min(0).max(100),
});

export default {
  createTrainingCourseSchema,
  updateTrainingCourseSchema,
  enrollCourseSchema,
  updateProgressSchema,
};
