import { z } from 'zod';

// Meeting type and status
export const MeetingType = z.enum(['ONLINE', 'IN_PERSON', 'PHONE']);
export const MeetingStatus = z.enum(['SCHEDULED', 'COMPLETED', 'CANCELLED', 'RESCHEDULED']);

// Create meeting schema
export const createMeetingSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(1000).optional(),
  type: MeetingType.default('ONLINE'),
  
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
  
  location: z.string().max(500).optional(), // Physical location or meeting link
  
  attendeeIds: z.array(z.string().uuid()).min(1, 'At least one attendee required'),
  
  leadId: z.string().uuid().optional(),
  clientId: z.string().uuid().optional(),
  
  agenda: z.string().max(2000).optional(),
  notes: z.string().max(5000).optional(),
  
  status: MeetingStatus.default('SCHEDULED'),
});

export const updateMeetingSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  description: z.string().max(1000).optional(),
  type: MeetingType.optional(),
  
  startTime: z.string().datetime().optional(),
  endTime: z.string().datetime().optional(),
  
  location: z.string().max(500).optional(),
  attendeeIds: z.array(z.string().uuid()).optional(),
  
  agenda: z.string().max(2000).optional(),
  notes: z.string().max(5000).optional(),
  
  status: MeetingStatus.optional(),
});

export const searchMeetingSchema = z.object({
  search: z.string().optional(),
  status: MeetingStatus.optional(),
  type: MeetingType.optional(),
  fromDate: z.string().datetime().optional(),
  toDate: z.string().datetime().optional(),
  page: z.string().regex(/^\d+$/).transform(Number).optional().default('1'),
  limit: z.string().regex(/^\d+$/).transform(Number).optional().default('10'),
});
