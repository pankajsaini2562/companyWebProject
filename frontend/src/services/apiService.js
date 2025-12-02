import api from './api';

export const authAPI = {
  // Register new user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  // Login user
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },

  // Logout user
  logout: async () => {
    const response = await api.post('/auth/logout');
    return response.data;
  },

  // Get current user
  getMe: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  // Update profile
  updateProfile: async (profileData) => {
    const response = await api.put('/auth/update-profile', profileData);
    return response.data;
  },

  // Change password
  changePassword: async (currentPassword, newPassword) => {
    const response = await api.put('/auth/change-password', {
      currentPassword,
      newPassword
    });
    return response.data;
  },

  // Request password reset
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },

  // Reset password
  resetPassword: async (resetToken, newPassword) => {
    const response = await api.post('/auth/reset-password', {
      resetToken,
      newPassword
    });
    return response.data;
  }
};

export const dashboardAPI = {
  getAdminDashboard: async () => {
    const response = await api.get('/dashboard/admin');
    return response.data;
  },

  getHRDashboard: async () => {
    const response = await api.get('/dashboard/hr');
    return response.data;
  },

  getEmployeeDashboard: async () => {
    const response = await api.get('/dashboard/employee');
    return response.data;
  },

  getAccountsDashboard: async () => {
    const response = await api.get('/dashboard/accounts');
    return response.data;
  }
};

export const crmAPI = {
  // Leads
  getLeads: async (params) => {
    const response = await api.get('/crm/leads', { params });
    return response.data;
  },

  getLeadById: async (id) => {
    const response = await api.get(`/crm/leads/${id}`);
    return response.data;
  },

  createLead: async (leadData) => {
    const response = await api.post('/crm/leads', leadData);
    return response.data;
  },

  updateLead: async (id, leadData) => {
    const response = await api.put(`/crm/leads/${id}`, leadData);
    return response.data;
  },

  deleteLead: async (id) => {
    const response = await api.delete(`/crm/leads/${id}`);
    return response.data;
  },

  updateLeadStatus: async (id, status) => {
    const response = await api.patch(`/crm/leads/${id}/status`, { status });
    return response.data;
  },

  assignLead: async (id, assignToId) => {
    const response = await api.patch(`/crm/leads/${id}/assign`, { assignToId });
    return response.data;
  },

  getLeadPipeline: async () => {
    const response = await api.get('/crm/leads/pipeline');
    return response.data;
  }
};

export const hrAPI = {
  // Employees
  getEmployees: async (params) => {
    const response = await api.get('/hr/employees', { params });
    return response.data;
  },

  getEmployeeById: async (id) => {
    const response = await api.get(`/hr/employees/${id}`);
    return response.data;
  },

  createEmployee: async (employeeData) => {
    const response = await api.post('/hr/employees', employeeData);
    return response.data;
  },

  updateEmployee: async (id, employeeData) => {
    const response = await api.put(`/hr/employees/${id}`, employeeData);
    return response.data;
  },

  deleteEmployee: async (id) => {
    const response = await api.delete(`/hr/employees/${id}`);
    return response.data;
  },

  // Attendance
  getAttendance: async (params) => {
    const response = await api.get('/hr/attendance', { params });
    return response.data;
  },

  checkIn: async (checkInData) => {
    const response = await api.post('/hr/attendance/checkin', checkInData);
    return response.data;
  },

  checkOut: async (checkOutData) => {
    const response = await api.post('/hr/attendance/checkout', checkOutData);
    return response.data;
  },

  getEmployeeAttendance: async (employeeId, params) => {
    const response = await api.get(`/hr/attendance/employee/${employeeId}`, { params });
    return response.data;
  },

  generateAttendanceReport: async (params) => {
    const response = await api.get('/hr/attendance/report', { params });
    return response.data;
  },

  updateAttendance: async (id, data) => {
    const response = await api.put(`/hr/attendance/${id}`, data);
    return response.data;
  }
};

