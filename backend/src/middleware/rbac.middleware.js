import { ApiError } from './error.middleware.js';

/**
 * Check if user has required role(s)
 */
export const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    console.log('RBAC Debug:', {
      userRole: req.user.role,
      userRoleType: typeof req.user.role,
      allowedRoles,
      allowedRolesType: typeof allowedRoles,
      includes: allowedRoles.includes(req.user.role)
    });

    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, 'You do not have permission to perform this action');
    }

    next();
  };
};

/**
 * Check if user has specific permission
 * (This is a simplified version - in production, check against Permission table)
 */
export const requirePermission = (resource, action) => {
  return async (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    // Admin has all permissions
    if (req.user.role === 'ADMIN') {
      return next();
    }

    // Define permission matrix
    const permissions = {
      HR: {
        employees: ['create', 'read', 'update', 'delete'],
        attendance: ['create', 'read', 'update', 'delete'],
        leaves: ['create', 'read', 'update', 'delete', 'approve'],
        payroll: ['create', 'read', 'update', 'delete'],
        performance: ['create', 'read', 'update', 'delete'],
        leads: ['read'],
        invoices: ['read'],
        expenses: ['read']
      },
      EMPLOYEE: {
        employees: ['read'], // Own data only
        attendance: ['create', 'read'], // Own data only
        leaves: ['create', 'read'], // Own data only
        tasks: ['read', 'update'], // Assigned tasks only
        leads: ['read'], // Assigned leads only
        wfh: ['create', 'read', 'update'] // Own data only
      },
      ACCOUNTS: {
        invoices: ['create', 'read', 'update', 'delete'],
        expenses: ['create', 'read', 'update', 'delete', 'approve'],
        quotations: ['create', 'read', 'update', 'delete'],
        ledger: ['create', 'read', 'update', 'delete'],
        transactions: ['create', 'read', 'update', 'delete'],
        payroll: ['read', 'update'],
        leads: ['read'],
        employees: ['read']
      },
      PARTNER: {
        leads: ['create', 'read', 'update'], // Own leads only
        followups: ['create', 'read'],
        tasks: ['read']
      }
    };

    const userPermissions = permissions[req.user.role];
    
    if (!userPermissions || !userPermissions[resource] || !userPermissions[resource].includes(action)) {
      throw new ApiError(403, 'You do not have permission to perform this action');
    }

    next();
  };
};

/**
 * Check if user can access own resource or is admin/HR
 */
export const requireOwnerOrRole = (userIdField = 'userId', ...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Authentication required');
    }

    const resourceUserId = req[userIdField] || req.params[userIdField] || req.body[userIdField];

    // Check if user is owner or has allowed role
    if (req.user.id === resourceUserId || allowedRoles.includes(req.user.role)) {
      return next();
    }

    throw new ApiError(403, 'You do not have permission to access this resource');
  };
};

/**
 * Alias for requireRole (for backward compatibility)
 */
export const authorize = requireRole;
