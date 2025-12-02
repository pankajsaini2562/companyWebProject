import { z } from 'zod';

// Pipeline stage schema
export const createPipelineStageSchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  order: z.number().int().min(0).default(0),
  color: z.string().regex(/^#[0-9A-F]{6}$/i).optional(), // Hex color
  probability: z.number().min(0).max(100).default(0), // Win probability %
  isActive: z.boolean().default(true),
});

export const updatePipelineStageSchema = createPipelineStageSchema.partial();

export const searchPipelineStageSchema = z.object({
  search: z.string().optional(),
  isActive: z.boolean().optional(),
});

// Move lead to stage
export const moveLeadToStageSchema = z.object({
  stageId: z.string().uuid(),
  notes: z.string().max(1000).optional(),
});
