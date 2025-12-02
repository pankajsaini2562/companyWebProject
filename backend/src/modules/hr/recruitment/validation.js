import { z } from 'zod';

// Create recruitment schema
export const createJobPostingSchema = z.object({
  title: z.string().min(2).max(200),
  department: z.string().min(2).max(100),
  location: z.string().min(2).max(100),
  employmentType: z.enum(['FULL_TIME', 'PART_TIME', 'CONTRACT', 'INTERNSHIP']),
  experience: z.string().max(100), // e.g., "2-5 years"
  
  description: z.string().min(10),
  requirements: z.string().min(10),
  responsibilities: z.string().min(10),
  
  salary: z.string().optional(), // e.g., "$50k-$70k" or "Competitive"
  benefits: z.string().optional(),
  
  status: z.enum(['DRAFT', 'OPEN', 'CLOSED']).default('DRAFT'),
  
  openings: z.number().int().positive().default(1),
  deadline: z.string().datetime().optional(),
});

// Application status
export const ApplicationStatus = z.enum([
  'APPLIED',
  'SCREENING',
  'INTERVIEW_SCHEDULED',
  'INTERVIEWED',
  'OFFER',
  'REJECTED',
  'WITHDRAWN',
  'HIRED'
]);

// Create application schema
export const createApplicationSchema = z.object({
  jobPostingId: z.string().uuid(),
  candidateName: z.string().min(2).max(200),
  email: z.string().email(),
  phone: z.string().min(10).max(15),
  
  resume: z.string(), // File path
  coverLetter: z.string().optional(),
  
  experience: z.number().min(0).max(50), // years
  currentCompany: z.string().max(200).optional(),
  expectedSalary: z.string().max(100).optional(),
  
  status: ApplicationStatus.default('APPLIED'),
});

// Update schemas
export const updateJobPostingSchema = createJobPostingSchema.partial();
export const updateApplicationSchema = z.object({
  status: ApplicationStatus,
  notes: z.string().optional(),
  interviewDate: z.string().datetime().optional(),
});

// Search schemas
export const searchJobPostingSchema = z.object({
  search: z.string().optional(),
  status: z.enum(['DRAFT', 'OPEN', 'CLOSED']).optional(),
  department: z.string().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
});

export const searchApplicationSchema = z.object({
  search: z.string().optional(),
  status: ApplicationStatus.optional(),
  jobPostingId: z.string().uuid().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
});
