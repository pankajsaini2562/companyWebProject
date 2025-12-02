import { z } from 'zod';

export const startTimerSchema = z.object({
  description: z.string().min(1).max(200).optional(),
});

export const stopTimerSchema = z.object({
  entryId: z.string().uuid(),
});

export const logActivitySchema = z.object({
  activityType: z.string().min(1).max(50),
  duration: z.number().int().positive(), // in minutes
  description: z.string().optional(),
});

export default {
  startTimerSchema,
  stopTimerSchema,
  logActivitySchema,
};
