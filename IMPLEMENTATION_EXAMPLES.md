## 4. Backend Code - Sample Implementations

### 4.1 CRM Module - Lead Service (Complete Example)

```javascript
// src/modules/crm/leads/service.js
import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Get all leads with pagination and filters
 */
export const getLeads = async (filters, pagination) => {
  const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = pagination;
  const { status, source, assignedToId, search } = filters;

  const skip = (page - 1) * limit;

  // Build where clause
  const where = {};
  
  if (status) where.status = status;
  if (source) where.source = source;
  if (assignedToId) where.assignedToId = assignedToId;
  
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
      { phone: { contains: search } },
      { company: { contains: search, mode: 'insensitive' } }
    ];
  }

  // Get leads
  const [leads, total] = await Promise.all([
    prisma.lead.findMany({
      where,
      skip,
      take: limit,
      orderBy: { [sortBy]: sortOrder },
      include: {
        assignedTo: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true
          }
        },
        owner: {
          select: {
            id: true,
            firstName: true,
            lastName: true
          }
        },
        _count: {
          select: {
            followups: true,
            tasks: true,
            documents: true
          }
        }
      }
    }),
    prisma.lead.count({ where })
  ]);

  return {
    leads,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

/**
 * Create new lead
 */
export const createLead = async (leadData, userId) => {
  // Generate lead number
  const count = await prisma.lead.count();
  const leadNumber = `LEAD-${(count + 1).toString().padStart(6, '0')}`;

  const lead = await prisma.lead.create({
    data: {
      ...leadData,
      leadNumber,
      ownerId: userId,
      assignedToId: leadData.assignedToId || userId
    },
    include: {
      assignedTo: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true
        }
      }
    }
  });

  return lead;
};

/**
 * Get lead pipeline view
 */
export const getLeadPipeline = async (userId, role) => {
  const where = role === 'ADMIN' || role === 'HR'
    ? {}
    : { OR: [{ ownerId: userId }, { assignedToId: userId }] };

  const pipeline = await prisma.lead.groupBy({
    by: ['status'],
    where,
    _count: true,
    _sum: {
      estimatedValue: true
    }
  });

  return pipeline;
};
```

### 4.2 HR Module - Attendance Service

```javascript
// src/modules/hr/attendance/service.js
import { PrismaClient } from '@prisma/client';
import { ApiError } from '../../../middleware/error.middleware.js';

const prisma = new PrismaClient();

/**
 * Check in employee
 */
export const checkIn = async (employeeId, checkInData) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Check if already checked in today
  const existing = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId,
        date: today
      }
    }
  });

  if (existing) {
    throw new ApiError(400, 'Already checked in today');
  }

  const attendance = await prisma.attendance.create({
    data: {
      employeeId,
      date: today,
      checkIn: new Date(),
      checkInLat: checkInData.latitude,
      checkInLong: checkInData.longitude,
      checkInPhoto: checkInData.photoPath,
      status: 'PRESENT'
    }
  });

  return attendance;
};

/**
 * Check out employee
 */
export const checkOut = async (employeeId, checkOutData) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const attendance = await prisma.attendance.findUnique({
    where: {
      employeeId_date: {
        employeeId,
        date: today
      }
    }
  });

  if (!attendance) {
    throw new ApiError(400, 'No check-in found for today');
  }

  if (attendance.checkOut) {
    throw new ApiError(400, 'Already checked out');
  }

  const checkOutTime = new Date();
  const workHours = (checkOutTime - attendance.checkIn) / (1000 * 60 * 60);

  const updated = await prisma.attendance.update({
    where: { id: attendance.id },
    data: {
      checkOut: checkOutTime,
      checkOutLat: checkOutData.latitude,
      checkOutLong: checkOutData.longitude,
      checkOutPhoto: checkOutData.photoPath,
      workHours: Number(workHours.toFixed(2))
    }
  });

  return updated;
};
```

### 4.3 File Upload Middleware

```javascript
// src/middleware/upload.middleware.js
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { ApiError } from './error.middleware.js';

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = process.env.UPLOAD_DIR || './uploads';
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = process.env.ALLOWED_FILE_TYPES?.split(',') || [
    'image/jpeg',
    'image/png',
    'image/jpg',
    'application/pdf'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new ApiError(400, `File type ${file.mimetype} is not allowed`), false);
  }
};

// Multer configuration
export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB
  }
});

// Single file upload
export const uploadSingle = (fieldName) => upload.single(fieldName);

// Multiple files upload
export const uploadMultiple = (fieldName, maxCount = 10) =>
  upload.array(fieldName, maxCount);
```

