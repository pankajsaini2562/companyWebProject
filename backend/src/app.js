import express from "express";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import rateLimit from "express-rate-limit";
import logger from "./utils/logger.js";
import {
  errorHandler,
  notFoundHandler,
} from "./middleware/error.middleware.js";
import { requestLogger } from "./middleware/logger.middleware.js";

// Import routes
import authRoutes from "./modules/auth/routes.js";
import dashboardRoutes from "./modules/dashboard/routes.js";
import crmLeadRoutes from "./modules/crm/leads/routes.js";
import crmClientRoutes from "./modules/crm/clients/routes.js";
import crmFollowupRoutes from "./modules/crm/followups/routes.js";
import crmTaskRoutes from "./modules/crm/tasks/routes.js";
import crmDocumentRoutes from "./modules/crm/documents/routes.js";
import crmPipelineRoutes from "./modules/crm/pipeline/routes.js";
import hrEmployeeRoutes from "./modules/hr/employees/routes.js";
import hrAttendanceRoutes from "./modules/hr/attendance/routes.js";
import hrLeaveRoutes from "./modules/hr/leaves/routes.js";
import hrPayrollRoutes from "./modules/hr/payroll/routes.js";
import hrPerformanceRoutes from "./modules/hr/performance/routes.js";
import hrRecruitmentRoutes from "./modules/hr/recruitment/routes.js";
import hrTrainingRoutes from "./modules/hr/training/routes.js";
import hrAssessmentsRoutes from "./modules/hr/assessments/routes.js";
import accountingInvoiceRoutes from "./modules/accounting/invoices/routes.js";
import accountingQuotationRoutes from "./modules/accounting/quotations/routes.js";
import accountingExpenseRoutes from "./modules/accounting/expenses/routes.js";
import accountingGSTRoutes from "./modules/accounting/gst/routes.js";
import accountingLedgerRoutes from "./modules/accounting/ledger/routes.js";
import accountingReportRoutes from "./modules/accounting/reports/routes.js";
import wfhAttendanceRoutes from "./modules/wfh/remote-attendance/routes.js";
import wfhWorkLogRoutes from "./modules/wfh/work-logs/routes.js";
import wfhDailyReportRoutes from "./modules/wfh/daily-reports/routes.js";
import wfhProductivityRoutes from "./modules/wfh/productivity/routes.js";
import chatRoutes from "./modules/communications/chat/routes.js";
import notificationRoutes from "./modules/communications/notifications/routes.js";
import emailRoutes from "./modules/communications/email/routes.js";
import whatsappRoutes from "./modules/communications/whatsapp/routes.js";
import ticketRoutes from "./modules/communications/tickets/routes.js";
import meetingRoutes from "./modules/communications/meetings/routes.js";
import adminUserRoutes from "./modules/admin/users/routes.js";
import adminDepartmentRoutes from "./modules/admin/departments/routes.js";
import adminBranchRoutes from "./modules/admin/branches/routes.js";
import adminRoleRoutes from "./modules/admin/roles/routes.js";
import adminSettingsRoutes from "./modules/admin/settings/routes.js";
import adminAuditRoutes from "./modules/admin/audit-logs/routes.js";
import adminActivityLogRoutes from "./modules/admin/activity-logs/routes.js";
import adminSuggestionRoutes from "./modules/admin/suggestions/routes.js";
import adminIntegrationRoutes from "./modules/admin/integrations/routes.js";
import adminBackupRoutes from "./modules/admin/backup/routes.js";
import reportRoutes from "./modules/reports/routes.js";

const app = express();

// ============================================================================
// MIDDLEWARE
// ============================================================================

// Security middleware
app.use(helmet());

// CORS configuration
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:3000",
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Requested-With"],
  }),
);

// Compression
app.use(compression());

// Body parsers
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));
app.use(cookieParser());

// File upload - DISABLED globally to avoid conflicts with multer in specific routes
// If you need express-fileupload for other routes, apply it selectively, not globally
// app.use(fileUpload({
//   limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 }, // 10MB default
//   abortOnLimit: true,
//   createParentPath: true,
//   useTempFiles: true,
//   tempFileDir: '/tmp/'
// }));

// Logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}
app.use(requestLogger);

// Rate limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/api", limiter);

// Auth routes have stricter rate limiting
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 5 requests per window
  message: "Too many authentication attempts, please try again later.",
});