export const accountingAPI = {
  // Invoices
  getInvoices: async (params) => {
    const response = await api.get('/accounting/invoices', { params });
    return response.data;
  },

  getInvoiceById: async (id) => {
    const response = await api.get(`/accounting/invoices/${id}`);
    return response.data;
  },

  createInvoice: async (invoiceData) => {
    const response = await api.post('/accounting/invoices', invoiceData);
    return response.data;
  },

  updateInvoice: async (id, invoiceData) => {
    const response = await api.put(`/accounting/invoices/${id}`, invoiceData);
    return response.data;
  },

  deleteInvoice: async (id) => {
    const response = await api.delete(`/accounting/invoices/${id}`);
    return response.data;
  },

  markInvoiceAsPaid: async (id) => {
    const response = await api.patch(`/accounting/invoices/${id}/paid`);
    return response.data;
  },

  // Expenses
  getExpenses: async (params) => {
    const response = await api.get('/accounting/expenses', { params });
    return response.data;
  },

  createExpense: async (expenseData) => {
    const response = await api.post('/accounting/expenses', expenseData);
    return response.data;
  },

  // Ledger
  getLedgerEntries: async (params) => {
    const response = await api.get('/accounting/ledger', { params });
    return response.data;
  },

  // Reports
  getAccountingReports: async (params) => {
    const response = await api.get('/accounting/reports', { params });
    return response.data;
  }
};

// Extend HR API with leaves, payroll, and performance
export const leaveAPI = {
  getLeaves: async (params) => {
    const response = await api.get('/hr/leaves', { params });
    return response.data;
  },

  applyLeave: async (leaveData) => {
    const response = await api.post('/hr/leaves', leaveData);
    return response.data;
  },

  approveLeave: async (id) => {
    const response = await api.patch(`/hr/leaves/${id}/approve`);
    return response.data;
  },

  rejectLeave: async (id, reason) => {
    const response = await api.patch(`/hr/leaves/${id}/reject`, { reason });
    return response.data;
  },

  getLeaveBalance: async (employeeId) => {
    const response = await api.get(`/hr/leaves/balance/${employeeId}`);
    return response.data;
  }
};

export const payrollAPI = {
  getPayrolls: async (params) => {
    const response = await api.get('/hr/payroll', { params });
    return response.data;
  },

  getPayrollById: async (id) => {
    const response = await api.get(`/hr/payroll/${id}`);
    return response.data;
  },

  createPayroll: async (payrollData) => {
    const response = await api.post('/hr/payroll', payrollData);
    return response.data;
  },

  generatePayroll: async (payrollData) => {
    const response = await api.post('/hr/payroll', payrollData);
    return response.data;
  },

  updatePayroll: async (id, data) => {
    const response = await api.put(`/hr/payroll/${id}`, data);
    return response.data;
  },

  processPayroll: async (id) => {
    const response = await api.patch(`/hr/payroll/${id}/process`);
    return response.data;
  },

  markAsPaid: async (id) => {
    const response = await api.patch(`/hr/payroll/${id}/pay`);
    return response.data;
  },

  getStatistics: async () => {
    const response = await api.get('/hr/payroll/statistics');
    return response.data;
  }
};

export const performanceAPI = {
  getPerformanceReviews: async (params) => {
    const response = await api.get('/hr/performance', { params });
    return response.data;
  },

  createPerformanceReview: async (reviewData) => {
    const response = await api.post('/hr/performance', reviewData);
    return response.data;
  }
};

// Recruitment API
export const recruitmentAPI = {
  // Job Postings
  getJobPostings: async (params) => {
    const response = await api.get('/hr/recruitment/jobs', { params });
    return response.data;
  },

  getJobPosting: async (id) => {
    const response = await api.get(`/hr/recruitment/jobs/${id}`);
    return response.data;
  },

  createJobPosting: async (data) => {
    const response = await api.post('/hr/recruitment/jobs', data);
    return response.data;
  },

  updateJobPosting: async (id, data) => {
    const response = await api.put(`/hr/recruitment/jobs/${id}`, data);
    return response.data;
  },

  deleteJobPosting: async (id) => {
    const response = await api.delete(`/hr/recruitment/jobs/${id}`);
    return response.data;
  },

  // Applications
  getApplications: async (params) => {
    const response = await api.get('/hr/recruitment/applications', { params });
    return response.data;
  },

  createApplication: async (data) => {
    const response = await api.post('/hr/recruitment/applications', data);
    return response.data;
  },

  updateApplication: async (id, data) => {
    const response = await api.put(`/hr/recruitment/applications/${id}`, data);
    return response.data;
  }
};