### 4.4 WebSocket Service

```javascript
// src/services/websocket.service.js
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import logger from '../utils/logger.js';

let io;

/**
 * Initialize WebSocket server
 */
export const initializeWebSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:3000',
      credentials: true
    }
  });

  // Authentication middleware
  io.use((socket, next) => {
    const token = socket.handshake.auth.token;
    
    if (!token) {
      return next(new Error('Authentication error'));
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    logger.info(`WebSocket: User connected - ${socket.userId}`);

    // Join user's personal room
    socket.join(`user:${socket.userId}`);

    // Handle chat messages
    socket.on('chat:send', async (data) => {
      // Emit to receiver
      io.to(`user:${data.receiverId}`).emit('chat:receive', {
        senderId: socket.userId,
        message: data.message,
        timestamp: new Date()
      });
    });

    // Handle typing indicator
    socket.on('chat:typing', (data) => {
      io.to(`user:${data.receiverId}`).emit('chat:typing', {
        senderId: socket.userId
      });
    });

    // Disconnect handler
    socket.on('disconnect', () => {
      logger.info(`WebSocket: User disconnected - ${socket.userId}`);
    });
  });

  return io;
};

/**
 * Emit notification to user
 */
export const emitNotification = (userId, notification) => {
  if (io) {
    io.to(`user:${userId}`).emit('notification', notification);
  }
};

/**
 * Emit notification to multiple users
 */
export const emitNotificationToUsers = (userIds, notification) => {
  if (io) {
    userIds.forEach(userId => {
      io.to(`user:${userId}`).emit('notification', notification);
    });
  }
};

export default io;
```

### 4.5 Email Service

```javascript
// src/services/email.service.js
import nodemailer from 'nodemailer';
import logger from '../utils/logger.js';

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  }
});

/**
 * Send email
 */
export const sendEmail = async (to, subject, html, attachments = []) => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
      attachments
    });

    logger.info(`Email sent: ${info.messageId}`);
    return info;
  } catch (error) {
    logger.error('Email sending failed:', error);
    throw error;
  }
};

/**
 * Send password reset email
 */
export const sendPasswordResetEmail = async (email, resetToken) => {
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${resetToken}`;
  
  const html = `
    <h2>Password Reset Request</h2>
    <p>You have requested to reset your password.</p>
    <p>Click the link below to reset your password:</p>
    <a href="${resetUrl}">Reset Password</a>
    <p>This link will expire in 1 hour.</p>
    <p>If you didn't request this, please ignore this email.</p>
  `;

  await sendEmail(email, 'Password Reset Request', html);
};

/**
 * Send welcome email
 */
export const sendWelcomeEmail = async (email, firstName) => {
  const html = `
    <h2>Welcome to ${process.env.COMPANY_NAME || 'Our Company'}!</h2>
    <p>Hi ${firstName},</p>
    <p>Your account has been created successfully.</p>
    <p>You can now log in to your account and start using the system.</p>
  `;

  await sendEmail(email, 'Welcome!', html);
};

/**
 * Send leave approval email
 */
export const sendLeaveApprovalEmail = async (employee, leave) => {
  const html = `
    <h2>Leave Request ${leave.status}</h2>
    <p>Hi ${employee.firstName},</p>
    <p>Your leave request from ${leave.fromDate} to ${leave.toDate} has been ${leave.status.toLowerCase()}.</p>
    <p>Type: ${leave.type}</p>
    <p>Days: ${leave.days}</p>
  `;

  await sendEmail(employee.email, `Leave Request ${leave.status}`, html);
};
```

### 4.6 WhatsApp Service

```javascript
// src/services/whatsapp.service.js
import axios from 'axios';
import logger from '../utils/logger.js';

const WHATSAPP_API_URL = process.env.WHATSAPP_API_URL;
const PHONE_NUMBER_ID = process.env.WHATSAPP_PHONE_NUMBER_ID;
const ACCESS_TOKEN = process.env.WHATSAPP_ACCESS_TOKEN;

/**
 * Send WhatsApp message
 */