// ============================================================================
// ROUTES
// ============================================================================

const API_VERSION = process.env.API_VERSION || "v1";
const BASE_PATH = `/api/${API_VERSION}`;

// Health check
app.get("/health", (req, res) => {
  res.json({
    success: true,
    message: "Server is running",
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// Authentication routes
app.use(`${BASE_PATH}/auth`, authLimiter, authRoutes);

// Dashboard routes
app.use(`${BASE_PATH}/dashboard`, dashboardRoutes);

// CRM routes
app.use(`${BASE_PATH}/crm/leads`, crmLeadRoutes);
app.use(`${BASE_PATH}/crm/clients`, crmClientRoutes);
app.use(`${BASE_PATH}/crm/followups`, crmFollowupRoutes);
app.use(`${BASE_PATH}/crm/tasks`, crmTaskRoutes);
app.use(`${BASE_PATH}/crm/documents`, crmDocumentRoutes);
app.use(`${BASE_PATH}/crm/pipeline`, crmPipelineRoutes);

// HR routes
app.use(`${BASE_PATH}/hr/employees`, hrEmployeeRoutes);
app.use(`${BASE_PATH}/hr/attendance`, hrAttendanceRoutes);
app.use(`${BASE_PATH}/hr/leaves`, hrLeaveRoutes);
app.use(`${BASE_PATH}/hr/payroll`, hrPayrollRoutes);
app.use(`${BASE_PATH}/hr/performance`, hrPerformanceRoutes);
app.use(`${BASE_PATH}/hr/recruitment`, hrRecruitmentRoutes);
app.use(`${BASE_PATH}/hr/training`, hrTrainingRoutes);
app.use(`${BASE_PATH}/hr/assessments`, hrAssessmentsRoutes);

// Accounting routes
app.use(`${BASE_PATH}/accounting/invoices`, accountingInvoiceRoutes);
app.use(`${BASE_PATH}/accounting/quotations`, accountingQuotationRoutes);
app.use(`${BASE_PATH}/accounting/expenses`, accountingExpenseRoutes);
app.use(`${BASE_PATH}/accounting/gst`, accountingGSTRoutes);
app.use(`${BASE_PATH}/accounting/ledger`, accountingLedgerRoutes);
app.use(`${BASE_PATH}/accounting/reports`, accountingReportRoutes);

// WFH routes
app.use(`${BASE_PATH}/wfh/attendance`, wfhAttendanceRoutes);
app.use(`${BASE_PATH}/wfh/work-logs`, wfhWorkLogRoutes);
app.use(`${BASE_PATH}/wfh/daily-reports`, wfhDailyReportRoutes);
app.use(`${BASE_PATH}/wfh/productivity`, wfhProductivityRoutes);

// Communication routes
app.use(`${BASE_PATH}/chat`, chatRoutes);
app.use(`${BASE_PATH}/notifications`, notificationRoutes);
app.use(`${BASE_PATH}/email`, emailRoutes);
app.use(`${BASE_PATH}/whatsapp`, whatsappRoutes);
app.use(`${BASE_PATH}/tickets`, ticketRoutes);
app.use(`${BASE_PATH}/meetings`, meetingRoutes);

// Admin routes
app.use(`${BASE_PATH}/admin/users`, adminUserRoutes);
app.use(`${BASE_PATH}/admin/departments`, adminDepartmentRoutes);
app.use(`${BASE_PATH}/admin/branches`, adminBranchRoutes);
app.use(`${BASE_PATH}/admin/roles`, adminRoleRoutes);
app.use(`${BASE_PATH}/admin/settings`, adminSettingsRoutes);
app.use(`${BASE_PATH}/admin/audit-logs`, adminAuditRoutes);
app.use(`${BASE_PATH}/admin/activity-logs`, adminActivityLogRoutes);
app.use(`${BASE_PATH}/admin/suggestions`, adminSuggestionRoutes);
app.use(`${BASE_PATH}/admin/integrations`, adminIntegrationRoutes);
app.use(`${BASE_PATH}/admin/backups`, adminBackupRoutes);

// Report routes
app.use(`${BASE_PATH}/reports`, reportRoutes);

// Static files
app.use("/uploads", express.static("uploads"));

// ============================================================================
// ERROR HANDLING
// ============================================================================

// 404 handler
app.use(notFoundHandler);

// Global error handler
app.use(errorHandler);

export default app;
