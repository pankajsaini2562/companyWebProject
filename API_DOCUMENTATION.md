## 2. Complete Database Schema (Prisma)

The complete Prisma schema is available at [`schema.prisma`](file:///C:/Users/asin0/OneDrive/Desktop/CRM/prisma/schema.prisma)

### Key Features

- **40+ Models** covering all modules
- **15+ Enums** for type safety
- **Comprehensive Relations** with cascade deletes
- **Strategic Indexes** for performance
- **UUID Primary Keys** for distributed systems
- **Soft Deletes** where applicable
- **Audit Trail** support

### Model Groups

1. **Auth & Users**: User, Role, Permission
2. **CRM**: Lead, Followup, Task, LeadDocument, Quotation
3. **HR**: Employee, Attendance, Leave, Payroll, Performance
4. **Accounting**: Invoice, Expense, Transaction, Ledger, GSTReport
5. **WFH**: RemoteAttendance, WorkLog, DailyReport, WFHProductivity
6. **Communication**: Chat, Notification, Ticket
7. **System**: Branch, SystemSettings, AuditLog, Suggestion
8. **Training**: TrainingResource, EmployeeTraining

---

## 3. API Design + Endpoints

### 3.1 Authentication Endpoints

```http
POST   /api/v1/auth/register              # Register new user
POST   /api/v1/auth/login                 # Login user
POST   /api/v1/auth/logout                # Logout user
POST   /api/v1/auth/refresh-token         # Refresh access token
POST   /api/v1/auth/forgot-password       # Request password reset
POST   /api/v1/auth/reset-password        # Reset password
GET    /api/v1/auth/me                    # Get current user
PUT    /api/v1/auth/update-profile        # Update profile
PUT    /api/v1/auth/change-password       # Change password
```

**Request/Response Examples:**

```typescript
// POST /api/v1/auth/register
{
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone?: string;
  role?: UserRole;
}

// Response
{
  success: true,
  data: {
    user: {
      id: string;
      email: string;
      firstName: string;
      lastName: string;
      role: string;
    },
    accessToken: string;
    refreshToken: string;
  }
}

// POST /api/v1/auth/login
{
  email: string;
  password: string;
}

// Response
{
  success: true,
  data: {
    user: { ... },
    accessToken: string;
    refreshToken: string;
  }
}
```

### 3.2 Dashboard Endpoints

```http
GET    /api/v1/dashboard/admin            # Admin dashboard stats
GET    /api/v1/dashboard/hr               # HR dashboard stats
GET    /api/v1/dashboard/employee         # Employee dashboard stats
GET    /api/v1/dashboard/accounts         # Accounts dashboard stats
GET    /api/v1/dashboard/partner          # Partner dashboard stats
```

**Response Example:**

```typescript
// GET /api/v1/dashboard/admin
{
  success: true,
  data: {
    totalLeads: number;
    activeEmployees: number;
    monthlyRevenue: number;
    pendingTasks: number;
    
    leadsByStatus: {
      status: string;
      count: number;
    }[];
    
    revenueChart: {
      month: string;
      revenue: number;
    }[];
    
    topPerformers: {
      employeeId: string;
      name: string;
      performance: number;
    }[];
  }
}
```

### 3.3 CRM Module Endpoints

#### Leads

```http
GET    /api/v1/crm/leads                  # Get all leads (with pagination, filters)
POST   /api/v1/crm/leads                  # Create new lead
GET    /api/v1/crm/leads/:id              # Get lead by ID
PUT    /api/v1/crm/leads/:id              # Update lead
DELETE /api/v1/crm/leads/:id              # Delete lead
PATCH  /api/v1/crm/leads/:id/status       # Update lead status
PATCH  /api/v1/crm/leads/:id/assign       # Assign lead to user
GET    /api/v1/crm/leads/pipeline         # Get lead pipeline view
GET    /api/v1/crm/leads/export           # Export leads to CSV
POST   /api/v1/crm/leads/import           # Import leads from CSV
```

**Request/Response Examples:**

```typescript
// GET /api/v1/crm/leads?page=1&limit=10&status=NEW&search=john
{
  success: true,
  data: {
    leads: Lead[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }
  }
}

// POST /api/v1/crm/leads
{
  name: string;
  email?: string;
  phone: string;
  company?: string;
  source: LeadSource;
  estimatedValue?: number;
  notes?: string;
}
```

#### Followups

```http
GET    /api/v1/crm/followups              # Get all followups
POST   /api/v1/crm/followups              # Create followup
GET    /api/v1/crm/followups/:id          # Get followup by ID
PUT    /api/v1/crm/followups/:id          # Update followup
DELETE /api/v1/crm/followups/:id          # Delete followup
PATCH  /api/v1/crm/followups/:id/complete # Mark as completed
```

#### Tasks

```http
GET    /api/v1/crm/tasks                  # Get all tasks
POST   /api/v1/crm/tasks                  # Create task
GET    /api/v1/crm/tasks/:id              # Get task by ID
PUT    /api/v1/crm/tasks/:id              # Update task
DELETE /api/v1/crm/tasks/:id              # Delete task
PATCH  /api/v1/crm/tasks/:id/status       # Update task status
```

#### Documents

```http
GET    /api/v1/crm/leads/:leadId/documents       # Get lead documents
POST   /api/v1/crm/leads/:leadId/documents       # Upload document
GET    /api/v1/crm/documents/:id                 # Get document
DELETE /api/v1/crm/documents/:id                 # Delete document
POST   /api/v1/crm/documents/:id/verify          # AI verify document
```

### 3.4 HR Module Endpoints

#### Employees

```http
GET    /api/v1/hr/employees               # Get all employees
POST   /api/v1/hr/employees               # Create employee
GET    /api/v1/hr/employees/:id           # Get employee by ID
PUT    /api/v1/hr/employees/:id           # Update employee
DELETE /api/v1/hr/employees/:id           # Delete employee (soft)
GET    /api/v1/hr/employees/:id/profile   # Get employee full profile
POST   /api/v1/hr/employees/export        # Export employees
```

#### Attendance

```http
GET    /api/v1/hr/attendance              # Get attendance records
POST   /api/v1/hr/attendance/checkin      # Check in
POST   /api/v1/hr/attendance/checkout     # Check out
GET    /api/v1/hr/attendance/:id          # Get attendance by ID
PUT    /api/v1/hr/attendance/:id          # Update attendance
GET    /api/v1/hr/attendance/report       # Generate attendance report
GET    /api/v1/hr/attendance/employee/:employeeId  # Get employee attendance
```

**Request Example:**

```typescript
// POST /api/v1/hr/attendance/checkin
{
  employeeId: string;
  latitude?: number;
  longitude?: number;
  photo?: File;  // multipart/form-data
}
```

#### Leaves

```http
GET    /api/v1/hr/leaves                  # Get all leave requests
POST   /api/v1/hr/leaves                  # Create leave request
GET    /api/v1/hr/leaves/:id              # Get leave by ID
PUT    /api/v1/hr/leaves/:id              # Update leave
DELETE /api/v1/hr/leaves/:id              # Cancel leave
PATCH  /api/v1/hr/leaves/:id/approve      # Approve leave
PATCH  /api/v1/hr/leaves/:id/reject       # Reject leave
GET    /api/v1/hr/leaves/balance/:employeeId  # Get leave balance
```

#### Payroll

```http
GET    /api/v1/hr/payroll                 # Get all payroll records
POST   /api/v1/hr/payroll                 # Create payroll
GET    /api/v1/hr/payroll/:id             # Get payroll by ID
PUT    /api/v1/hr/payroll/:id             # Update payroll
PATCH  /api/v1/hr/payroll/:id/process     # Process payroll
PATCH  /api/v1/hr/payroll/:id/pay         # Mark as paid
GET    /api/v1/hr/payroll/generate        # Generate monthly payroll
GET    /api/v1/hr/payroll/export          # Export payroll
```

#### Performance

```http
GET    /api/v1/hr/performance             # Get all performance reviews
POST   /api/v1/hr/performance             # Create review
GET    /api/v1/hr/performance/:id         # Get review by ID
PUT    /api/v1/hr/performance/:id         # Update review
GET    /api/v1/hr/performance/employee/:employeeId  # Get employee reviews
```

### 3.5 Accounting Module Endpoints

#### Invoices

```http
GET    /api/v1/accounting/invoices        # Get all invoices
POST   /api/v1/accounting/invoices        # Create invoice
GET    /api/v1/accounting/invoices/:id    # Get invoice by ID
PUT    /api/v1/accounting/invoices/:id    # Update invoice
DELETE /api/v1/accounting/invoices/:id    # Delete invoice
PATCH  /api/v1/accounting/invoices/:id/send     # Send invoice
PATCH  /api/v1/accounting/invoices/:id/paid     # Mark as paid
GET    /api/v1/accounting/invoices/:id/pdf      # Generate PDF
GET    /api/v1/accounting/invoices/export       # Export invoices
```

#### Quotations

```http
GET    /api/v1/accounting/quotations      # Get all quotations
POST   /api/v1/accounting/quotations      # Create quotation
GET    /api/v1/accounting/quotations/:id  # Get quotation by ID
PUT    /api/v1/accounting/quotations/:id  # Update quotation
DELETE /api/v1/accounting/quotations/:id  # Delete quotation
POST   /api/v1/accounting/quotations/:id/convert  # Convert to invoice
```

#### Expenses

```http
GET    /api/v1/accounting/expenses        # Get all expenses
POST   /api/v1/accounting/expenses        # Create expense
GET    /api/v1/accounting/expenses/:id    # Get expense by ID
PUT    /api/v1/accounting/expenses/:id    # Update expense
DELETE /api/v1/accounting/expenses/:id    # Delete expense
PATCH  /api/v1/accounting/expenses/:id/approve  # Approve expense
PATCH  /api/v1/accounting/expenses/:id/reject   # Reject expense
GET    /api/v1/accounting/expenses/export       # Export expenses
```

#### Ledger & Reports

```http
GET    /api/v1/accounting/ledger          # Get ledger entries
POST   /api/v1/accounting/ledger          # Create ledger entry
GET    /api/v1/accounting/reports/profit-loss    # P&L statement
GET    /api/v1/accounting/reports/balance-sheet  # Balance sheet
GET    /api/v1/accounting/reports/gst            # GST report
GET    /api/v1/accounting/reports/cash-flow      # Cash flow statement
```

### 3.6 Admin & Permissions Endpoints

#### Users

```http
GET    /api/v1/admin/users                # Get all users
POST   /api/v1/admin/users                # Create user
GET    /api/v1/admin/users/:id            # Get user by ID
PUT    /api/v1/admin/users/:id            # Update user
DELETE /api/v1/admin/users/:id            # Delete user
PATCH  /api/v1/admin/users/:id/status     # Update user status
PATCH  /api/v1/admin/users/:id/role       # Update user role
```

#### Roles & Permissions

```http
GET    /api/v1/admin/roles                # Get all roles
POST   /api/v1/admin/roles                # Create role
GET    /api/v1/admin/roles/:id            # Get role by ID
PUT    /api/v1/admin/roles/:id            # Update role
DELETE /api/v1/admin/roles/:id            # Delete role

GET    /api/v1/admin/permissions          # Get all permissions
POST   /api/v1/admin/permissions          # Create permission
```

#### Settings

```http
GET    /api/v1/admin/settings             # Get all settings
PUT    /api/v1/admin/settings/:key        # Update setting
GET    /api/v1/admin/branches             # Get all branches
POST   /api/v1/admin/branches             # Create branch
```

#### Audit Logs

```http
GET    /api/v1/admin/audit-logs           # Get audit logs
GET    /api/v1/admin/audit-logs/:id       # Get audit log by ID
```

### 3.7 WFH Module Endpoints

#### Remote Attendance

```http
GET    /api/v1/wfh/attendance             # Get remote attendance
POST   /api/v1/wfh/attendance/checkin     # Remote check in
POST   /api/v1/wfh/attendance/checkout    # Remote check out
POST   /api/v1/wfh/attendance/screenshot  # Upload screenshot
```

#### Work Logs

```http
GET    /api/v1/wfh/work-logs              # Get work logs
POST   /api/v1/wfh/work-logs              # Create work log
GET    /api/v1/wfh/work-logs/:id          # Get work log by ID
PUT    /api/v1/wfh/work-logs/:id          # Update work log
DELETE /api/v1/wfh/work-logs/:id          # Delete work log
```

#### Daily Reports

```http
GET    /api/v1/wfh/daily-reports          # Get daily reports
POST   /api/v1/wfh/daily-reports          # Submit daily report
GET    /api/v1/wfh/daily-reports/:id      # Get daily report by ID
PUT    /api/v1/wfh/daily-reports/:id      # Update daily report
GET    /api/v1/wfh/daily-reports/employee/:employeeId  # Get employee reports
```

#### Productivity

```http
GET    /api/v1/wfh/productivity           # Get productivity metrics
GET    /api/v1/wfh/productivity/:employeeId  # Get employee productivity
GET    /api/v1/wfh/productivity/analytics    # AI productivity analytics
```

### 3.8 Communication Endpoints

#### Chat

```http
GET    /api/v1/chat/conversations         # Get user conversations
GET    /api/v1/chat/messages/:userId      # Get messages with user
POST   /api/v1/chat/messages              # Send message
PATCH  /api/v1/chat/messages/:id/read     # Mark as read
DELETE /api/v1/chat/messages/:id          # Delete message
```

#### Notifications

```http
GET    /api/v1/notifications              # Get user notifications
GET    /api/v1/notifications/:id          # Get notification by ID
PATCH  /api/v1/notifications/:id/read     # Mark as read
PATCH  /api/v1/notifications/read-all     # Mark all as read
DELETE /api/v1/notifications/:id          # Delete notification
```

#### WhatsApp

```http
POST   /api/v1/whatsapp/send              # Send WhatsApp message
POST   /api/v1/whatsapp/send-bulk         # Send bulk WhatsApp
GET    /api/v1/whatsapp/status/:messageId # Get message status
```

#### Email

```http
POST   /api/v1/email/send                 # Send email
POST   /api/v1/email/send-bulk            # Send bulk email
GET    /api/v1/email/templates            # Get email templates
```

#### Tickets

```http
GET    /api/v1/tickets                    # Get all tickets
POST   /api/v1/tickets                    # Create ticket
GET    /api/v1/tickets/:id                # Get ticket by ID
PUT    /api/v1/tickets/:id                # Update ticket
PATCH  /api/v1/tickets/:id/resolve        # Resolve ticket
PATCH  /api/v1/tickets/:id/close          # Close ticket
```

### 3.9 Reports & Analytics Endpoints

```http
GET    /api/v1/reports/sales              # Sales report
GET    /api/v1/reports/revenue            # Revenue report
GET    /api/v1/reports/employee-performance  # Employee performance
GET    /api/v1/reports/attendance         # Attendance report
GET    /api/v1/reports/leads              # Lead analytics
GET    /api/v1/reports/custom             # Custom report builder
POST   /api/v1/reports/generate           # Generate custom report
```

### 3.10 Validation Schemas (Zod)

All endpoints use Zod for request validation. Example:

```typescript
// Lead validation schema
const createLeadSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email().optional(),
  phone: z.string().regex(/^\d{10}$/, "Invalid phone number"),
  company: z.string().optional(),
  source: z.enum(['WEBSITE', 'REFERRAL', 'COLD_CALL', ...]),
  estimatedValue: z.number().positive().optional(),
  notes: z.string().optional(),
});

// Employee validation schema
const createEmployeeSchema = z.object({
  userId: z.string().uuid(),
  employeeCode: z.string().min(1),
  department: z.string().min(1),
  designation: z.string().min(1),
  dateOfJoining: z.string().datetime(),
  basicSalary: z.number().positive(),
});
```

### 3.11 Pagination & Filtering

All list endpoints support:

```typescript
// Query parameters
{
  page?: number;        // default: 1
  limit?: number;       // default: 10
  sortBy?: string;      // field name
  sortOrder?: 'asc' | 'desc';
  search?: string;      // general search
  [field]?: any;        // specific field filters
}

// Response format
{
  success: true,
  data: {
    items: T[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    }
  }
}
```

### 3.12 Role-Based Access Rules

| Role | Permissions |
|------|-------------|
| **ADMIN** | Full access to all modules |
| **HR** | Full access to HR module, Read access to CRM, Limited accounting |
| **EMPLOYEE** | Own data + assigned tasks/leads |
| **ACCOUNTS** | Full accounting access, Read CRM, Limited HR |
| **PARTNER** | Limited CRM access (own leads only) |

**Implementation:**

```typescript
// Middleware example
const requireRole = (roles: UserRole[]) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Insufficient permissions'
      });
    }
    next();
  };
};

// Usage
router.post(
  '/api/v1/hr/employees',
  authenticate,
  requireRole(['ADMIN', 'HR']),
  createEmployee
);
```

---