export const sendWhatsAppMessage = async (to, message) => {
  try {
    const response = await axios.post(
      `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: 'whatsapp',
        to: to.replace(/[^0-9]/g, ''), // Remove non-numeric characters
        type: 'text',
        text: {
          body: message
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    logger.info(`WhatsApp message sent to ${to}`);
    return response.data;
  } catch (error) {
    logger.error('WhatsApp sending failed:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Send template message
 */
export const sendTemplateMessage = async (to, templateName, parameters = []) => {
  try {
    const response = await axios.post(
      `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: 'whatsapp',
        to: to.replace(/[^0-9]/g, ''),
        type: 'template',
        template: {
          name: templateName,
          language: {
            code: 'en'
          },
          components: [
            {
              type: 'body',
              parameters
            }
          ]
        }
      },
      {
        headers: {
          'Authorization': `Bearer ${ACCESS_TOKEN}`,
          'Content-Type': 'application/json'
        }
      }
    );

    logger.info(`WhatsApp template sent to ${to}`);
    return response.data;
  } catch (error) {
    logger.error('WhatsApp template sending failed:', error.response?.data || error.message);
    throw error;
  }
};

/**
 * Send bulk WhatsApp messages
 */
export const sendBulkWhatsApp = async (recipients, message) => {
  const results = await Promise.allSettled(
    recipients.map(recipient => sendWhatsAppMessage(recipient, message))
  );

  const successful = results.filter(r => r.status === 'fulfilled').length;
  const failed = results.filter(r => r.status === 'rejected').length;

  return {
    total: recipients.length,
    successful,
    failed
  };
};
```

### 4.7 Cron Jobs

```javascript
// src/jobs/cron.js
import cron from 'node-cron';
import logger from '../utils/logger.js';
import { sendDailyReportReminders } from './daily-report.job.js';
import { sendTaskReminders } from './reminder.job.js';

/**
 * Start all cron jobs
 */
export const startCronJobs = () => {
  // Daily report reminder - Every day at 6 PM
  cron.schedule('0 18 * * *', async () => {
    logger.info('Running daily report reminder job');
    await sendDailyReportReminders();
  });

  // Task reminder - Every day at 9 AM
  cron.schedule('0 9 * * *', async () => {
    logger.info('Running task reminder job');
    await sendTaskReminders();
  });

  // Birthday wishes - Every day at 9 AM
  cron.schedule('0 9 * * *', async () => {
    logger.info('Running birthday wishes job');
    // TODO: Implement birthday wishes
  });

  logger.info('All cron jobs scheduled');
};
```

---

## 5. Frontend Structure

### 5.1 Frontend Package.json

```json
{
  "name": "crm-frontend",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-router-dom": "^6.20.0",
    "axios": "^1.6.2",
    "socket.io-client": "^4.6.0",
    "chart.js": "^4.4.0",
    "react-chartjs-2": "^5.2.0",
    "date-fns": "^2.30.0",
    "react-hot-toast": "^2.4.1",
    "zustand": "^4.4.7",
    "react-icons": "^4.12.0"
  },
  "devDependencies": {
    "@types/react": "^18.2.43",
    "@types/react-dom": "^18.2.17",
    "@vitejs/plugin-react": "^4.2.1",
    "autoprefixer": "^10.4.16",
    "postcss": "^8.4.32",
    "tailwindcss": "^3.3.6",
    "vite": "^5.0.8"
  }
}
```

### 5.2 API Client (Axios)

```javascript
// src/services/api.js
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor - Add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - Handle token refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If token expired, try to refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('refreshToken');
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/auth/refresh-token`,
          { refreshToken }
        );

        const { accessToken } = response.data.data;
        localStorage.setItem('accessToken', accessToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        // Redirect to login
        localStorage.clear();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
```

### 5.3 Auth Context

```javascript
// src/context/AuthContext.jsx
import { createContext, useState, useEffect } from 'react';
import api from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('accessToken');
    
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get('/auth/me');
      setUser(response.data.data);
    } catch (error) {
      localStorage.clear();
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    const { user, accessToken, refreshToken } = response.data.data;
    
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
    setUser(user);
    
    return user;
  };

  const logout = async () => {
    await api.post('/auth/logout');
    localStorage.clear();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
```

### 5.4 Sample Page - Login

```jsx
// src/pages/auth/Login.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import toast from 'react-hot-toast';

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await login(formData.email, formData.password);
      toast.success('Login successful!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="bg-white p-8 rounded-2xl shadow-2xl w-full max-w-md">
        <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">
          Welcome Back
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Email Address
            </label>
            <input
              type="email"
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Password
            </label>
            <input
              type="password"
              required
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
```

---
