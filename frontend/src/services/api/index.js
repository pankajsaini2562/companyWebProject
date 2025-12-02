import apiClient from '../apiClient';

export const quotationsApi = {
  getQuotations: (params) => apiClient.get('/accounting/quotations', { params }),
  getQuotation: (id) => apiClient.get(`/accounting/quotations/${id}`),
  createQuotation: (data) => apiClient.post('/accounting/quotations', data),
  updateQuotation: (id, data) => apiClient.put(`/accounting/quotations/${id}`, data),
  deleteQuotation: (id) => apiClient.delete(`/accounting/quotations/${id}`),
  downloadPDF: (id) => apiClient.get(`/accounting/quotations/${id}/pdf`, { responseType: 'blob' }),
  convertToInvoice: (id, data) => apiClient.post(`/accounting/quotations/${id}/convert-to-invoice`, data),
  getStatistics: () => apiClient.get('/accounting/quotations/statistics/summary'),
};

export const departmentsApi = {
  getDepartments: (params) => apiClient.get('/admin/departments', { params }),
  getDepartment: (id) => apiClient.get(`/admin/departments/${id}`),
  createDepartment: (data) => apiClient.post('/admin/departments', data),
  updateDepartment: (id, data) => apiClient.put(`/admin/departments/${id}`, data),
  deleteDepartment: (id) => apiClient.delete(`/admin/departments/${id}`),
  getDepartmentEmployees: (id) => apiClient.get(`/admin/departments/${id}/employees`),
  getStatistics: () => apiClient.get('/admin/departments/statistics/summary'),
};

export const branchesApi = {
  getBranches: (params) => apiClient.get('/admin/branches', { params }),
  getBranch: (id) => apiClient.get(`/admin/branches/${id}`),
  createBranch: (data) => apiClient.post('/admin/branches', data),
  updateBranch: (id, data) => apiClient.put(`/admin/branches/${id}`, data),
  deleteBranch: (id) => apiClient.delete(`/admin/branches/${id}`),
  getBranchEmployees: (id) => apiClient.get(`/admin/branches/${id}/employees`),
  getStatistics: () => apiClient.get('/admin/branches/statistics/summary'),
};

export const rolesApi = {
  getRoles: (params) => apiClient.get('/admin/roles', { params }),
  getRole: (id) => apiClient.get(`/admin/roles/${id}`),
  createRole: (data) => apiClient.post('/admin/roles', data),
  updateRole: (id, data) => apiClient.put(`/admin/roles/${id}`, data),
  deleteRole: (id) => apiClient.delete(`/admin/roles/${id}`),
  getRolePermissions: (id) => apiClient.get(`/admin/roles/${id}/permissions`),
  assignPermissions: (id, permissionIds) => apiClient.post(`/admin/roles/${id}/permissions`, { permissionIds }),
  
  // Permissions
  getPermissions: (params) => apiClient.get('/admin/roles/permissions', { params }),
  createPermission: (data) => apiClient.post('/admin/roles/permissions', data),
  updatePermission: (id, data) => apiClient.put(`/admin/roles/permissions/${id}`, data),
  deletePermission: (id) => apiClient.delete(`/admin/roles/permissions/${id}`),
};

export const recruitmentApi = {
  // Job Postings
  getJobPostings: (params) => apiClient.get('/hr/recruitment/jobs', { params }),
  getJobPosting: (id) => apiClient.get(`/hr/recruitment/jobs/${id}`),
  createJobPosting: (data) => apiClient.post('/hr/recruitment/jobs', data),
  updateJobPosting: (id, data) => apiClient.put(`/hr/recruitment/jobs/${id}`, data),
  deleteJobPosting: (id) => apiClient.delete(`/hr/recruitment/jobs/${id}`),
  
  // Applications
  getApplications: (params) => apiClient.get('/hr/recruitment/applications', { params }),
  createApplication: (data) => apiClient.post('/hr/recruitment/applications', data),
  updateApplication: (id, data) => apiClient.put(`/hr/recruitment/applications/${id}`, data),
};

export const meetingsApi = {
  getMeetings: (params) => apiClient.get('/meetings', { params }),
  getMeeting: (id) => apiClient.get(`/meetings/${id}`),
  createMeeting: (data) => apiClient.post('/meetings', data),
  updateMeeting: (id, data) => apiClient.put(`/meetings/${id}`, data),
  deleteMeeting: (id) => apiClient.delete(`/meetings/${id}`),
  getMyMeetings: (params) => apiClient.get('/meetings/my-meetings', { params }),
  getStatistics: () => apiClient.get('/meetings/statistics'),
};

export const pipelineApi = {
  getStages: (params) => apiClient.get('/crm/pipeline', { params }),
  getStage: (id) => apiClient.get(`/crm/pipeline/${id}`),
  createStage: (data) => apiClient.post('/crm/pipeline', data),
  updateStage: (id, data) => apiClient.put(`/crm/pipeline/${id}`, data),
  deleteStage: (id) => apiClient.delete(`/crm/pipeline/${id}`),
  getLeadsByStage: (id) => apiClient.get(`/crm/pipeline/${id}/leads`),
  getStatistics: () => apiClient.get('/crm/pipeline/statistics'),
};

// Export all
export default {
  quotationsApi,
  departmentsApi,
  branchesApi,
  rolesApi,
  recruitmentApi,
  meetingsApi,
  pipelineApi,
};
