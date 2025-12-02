import * as clientRepository from './repository.js';
import { PrismaClient } from '@prisma/client';
import { AppError } from '../../../utils/errors.js';

const prisma = new PrismaClient();

/**
 * Create a new client
 */
export const createClient = async (clientData, userId, userRole) => {
  // Check for duplicate email
  const existingClient = await clientRepository.findClientByEmail(clientData.email);
  if (existingClient) {
    throw new AppError('Client with this email already exists', 400);
  }

  // If converting from lead, mark lead as converted
  if (clientData.leadId) {
    const lead = await prisma.lead.findUnique({
      where: { id: clientData.leadId },
    });

    if (!lead) {
      throw new AppError('Lead not found', 404);
    }

    if (lead.status === 'CONVERTED') {
      throw new AppError('Lead is already converted to a client', 400);
    }

    // Use lead data if not provided
    if (!clientData.companyName) clientData.companyName = lead.company || lead.name;
    if (!clientData.contactPerson) clientData.contactPerson = lead.name;
    if (!clientData.email) clientData.email = lead.email;
    if (!clientData.phone) clientData.phone = lead.phone;
    if (!clientData.address) clientData.address = lead.address;
    if (!clientData.city) clientData.city = lead.city;
    if (!clientData.state) clientData.state = lead.state;
    if (!clientData.description) clientData.description = lead.description;
  }

  const client = await clientRepository.createClient(clientData, userId);

  // If converting from lead, update lead status
  if (clientData.leadId) {
    await prisma.lead.update({
      where: { id: clientData.leadId },
      data: {
        status: 'CONVERTED',
        convertedToClientId: client.id,
      },
    });
  }

  return client;
};

/**
 * Get client by ID
 */
export const getClientById = async (id, userId, userRole) => {
  const client = await clientRepository.findClientById(id);

  if (!client) {
    throw new AppError('Client not found', 404);
  }

  // Check permissions
  if (userRole === 'EMPLOYEE' && client.createdById !== userId && client.assignedToId !== userId) {
    throw new AppError('You do not have permission to view this client', 403);
  }

  if (userRole === 'PARTNER' && client.createdById !== userId) {
    throw new AppError('You do not have permission to view this client', 403);
  }

  return client;
};

/**
 * Get all clients with filters and pagination
 */
export const getClients = async (filters, pagination, userId, userRole) => {
  return await clientRepository.findClients(filters, pagination, userId, userRole);
};

/**
 * Update client
 */
export const updateClient = async (id, updateData, userId, userRole) => {
  const client = await clientRepository.findClientById(id);

  if (!client) {
    throw new AppError('Client not found', 404);
  }

  // Check permissions
  if (userRole === 'EMPLOYEE' && client.createdById !== userId && client.assignedToId !== userId) {
    throw new AppError('You do not have permission to update this client', 403);
  }

  if (userRole === 'PARTNER' && client.createdById !== userId) {
    throw new AppError('You do not have permission to update this client', 403);
  }

  // Check for duplicate email if email is being updated
  if (updateData.email && updateData.email !== client.email) {
    const existingClient = await clientRepository.findClientByEmail(updateData.email);
    if (existingClient) {
      throw new AppError('Client with this email already exists', 400);
    }
  }

  return await clientRepository.updateClient(id, updateData);
};

/**
 * Delete client
 */
export const deleteClient = async (id, userId, userRole) => {
  const client = await clientRepository.findClientById(id);

  if (!client) {
    throw new AppError('Client not found', 404);
  }

  // Only admins can delete clients
  if (userRole !== 'ADMIN') {
    throw new AppError('Only admins can delete clients', 403);
  }

  return await clientRepository.deleteClient(id);
};

/**
 * Get client statistics
 */
export const getClientStatistics = async (userId, userRole) => {
  const stats = await clientRepository.getClientStats(userId, userRole);
  const byIndustry = await clientRepository.getClientsByIndustry(userId, userRole);

  return {
    ...stats,
    byIndustry,
  };
};

/**
 * Assign client to user
 */
export const assignClientToUser = async (clientId, assignToId, userId, userRole) => {
  const client = await clientRepository.findClientById(clientId);

  if (!client) {
    throw new AppError('Client not found', 404);
  }

  // Only admins and HR can assign clients
  if (!['ADMIN', 'HR'].includes(userRole)) {
    throw new AppError('You do not have permission to assign clients', 403);
  }

  // Check if user exists
  const user = await prisma.user.findUnique({
    where: { id: assignToId },
  });

  if (!user) {
    throw new AppError('User not found', 404);
  }

  return await clientRepository.assignClient(clientId, assignToId);
};

/**
 * Convert lead to client
 */
export const convertLeadToClient = async (leadId, clientData, userId, userRole) => {
  const lead = await prisma.lead.findUnique({
    where: { id: leadId },
  });

  if (!lead) {
    throw new AppError('Lead not found', 404);
  }

  if (lead.status === 'CONVERTED') {
    throw new AppError('Lead is already converted to a client', 400);
  }

  // Check permissions
  if (userRole === 'EMPLOYEE' && lead.createdById !== userId && lead.assignedToId !== userId) {
    throw new AppError('You do not have permission to convert this lead', 403);
  }

  if (userRole === 'PARTNER' && lead.createdById !== userId) {
    throw new AppError('You do not have permission to convert this lead', 403);
  }

  // Prepare client data from lead
  const newClientData = {
    leadId,
    companyName: clientData.companyName || lead.company || lead.name,
    contactPerson: lead.name,
    email: lead.email,
    phone: lead.phone,
    address: lead.address,
    city: lead.city,
    state: lead.state,
    description: lead.description,
    status: clientData.status || 'ACTIVE',
    gstNumber: clientData.gstNumber,
    panNumber: clientData.panNumber,
    industry: clientData.industry,
  };

  return await createClient(newClientData, userId, userRole);
};
