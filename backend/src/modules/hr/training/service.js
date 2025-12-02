import { PrismaClient } from '@prisma/client';
import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

// Training Courses CRUD
export const createCourse = async (courseData) => {
  return await prisma.trainingCourse.create({
    data: courseData,
  });
};

export const getCourses = async (filters = {}) => {
  const { category, isActive, page = 1, limit = 20 } = filters;
  
  const where = {};
  if (category) where.category = category;
  if (isActive !== undefined) where.isActive = isActive === 'true';

  const [courses, total] = await Promise.all([
    prisma.trainingCourse.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        _count: {
          select: { enrollments: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.trainingCourse.count({ where }),
  ]);

  return {
    courses,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  };
};

export const getCourseById = async (id) => {
  return await prisma.trainingCourse.findUnique({
    where: { id },
    include: {
      enrollments: {
        include: {
          user: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
            },
          },
        },
      },
    },
  });
};

export const updateCourse = async (id, updates) => {
  return await prisma.trainingCourse.update({
    where: { id },
    data: updates,
  });
};

export const deleteCourse = async (id) => {
  return await prisma.trainingCourse.delete({
    where: { id },
  });
};

// Enrollment
export const enrollUser = async (courseId, userId) => {
  // Check if already enrolled
  const existing = await prisma.trainingEnrollment.findUnique({
    where: {
      courseId_userId: {
        courseId,
        userId,
      },
    },
  });

  if (existing) {
    throw new Error('User already enrolled in this course');
  }

  return await prisma.trainingEnrollment.create({
    data: {
      courseId,
      userId,
      progress: 0,
      status: 'IN_PROGRESS',
    },
  });
};

export const getUserEnrollments = async (userId) => {
  return await prisma.trainingEnrollment.findMany({
    where: { userId },
    include: {
      course: true,
    },
    orderBy: { createdAt: 'desc' },
  });
};

export const updateProgress = async (courseId, userId, progress) => {
  const status = progress >= 100 ? 'COMPLETED' : 'IN_PROGRESS';
  const completedAt = progress >= 100 ? new Date() : null;

  return await prisma.trainingEnrollment.update({
    where: {
      courseId_userId: {
        courseId,
        userId,
      },
    },
    data: {
      progress,
      status,
      completedAt,
    },
  });
};

export const completeCourse = async (courseId, userId) => {
  return await updateProgress(courseId, userId, 100);
};

// Certificate Generation
export const generateCertificate = async (courseId, userId) => {
  const enrollment = await prisma.trainingEnrollment.findUnique({
    where: {
      courseId_userId: {
        courseId,
        userId,
      },
    },
    include: {
      course: true,
      user: true,
    },
  });

  if (!enrollment || enrollment.status !== 'COMPLETED') {
    throw new Error('Course not completed');
  }

  // Create PDF certificate
  const doc = new PDFDocument({ size: 'A4', layout: 'landscape' });
  const certificatesDir = path.join(process.cwd(), 'uploads', 'certificates');
  
  if (!fs.existsSync(certificatesDir)) {
    fs.mkdirSync(certificatesDir, { recursive: true });
  }

  const fileName = `certificate_${userId}_${courseId}_${Date.now()}.pdf`;
  const filePath = path.join(certificatesDir, fileName);
  const stream = fs.createWriteStream(filePath);

  doc.pipe(stream);

  // Certificate design
  doc.fontSize(40).text('Certificate of Completion', 100, 100, { align: 'center' });
  doc.fontSize(20).text(`This is to certify that`, 100, 200, { align: 'center' });
  doc.fontSize(30).text(`${enrollment.user.firstName} ${enrollment.user.lastName}`, 100, 250, { align: 'center' });
  doc.fontSize(20).text(`has successfully completed the course`, 100, 320, { align: 'center' });
  doc.fontSize(25).text(`${enrollment.course.title}`, 100, 370, { align: 'center' });
  doc.fontSize(15).text(`Completed on: ${enrollment.completedAt.toLocaleDateString()}`, 100, 450, { align: 'center' });

  doc.end();

  return new Promise((resolve, reject) => {
    stream.on('finish', () => {
      resolve({ filePath: `/uploads/certificates/${fileName}`, fileName });
    });
    stream.on('error', reject);
  });
};

// Statistics
export const getCourseStatistics = async (courseId) => {
  const enrollments = await prisma.trainingEnrollment.findMany({
    where: { courseId },
  });

  const total = enrollments.length;
  const completed = enrollments.filter(e => e.status === 'COMPLETED').length;
  const inProgress = enrollments.filter(e => e.status === 'IN_PROGRESS').length;
  const avgProgress = total > 0 ? enrollments.reduce((sum, e) => sum + e.progress, 0) / total : 0;

  return {
    total,
    completed,
    inProgress,
    completionRate: total > 0 ? (completed / total) * 100 : 0,
    avgProgress,
  };
};

export default {
  createCourse,
  getCourses,
  getCourseById,
  updateCourse,
  deleteCourse,
  enrollUser,
  getUserEnrollments,
  updateProgress,
  completeCourse,
  generateCertificate,
  getCourseStatistics,
};