// Training API
export const trainingAPI = {
  // Courses
  getCourses: async (params) => {
    const response = await api.get('/hr/training/courses', { params });
    return response.data;
  },

  getCourse: async (id) => {
    const response = await api.get(`/hr/training/courses/${id}`);
    return response.data;
  },

  createCourse: async (data) => {
    const response = await api.post('/hr/training/courses', data);
    return response.data;
  },

  updateCourse: async (id, data) => {
    const response = await api.put(`/hr/training/courses/${id}`, data);
    return response.data;
  },

  deleteCourse: async (id) => {
    const response = await api.delete(`/hr/training/courses/${id}`);
    return response.data;
  },

  // Enrollments
  enrollCourse: async (data) => {
    const response = await api.post('/hr/training/enroll', data);
    return response.data;
  },

  getMyCourses: async (params) => {
    const response = await api.get('/hr/training/my-courses', { params });
    return response.data;
  },

  updateProgress: async (id, data) => {
    const response = await api.put(`/hr/training/courses/${id}/progress`, data);
    return response.data;
  },

  completeCourse: async (id) => {
    const response = await api.post(`/hr/training/courses/${id}/complete`);
    return response.data;
  },

  getCertificate: async (id) => {
    const response = await api.get(`/hr/training/courses/${id}/certificate`);
    return response.data;
  },

  getCourseStatistics: async (id) => {
    const response = await api.get(`/hr/training/courses/${id}/statistics`);
    return response.data;
  }
};

// Assessment API
export const assessmentAPI = {
  // Assessments
  getAssessments: async (params) => {
    const response = await api.get('/hr/assessments', { params });
    return response.data;
  },

  getAssessment: async (id) => {
    const response = await api.get(`/hr/assessments/${id}`);
    return response.data;
  },

  createAssessment: async (data) => {
    const response = await api.post('/hr/assessments', data);
    return response.data;
  },

  updateAssessment: async (id, data) => {
    const response = await api.put(`/hr/assessments/${id}`, data);
    return response.data;
  },

  deleteAssessment: async (id) => {
    const response = await api.delete(`/hr/assessments/${id}`);
    return response.data;
  },

  // Questions
  addQuestion: async (data) => {
    const response = await api.post('/hr/assessments/questions', data);
    return response.data;
  },

  // Submissions
  submitAssessment: async (data) => {
    const response = await api.post('/hr/assessments/submit', data);
    return response.data;
  },

  getMySubmissions: async (params) => {
    const response = await api.get('/hr/assessments/my-submissions', { params });
    return response.data;
  },

  getSubmission: async (id) => {
    const response = await api.get(`/hr/assessments/submissions/${id}`);
    return response.data;
  },

  getAnalytics: async (id) => {
    const response = await api.get(`/hr/assessments/${id}/analytics`);
    return response.data;
  }
};


