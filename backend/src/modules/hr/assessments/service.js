import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Assessment CRUD
export const createAssessment = async (assessmentData) => {
  return await prisma.assessment.create({
    data: assessmentData,
  });
};

export const getAssessments = async (filters = {}) => {
  const { isActive, page = 1, limit = 20 } = filters;
  
  const where = {};
  if (isActive !== undefined) where.isActive = isActive === 'true';

  const [assessments, total] = await Promise.all([
    prisma.assessment.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      include: {
        _count: {
          select: { questions: true, submissions: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.assessment.count({ where }),
  ]);

  return { assessments, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

export const getAssessmentById = async (id) => {
  return await prisma.assessment.findUnique({
    where: { id },
    include: {
      questions: {
        select: {
          id: true,
          question: true,
          type: true,
          options: true,
          points: true,
          // Don't include correctAnswer in public view
        },
      },
    },
  });
};

export const updateAssessment = async (id, updates) => {
  return await prisma.assessment.update({
    where: { id },
    data: updates,
  });
};

export const deleteAssessment = async (id) => {
  return await prisma.assessment.delete({
    where: { id },
  });
};

// Questions
export const addQuestion = async (questionData) => {
  return await prisma.assessmentQuestion.create({
    data: questionData,
  });
};

export const updateQuestion = async (id, updates) => {
  return await prisma.assessmentQuestion.update({
    where: { id },
    data: updates,
  });
};

export const deleteQuestion = async (id) => {
  return await prisma.assessmentQuestion.delete({
    where: { id },
  });
};

// Submission and Auto-Grading
export const submitAssessment = async (assessmentId, userId, answers) => {
  const assessment = await prisma.assessment.findUnique({
    where: { id: assessmentId },
    include: { questions: true },
  });

  if (!assessment) {
    throw new Error('Assessment not found');
  }

  // Auto-grade
  let totalScore = 0;
  let maxScore = 0;

  assessment.questions.forEach(question => {
    maxScore += question.points;
    const userAnswer = answers[question.id];
    
    if (userAnswer) {
      // Auto-grade for MC and True/False
      if (question.type === 'MULTIPLE_CHOICE' || question.type === 'TRUE_FALSE') {
        if (userAnswer.toLowerCase().trim() === question.correctAnswer.toLowerCase().trim()) {
          totalScore += question.points;
        }
      }
      // Short answer requires manual grading
    }
  });

  const scorePercentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
  const passed = scorePercentage >= assessment.passingScore;

  const submission = await prisma.assessmentSubmission.create({
    data: {
      assessmentId,
      userId,
      answers,
      score: scorePercentage,
      passed,
      startedAt: new Date(Date.now() - assessment.duration * 60 * 1000), // Assuming they used full duration
      submittedAt: new Date(),
    },
  });

  return submission;
};

export const getUserSubmissions = async (userId) => {
  return await prisma.assessmentSubmission.findMany({
    where: { userId },
    include: {
      assessment: {
        select: {
          id: true,
          title: true,
          description: true,
          passingScore: true,
        },
      },
    },
    orderBy: { submittedAt: 'desc' },
  });
};

export const getSubmissionById = async (id) => {
  return await prisma.assessmentSubmission.findUnique({
    where: { id },
    include: {
      assessment: {
        include: { questions: true },
      },
      user: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
        },
      },
    },
  });
};

// Analytics
export const getAssessmentAnalytics = async (assessmentId) => {
  const submissions = await prisma.assessmentSubmission.findMany({
    where: { assessmentId },
  });

  const total = submissions.length;
  const passed = submissions.filter(s => s.passed).length;
  const failed = total - passed;
  const avgScore = total > 0 ? submissions.reduce((sum, s) => sum + s.score, 0) / total : 0;

  return {
    total,
    passed,
    failed,
    passRate: total > 0 ? (passed / total) * 100 : 0,
    avgScore,
  };
};

export default {
  createAssessment,
  getAssessments,
  getAssessmentById,
  updateAssessment,
  deleteAssessment,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  submitAssessment,
  getUserSubmissions,
  getSubmissionById,
  getAssessmentAnalytics,
};
