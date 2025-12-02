import apiClient from '../apiClient';

export const clientsApi = {
  // Get all clients with filters
  getClients: (params) => apiClient.get('/crm/clients', { params }),
  
  // Get single client by ID
  getClient: (id) => apiClient.get(`/crm/clients/${id}`),
  
  // Create new client
  createClient: (data) => apiClient.post('/crm/clients', data),
  
  // Update client
  updateClient: (id, data) => apiClient.put(`/crm/clients/${id}`, data),
  
  // Delete client
  deleteClient: (id) => apiClient.delete(`/crm/clients/${id}`),
  
  // Convert lead to client
  convertLead: (leadId, data) => apiClient.post(`/crm/clients/convert-lead/${leadId}`, data),
  
  // Assign client to user
  assignClient: (id, userId) => apiClient.post(`/crm/clients/${id}/assign`, { userId }),
  
  // Get client statistics
  getStatistics: () => apiClient.get('/crm/clients/statistics/summary'),
};

export default clientsApi;