// Admin APIs
export const adminAPI = {
  // Users Management
  getUsers: async (params) => {
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  getUserById: async (id) => {
    const response = await api.get(`/admin/users/${id}`);
    return response.data;
  },

  createUser: async (userData) => {
    const response = await api.post('/admin/users', userData);
    return response.data;
  },

  updateUser: async (id, userData) => {
    const response = await api.put(`/admin/users/${id}`, userData);
    return response.data;
  },

  deleteUser: async (id) => {
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  updateUserStatus: async (id, isActive) => {
    const response = await api.patch(`/admin/users/${id}/status`, { isActive });
    return response.data;
  },

  updateUserRole: async (id, role) => {
    const response = await api.patch(`/admin/users/${id}/role`, { role });
    return response.data;
  },

  // Roles Management
  getRoles: async () => {
    const response = await api.get('/admin/roles');
    return response.data;
  },

  getRoleById: async (id) => {
    const response = await api.get(`/admin/roles/${id}`);
    return response.data;
  },

  createRole: async (roleData) => {
    const response = await api.post('/admin/roles', roleData);
    return response.data;
  },

  updateRole: async (id, roleData) => {
    const response = await api.put(`/admin/roles/${id}`, roleData);
    return response.data;
  },

  deleteRole: async (id) => {
    const response = await api.delete(`/admin/roles/${id}`);
    return response.data;
  },

  // Settings Management
  getSettings: async () => {
    const response = await api.get('/admin/settings');
    return response.data;
  },

  getSettingByKey: async (key) => {
    const response = await api.get(`/admin/settings/${key}`);
    return response.data;
  },

  updateSetting: async (key, value) => {
    const response = await api.put(`/admin/settings/${key}`, { value });
    return response.data;
  },

  // Audit Logs
  getAuditLogs: async (params) => {
    const response = await api.get('/admin/audit-logs', { params });
    return response.data;
  },

  getAuditLogById: async (id) => {
    const response = await api.get(`/admin/audit-logs/${id}`);
    return response.data;
  }
};

// Communications API
export const notificationAPI = {
  getNotifications: async (params) => {
    const response = await api.get('/notifications', { params });
    return response.data;
  },

  markAsRead: async (id) => {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },

  markAllAsRead: async () => {
    const response = await api.patch('/notifications/read-all');
    return response.data;
  }
};

// WFH APIs
export const wfhAPI = {
  // Remote Attendance
  getRemoteAttendance: async (params) => {
    const response = await api.get('/wfh/attendance', { params });
    return response.data;
  },

  checkIn: async (checkInData) => {
    const response = await api.post('/wfh/attendance/checkin', checkInData);
    return response.data;
  },

  checkOut: async (checkOutData) => {
    const response = await api.post('/wfh/attendance/checkout', checkOutData);
    return response.data;
  },

  // Work Logs
  getWorkLogs: async (params) => {
    const response = await api.get('/wfh/work-logs', { params });
    return response.data;
  },

  createWorkLog: async (logData) => {
    const response = await api.post('/wfh/work-logs', logData);
    return response.data;
  },

  // Daily Reports
  getDailyReports: async (params) => {
    const response = await api.get('/wfh/daily-reports', { params });
    return response.data;
  },

  submitDailyReport: async (reportData) => {
    const response = await api.post('/wfh/daily-reports', reportData);
    return response.data;
  }
};

// Activity Logs API
export const activityLogAPI = {
  getAll: (params) => api.get('/admin/activity-logs', { params }),
  getById: (id) => api.get(`/admin/activity-logs/${id}`),
  export: (params) => api.get('/admin/activity-logs/export/csv', { 
    params, 
    responseType: 'blob' 
  })
};

// Suggestions API
export const suggestionAPI = {
  getAll: (params) => api.get('/admin/suggestions', { params }),
  getById: (id) => api.get(`/admin/suggestions/${id}`),
  create: (data) => api.post('/admin/suggestions', data),
  update: (id, data) => api.patch(`/admin/suggestions/${id}`, data),
  updateStatus: (id, status, adminComments) => api.patch(`/admin/suggestions/${id}/status`, { status, adminComments }),
  delete: (id) => api.delete(`/admin/suggestions/${id}`)
};

// API Integrations
export const integrationAPI = {
  getAll: () => api.get('/admin/integrations'),
  getById: (id) => api.get(`/admin/integrations/${id}`),
  update: (id, data) => api.put(`/admin/integrations/${id}`, data),
  test: (id) => api.post(`/admin/integrations/${id}/test`),
  toggle: (id, isEnabled) => api.patch(`/admin/integrations/${id}/toggle`, { isEnabled })
};

// Backup & Restore API
export const backupAPI = {
  getAll: () => api.get('/admin/backups'),
  create: () => api.post('/admin/backups'),
  restore: (id) => api.post(`/admin/backups/${id}/restore`),
  download: (id) => api.get(`/admin/backups/${id}/download`, { 
    responseType: 'blob'  
  }),
  delete: (id) => api.delete(`/admin/backups/${id}`)
};

// Tasks API (for QuickActionsModal)
export const tasksAPI = {
  create: (data) => api.post('/crm/tasks', data),
  getAll: (params) => api.get('/crm/tasks', { params })
};

// Leads API shortcut (for QuickActionsModal)
export const leadsAPI = {
  create: (data) => api.post('/crm/leads', data)
};

