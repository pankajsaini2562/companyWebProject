# 🏗️ Enterprise CRM + HR + Accounting + WFH Management System
## Complete System Architecture & Implementation Guide

---

## 📋 Table of Contents

1. [High-Level System Architecture](#1-high-level-system-architecture)
2. [Complete Database Schema (Prisma)](#2-complete-database-schema-prisma)
3. [API Design + Endpoints](#3-api-design--endpoints)
4. [Backend Code Structure](#4-backend-code-structure)
5. [Frontend Structure](#5-frontend-structure)
6. [Workflow Logic](#6-workflow-logic)
7. [Integration Layer](#7-integration-layer)
8. [AI Module Architecture](#8-ai-module-architecture)
9. [Deployment Guide](#9-deployment-guide)

---

## 1. High-Level System Architecture

### 1.1 Backend Architecture (Layered Design)

```
┌─────────────────────────────────────────────────────────────┐
│                      API Gateway Layer                       │
│            (Express.js + Rate Limiting + CORS)              │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    Middleware Layer                          │
│  • JWT Authentication                                        │
│  • RBAC Authorization                                        │
│  • Request Validation (Zod)                                  │
│  • Error Handling                                            │
│  • Logging (Winston)                                         │
│  • File Upload (Multer)                                      │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      Routes Layer                            │
│  /api/auth  /api/crm  /api/hr  /api/accounting              │
│  /api/admin /api/wfh  /api/communications /api/reports      │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   Controllers Layer                          │
│  • Request/Response handling                                 │
│  • Input validation                                          │
│  • Data transformation                                       │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    Services Layer                            │
│  • Business Logic                                            │
│  • Transaction Management                                    │
│  • External API Integration                                  │
│  • Background Jobs                                           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                  Repository Layer                            │
│  • Data Access Logic                                         │
│  • Query Building                                            │
│  • Caching Strategy                                          │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    Prisma ORM Layer                          │
│  • Database Abstraction                                      │
│  • Type Safety                                               │
│  • Migrations                                                │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                  PostgreSQL Database                         │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 Frontend Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      React Application                       │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    Routing Layer (React Router)              │
│  • Public Routes (Login, Signup)                             │
│  • Protected Routes (Role-based)                             │
│  • Lazy Loading                                              │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                      Pages Layer                             │
│  Dashboard | CRM | HR | Accounting | Admin | WFH | Reports  │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                   Components Layer                           │
│  • Layout Components (Sidebar, Navbar, Footer)               │
│  • Shared Components (DataTable, Charts, Modal, Forms)       │
│  • Feature Components (LeadCard, AttendanceWidget)           │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                  State Management Layer                      │
│  • Context API (Auth, Theme, Notifications)                  │
│  • Custom Hooks (useAuth, useAPI, useWebSocket)              │
│  • Local State (React State)                                 │
└─────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────┐
│                    API Client Layer                          │
│  • Axios Instance                                            │
│  • Request/Response Interceptors                             │
│  • Token Management                                          │
│  • Error Handling                                            │
└─────────────────────────────────────────────────────────────┘
```

### 1.3 Module-wise Folder Structure

#### Backend Folder Structure

```
crm-backend/
├── src/
│   ├── index.js                    # Entry point
│   ├── app.js                      # Express app configuration
│   ├── server.js                   # Server initialization
│   │
│   ├── config/                     # Configuration files
│   │   ├── database.js
│   │   ├── auth.js
│   │   ├── email.js
│   │   ├── whatsapp.js
│   │   ├── storage.js
│   │   └── websocket.js
│   │
│   ├── modules/                    # Feature modules
│   │   ├── auth/
│   │   │   ├── routes.js
│   │   │   ├── controller.js
│   │   │   ├── service.js
│   │   │   ├── repository.js
│   │   │   └── validation.js
│   │   │
│   │   ├── crm/
│   │   │   ├── leads/
│   │   │   │   ├── routes.js
│   │   │   │   ├── controller.js
│   │   │   │   ├── service.js
│   │   │   │   ├── repository.js
│   │   │   │   └── validation.js
│   │   │   ├── followups/
│   │   │   ├── tasks/
│   │   │   └── documents/
│   │   │
│   │   ├── hr/
│   │   │   ├── employees/
│   │   │   ├── attendance/
│   │   │   ├── payroll/
│   │   │   ├── leaves/
│   │   │   └── performance/
│   │   │
│   │   ├── accounting/
│   │   │   ├── invoices/
│   │   │   ├── expenses/
│   │   │   ├── ledger/
│   │   │   ├── gst/
│   │   │   └── reports/
│   │   │
│   │   ├── wfh/
│   │   │   ├── remote-attendance/
│   │   │   ├── work-logs/
│   │   │   ├── productivity/
│   │   │   └── daily-reports/
│   │   │
│   │   ├── communications/
│   │   │   ├── chat/
│   │   │   ├── notifications/
│   │   │   ├── email/
│   │   │   └── whatsapp/
│   │   │
│   │   ├── admin/
│   │   │   ├── users/
│   │   │   ├── roles/
│   │   │   ├── permissions/
│   │   │   ├── settings/
│   │   │   └── audit-logs/
│   │   │
│   │   └── dashboard/
│   │       ├── routes.js
│   │       ├── controller.js
│   │       └── service.js
│   │
│   ├── middleware/                 # Middleware functions
│   │   ├── auth.middleware.js
│   │   ├── rbac.middleware.js
│   │   ├── validation.middleware.js
│   │   ├── upload.middleware.js
│   │   ├── error.middleware.js
│   │   └── logger.middleware.js
│   │
│   ├── services/                   # Shared services
│   │   ├── email.service.js
│   │   ├── whatsapp.service.js
│   │   ├── storage.service.js
│   │   ├── notification.service.js
│   │   ├── websocket.service.js
│   │   └── ai.service.js
│   │
│   ├── utils/                      # Utility functions
│   │   ├── helpers.js
│   │   ├── constants.js
│   │   ├── logger.js
│   │   ├── response.js
│   │   └── validators.js
│   │
│   ├── jobs/                       # Background jobs
│   │   ├── cron.js
│   │   ├── daily-report.job.js
│   │   ├── reminder.job.js
│   │   └── notification.job.js
│   │
│   └── prisma/                     # Prisma files
│       ├── schema.prisma
│       ├── migrations/
│       └── seed.js
│
├── tests/                          # Test files
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── uploads/                        # Local file storage
│   ├── documents/
│   ├── images/
│   └── temp/
│
├── .env.example
├── .env
├── .gitignore
├── package.json
├── Dockerfile
└── docker-compose.yml
```

#### Frontend Folder Structure

```
crm-frontend/
├── public/
│   ├── index.html
│   └── assets/
│       ├── images/
│       └── icons/
│
├── src/
│   ├── index.js                    # Entry point
│   ├── App.jsx                     # Root component
│   │
│   ├── pages/                      # Page components
│   │   ├── auth/
│   │   │   ├── Login.jsx
│   │   │   ├── Signup.jsx
│   │   │   └── ForgotPassword.jsx
│   │   │
│   │   ├── dashboard/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── HRDashboard.jsx
│   │   │   ├── EmployeeDashboard.jsx
│   │   │   ├── AccountsDashboard.jsx
│   │   │   └── PartnerDashboard.jsx
│   │   │
│   │   ├── crm/
│   │   │   ├── Leads.jsx
│   │   │   ├── LeadDetails.jsx
│   │   │   ├── LeadPipeline.jsx
│   │   │   ├── Followups.jsx
│   │   │   ├── Tasks.jsx
│   │   │   └── Documents.jsx
│   │   │
│   │   ├── hr/
│   │   │   ├── Employees.jsx
│   │   │   ├── EmployeeDetails.jsx
│   │   │   ├── Attendance.jsx
│   │   │   ├── Payroll.jsx
│   │   │   ├── Leaves.jsx
│   │   │   ├── Performance.jsx
│   │   │   └── Training.jsx
│   │   │
│   │   ├── accounting/
│   │   │   ├── Invoices.jsx
│   │   │   ├── Quotations.jsx
│   │   │   ├── Expenses.jsx
│   │   │   ├── Ledger.jsx
│   │   │   ├── GSTReports.jsx
│   │   │   └── Transactions.jsx
│   │   │
│   │   ├── wfh/
│   │   │   ├── RemoteAttendance.jsx
│   │   │   ├── WorkLogs.jsx
│   │   │   ├── DailyReports.jsx
│   │   │   └── Productivity.jsx
│   │   │
│   │   ├── admin/
│   │   │   ├── Users.jsx
│   │   │   ├── Roles.jsx
│   │   │   ├── Permissions.jsx
│   │   │   ├── Settings.jsx
│   │   │   ├── AuditLogs.jsx
│   │   │   └── Branches.jsx
│   │   │
│   │   ├── communications/
│   │   │   ├── Chat.jsx
│   │   │   ├── Notifications.jsx
│   │   │   └── Tickets.jsx
│   │   │
│   │   └── reports/
│   │       ├── ReportBuilder.jsx
│   │       ├── Analytics.jsx
│   │       └── CustomReports.jsx
│   │
│   ├── components/                 # Reusable components
│   │   ├── layout/
│   │   │   ├── Sidebar.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── Footer.jsx
│   │   │   └── MainLayout.jsx
│   │   │
│   │   ├── common/
│   │   │   ├── Button.jsx
│   │   │   ├── Input.jsx
│   │   │   ├── Select.jsx
│   │   │   ├── Modal.jsx
│   │   │   ├── Drawer.jsx
│   │   │   ├── Card.jsx
│   │   │   ├── Table.jsx
│   │   │   ├── DataTable.jsx
│   │   │   ├── Pagination.jsx
│   │   │   ├── Loader.jsx
│   │   │   └── Alert.jsx
│   │   │
│   │   ├── forms/
│   │   │   ├── FormField.jsx
│   │   │   ├── FileUpload.jsx
│   │   │   ├── DatePicker.jsx
│   │   │   └── RichTextEditor.jsx
│   │   │
│   │   ├── charts/
│   │   │   ├── LineChart.jsx
│   │   │   ├── BarChart.jsx
│   │   │   ├── PieChart.jsx
│   │   │   └── DoughnutChart.jsx
│   │   │
│   │   ├── guards/
│   │   │   ├── AuthGuard.jsx
│   │   │   └── RoleGuard.jsx
│   │   │
│   │   └── widgets/
│   │       ├── ChatWidget.jsx
│   │       ├── NotificationWidget.jsx
│   │       ├── StatsCard.jsx
│   │       └── ActivityFeed.jsx
│   │
│   ├── context/                    # React Context
│   │   ├── AuthContext.jsx
│   │   ├── ThemeContext.jsx
│   │   └── NotificationContext.jsx
│   │
│   ├── hooks/                      # Custom hooks
│   │   ├── useAuth.js
│   │   ├── useAPI.js
│   │   ├── useWebSocket.js
│   │   ├── useNotification.js
│   │   └── usePagination.js
│   │
│   ├── services/                   # API services
│   │   ├── api.js                  # Axios instance
│   │   ├── auth.service.js
│   │   ├── crm.service.js
│   │   ├── hr.service.js
│   │   ├── accounting.service.js
│   │   ├── wfh.service.js
│   │   └── admin.service.js
│   │
│   ├── utils/                      # Utility functions
│   │   ├── helpers.js
│   │   ├── constants.js
│   │   ├── validators.js
│   │   └── formatters.js
│   │
│   ├── styles/                     # Global styles
│   │   ├── index.css
│   │   └── tailwind.css
│   │
│   └── routes/                     # Route configuration
│       ├── index.jsx
│       ├── PrivateRoute.jsx
│       └── routes.config.js
│
├── .env.example
├── .env
├── .gitignore
├── package.json
├── tailwind.config.js
├── postcss.config.js
└── vite.config.js
```

### 1.4 API Gateway Design

```javascript
// Rate limiting and security
const rateLimiter = {
  auth: 5 requests/minute,
  api: 100 requests/minute,
  upload: 10 requests/minute
}

// CORS configuration
const corsOptions = {
  origin: process.env.FRONTEND_URL,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']
}

// API versioning
/api/v1/...
/api/v2/...
```

### 1.5 Middleware & Shared Utilities

- **Authentication**: JWT verification, token refresh
- **Authorization**: Role-based access control
- **Validation**: Zod schema validation
- **Error Handling**: Centralized error handler
- **Logging**: Winston logger with daily rotation
- **File Upload**: Multer with file type/size validation
- **Compression**: Response compression
- **Helmet**: Security headers

---

