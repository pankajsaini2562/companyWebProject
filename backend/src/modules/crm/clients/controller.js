import * as clientService from './service.js';
import { createClientSchema, updateClientSchema, searchClientSchema, convertLeadSchema } from './validation.js';
import logger from '../../../utils/logger.js';

/**
 * @route   POST /api/crm/clients
 * @desc    Create a new client
 * @access  Private (ADMIN, HR, EMPLOYEE, PARTNER)
 */
export const createClient = async (req, res, next) => {
  try {
    const validatedData = createClientSchema.parse(req.body);
    const client = await clientService.createClient(validatedData, req.user.id, req.user.role);

    logger.info(`Client created: ${client.id} by user: ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Client created successfully',
      data: client,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/crm/clients
 * @desc    Get all clients with filters
 * @access  Private (ADMIN, HR, ACCOUNTS, EMPLOYEE, PARTNER)
 */
export const getClients = async (req, res, next) => {
  try {
    const validatedQuery = searchClientSchema.parse(req.query);

    const filters = {
      search: validatedQuery.search,
      status: validatedQuery.status,
      industry: validatedQuery.industry,
      city: validatedQuery.city,
    };

    const pagination = {
      page: validatedQuery.page,
      limit: validatedQuery.limit,
      sortBy: validatedQuery.sortBy,
      sortOrder: validatedQuery.sortOrder,
    };

    const result = await clientService.getClients(filters, pagination, req.user.id, req.user.role);

    res.json({
      success: true,
      message: 'Clients fetched successfully',
      data: result.clients,
      pagination: result.pagination,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/crm/clients/:id
 * @desc    Get client by ID
 * @access  Private (ADMIN, HR, ACCOUNTS, EMPLOYEE, PARTNER)
 */
export const getClientById = async (req, res, next) => {
  try {
    const client = await clientService.getClientById(req.params.id, req.user.id, req.user.role);

    res.json({
      success: true,
      message: 'Client fetched successfully',
      data: client,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PUT /api/crm/clients/:id
 * @desc    Update client
 * @access  Private (ADMIN, HR, EMPLOYEE, PARTNER)
 */
export const updateClient = async (req, res, next) => {
  try {
    const validatedData = updateClientSchema.parse(req.body);
    const client = await clientService.updateClient(req.params.id, validatedData, req.user.id, req.user.role);

    logger.info(`Client updated: ${client.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Client updated successfully',
      data: client,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/crm/clients/:id
 * @desc    Delete client
 * @access  Private (ADMIN only)
 */
export const deleteClient = async (req, res, next) => {
  try {
    await clientService.deleteClient(req.params.id, req.user.id, req.user.role);

    logger.info(`Client deleted: ${req.params.id} by user: ${req.user.id}`);

    res.json({
      success: true,
      message: 'Client deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/crm/clients/statistics/summary
 * @desc    Get client statistics
 * @access  Private (ADMIN, HR, ACCOUNTS)
 */
export const getClientStatistics = async (req, res, next) => {
  try {
    const stats = await clientService.getClientStatistics(req.user.id, req.user.role);

    res.json({
      success: true,
      message: 'Client statistics fetched successfully',
      data: stats,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/crm/clients/:id/assign
 * @desc    Assign client to a user
 * @access  Private (ADMIN, HR)
 */
export const assignClient = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({
        success: false,
        message: 'User ID is required',
      });
    }

    const client = await clientService.assignClientToUser(
      req.params.id,
      userId,
      req.user.id,
      req.user.role
    );

    logger.info(`Client ${req.params.id} assigned to user ${userId} by ${req.user.id}`);

    res.json({
      success: true,
      message: 'Client assigned successfully',
      data: client,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/crm/clients/convert-lead/:leadId
 * @desc    Convert lead to client
 * @access  Private (ADMIN, HR, EMPLOYEE, PARTNER)
 */
export const convertLead = async (req, res, next) => {
  try {
    const validatedData = convertLeadSchema.parse({
      leadId: req.params.leadId,
      ...req.body,
    });

    const client = await clientService.convertLeadToClient(
      validatedData.leadId,
      validatedData,
      req.user.id,
      req.user.role
    );

    logger.info(`Lead ${validatedData.leadId} converted to client ${client.id} by user ${req.user.id}`);

    res.status(201).json({
      success: true,
      message: 'Lead converted to client successfully',
      data: client,
    });
  } catch (error) {
    next(error);
  }
};
