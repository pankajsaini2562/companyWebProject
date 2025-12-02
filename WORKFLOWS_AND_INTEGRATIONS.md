## 6. Workflow Logic

### 6.1 Lead Pipeline Workflow

```
┌──────────────┐
│   NEW LEAD   │
└──────┬───────┘
       │
       ↓
┌─────────────────────────────────────────┐
│ Automatic Assignment (Round-robin)      │
│ OR Manual Assignment by Admin           │
└──────┬──────────────────────────────────┘
       │
       ↓
┌──────────────┐
│  CONTACTED   │ ←─── Follow-up scheduled
└──────┬───────┘      - Email sent (auto)
       │              - WhatsApp reminder
       ↓
┌──────────────┐
│  QUALIFIED   │ ←─── Requirements gathered
└──────┬───────┘      - Quotation generated
       │
       ↓
┌──────────────┐
│  PROPOSAL    │ ←─── PDF quotation sent
└──────┬───────┘      - Email notification
       │              - WhatsApp notification
       ↓
┌──────────────┐
│ NEGOTIATION  │ ←─── Price discussion
└──────┬───────┘      - Follow-ups tracked
       │
       ├─────────────┐
       │             │
       ↓             ↓
┌──────────┐   ┌──────────┐
│   WON    │   │   LOST   │
└──────────┘   └──────────┘
       │
       ↓
┌─────────────────────────────────────────┐
│ Convert to Customer                      │
│ - Create invoice                         │
│ - Setup payment plan                     │
│ - Add to CRM customer list              │
└──────────────────────────────────────────┘
```

### 6.2 HR Attendance with GPS & Photo Workflow

```javascript
// Check-in Process
1. Employee opens app
2. GPS location captured
3. Take selfie
4. Validate:
   - GPS within office radius (configurable)
   - Photo face detection (AI - optional)
   - Time within allowed window
5. Create attendance record
6. Send notification to HR

// Check-out Process
1. Employee clicks check-out
2. GPS location captured
3. Take selfie
4. Calculate work hours
5. Update attendance record
6. If less than required hours → flag as short attendance
```

### 6.3 WFH Remote Attendance Workflow

```javascript
// Daily WFH Flow
1. Employee checks in remotely
   - IP address logged
   - Device info captured
   - Screenshot taken (optional)

2. Throughout the day:
   - Work logs submitted
   - Random screenshots (if enabled)
   - Idle time tracking

3. End of day:
   - Submit daily report:
     * Tasks completed
     * Tasks in progress
     * Blockers
     * Plan for tomorrow
   - Check out

4. Productivity calculation:
   - Hours worked
   - Tasks completed
   - AI productivity score (placeholder)

5. Manager review:
   - Daily report approval
   - Productivity dashboard
```

### 6.4 Payroll → Accounts → Reports Flow

```
┌─────────────────────────────────────────┐
│ Step 1: HR Generates Monthly Payroll    │
│ - Employee master data                   │
│ - Attendance records                     │
│ - Leave deductions                       │
│ - Overtime calculations                  │
│ - Tax deductions                         │
└──────┬──────────────────────────────────┘
       │
       ↓
┌─────────────────────────────────────────┐
│ Step 2: Payroll Approval                │
│ - HR Manager reviews                     │
│ - Approves/Rejects                       │
│ - Status: PROCESSED                      │
└──────┬──────────────────────────────────┘
       │
       ↓
┌─────────────────────────────────────────┐
│ Step 3: Accounts Integration            │
│ - Create expense entry                   │
│ - Add to ledger (Salary Expense)        │
│ - Update cash/bank balance               │
└──────┬──────────────────────────────────┘
       │
       ↓
┌─────────────────────────────────────────┐
│ Step 4: Payment Processing              │
│ - Generate payment file                  │
│ - Bank transfer/UPI                      │
│ - Update transaction records             │
│ - Mark payroll as PAID                   │
└──────┬──────────────────────────────────┘
       │
       ↓
┌─────────────────────────────────────────┐
│ Step 5: Automated Notifications         │
│ - Email payslip to employee              │
│ - WhatsApp payment confirmation          │
│ - Update dashboard                       │
└──────────────────────────────────────────┘
```

### 6.5 AI Document Verification (Placeholder)

```javascript
// OCR & Blur Detection Flow
async function verifyDocument(filePath, documentType) {
  // 1. Send to AI service (external or internal)
  const ocrResult = await aiService.performOCR(filePath);
  
  // 2. Check if document is blurry
  const blurScore = await aiService.detectBlur(filePath);
  const isBlurry = blurScore > 0.7; // Threshold
  
  // 3. Extract text and validate
  const extractedData = ocrResult.text;
  const isValid = validateDocumentData(extractedData, documentType);
  
  // 4. Update database
  await prisma.leadDocument.update({
    where: { id: documentId },
    data: {
      isVerified: isValid,
      isBlurry: isBlurry,
      aiScore: blurScore
    }
  });
  
  // 5. Notify user if document is rejected
  if (isBlurry || !isValid) {
    await sendNotification(userId, {
      type: 'DOCUMENT_REJECTED',
      message: isBlurry 
        ? 'Document is too blurry. Please upload a clear image.'
        : 'Document validation failed. Please check and re-upload.'
    });
  }
  
  return { isValid, isBlurry, aiScore: blurScore };
}
```

### 6.6 Notification Triggers

```javascript
// Notification trigger scenarios
const notificationTriggers = {
  // Lead notifications
  LEAD_ASSIGNED: {
    channels: ['EMAIL', 'IN_APP', 'WHATSAPP'],
    recipients: ['assignedUser'],
    template: 'lead-assigned'
  },
  
  LEAD_STATUS_CHANGED: {
    channels: ['IN_APP'],
    recipients: ['leadOwner', 'assignedUser'],
    template: 'lead-status-changed'
  },
  
  // Task notifications
  TASK_ASSIGNED: {
    channels: ['EMAIL', 'IN_APP'],
    recipients: ['assignedUser'],
    template: 'task-assigned'
  },
  
  TASK_DUE_SOON: {
    channels: ['EMAIL', 'WHATSAPP', 'IN_APP'],
    recipients: ['assignedUser'],
    template: 'task-reminder',
    schedule: '1 day before due date'
  },
  
  // HR notifications
  LEAVE_APPLIED: {
    channels: ['EMAIL', 'IN_APP'],
    recipients: ['hrManager', 'reportingManager'],
    template: 'leave-application'
  },
  
  LEAVE_APPROVED: {
    channels: ['EMAIL', 'WHATSAPP', 'IN_APP'],
    recipients: ['employee'],
    template: 'leave-approved'
  },
  
  // Birthday wishes
  BIRTHDAY: {
    channels: ['EMAIL', 'WHATSAPP'],
    recipients: ['employee'],
    template: 'birthday-wish',
    schedule: '9 AM on birthday'
  },
  
  // Payroll notifications
  SALARY_PROCESSED: {
    channels: ['EMAIL', 'WHATSAPP', 'IN_APP'],
    recipients: ['employee'],
    template: 'payslip',
    attachments: ['payslip.pdf']
  },
  
  // Invoice notifications
  INVOICE_SENT: {
    channels: ['EMAIL'],
    recipients: ['client'],
    template: 'invoice',
    attachments: ['invoice.pdf']
  },
  
  INVOICE_OVERDUE: {
    channels: ['EMAIL', 'WHATSAPP'],
    recipients: ['client', 'accountsManager'],
    template: 'invoice-reminder',
    schedule: '3 days after due date'
  },
  
  // WFH notifications
  DAILY_REPORT_REMINDER: {
    channels: ['EMAIL', 'WHATSAPP', 'IN_APP'],
    recipients: ['wfhEmployees'],
    template: 'daily-report-reminder',
    schedule: '6 PM daily'
  }
};
```

### 6.7 Auto-messaging Examples

```javascript
// Birthday wishes - Cron job
cron.schedule('0 9 * * *', async () => {
  const today = new Date();
  const employees = await prisma.employee.findMany({
    where: {
      dateOfBirth: {
        gte: new Date(today.getFullYear(), today.getMonth(), today.getDate()),
        lt: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
      },
      isActive: true
    },
    include: {
      user: true
    }
  });

  for (const employee of employees) {
    // Send email
    await sendEmail(
      employee.user.email,
      'Happy Birthday!',
      getBirthdayTemplate(employee.user.firstName)
    );

    // Send WhatsApp
    if (employee.user.phone) {
      await sendWhatsAppMessage(
        employee.user.phone,
        `Happy Birthday ${employee.user.firstName}! 🎉 Wishing you a wonderful day ahead!`
      );
    }
  }
});

// Task deadline reminder
cron.schedule('0 9 * * *', async () => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const dueTasks = await prisma.task.findMany({
    where: {
      dueDate: {
        gte: tomorrow,
        lt: new Date(tomorrow.getTime() + 24 * 60 * 60 * 1000)
      },
      status: { in: ['TODO', 'IN_PROGRESS'] }
    },
    include: {
      assignedTo: true
    }
  });

  for (const task of dueTasks) {
    await sendNotification(task.assignedToId, {
      type: 'TASK_REMINDER',
      title: 'Task Due Tomorrow',
      message: `Task "${task.title}" is due tomorrow!`
    });
  }
});
```

---

## 7. Integration Layer

### 7.1 WhatsApp Cloud API Integration

```javascript
// Complete WhatsApp service implementation
// src/services/whatsapp.service.js

/**
 * Setup webhook for receiving messages
 */
export const setupWhatsAppWebhook = (app) => {
  // Webhook verification
  app.get('/webhook/whatsapp', (req, res) => {
    const mode = req.query['hub.mode'];
    const token = req.query['hub.verify_token'];
    const challenge = req.query['hub.challenge'];

    if (mode === 'subscribe' && token === process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN) {
      res.status(200).send(challenge);
    } else {
      res.sendStatus(403);
    }
  });

  // Receive messages
  app.post('/webhook/whatsapp', async (req, res) => {
    const { entry } = req.body;

    for (const item of entry) {
      for (const change of item.changes) {
        if (change.field === 'messages') {
          const message = change.value.messages[0];
          
          // Process incoming message
          await processIncomingWhatsAppMessage(message);
        }
      }
    }

    res.sendStatus(200);
  });
};

/**
 * Send interactive message with buttons
 */
export const sendInteractiveMessage = async (to, header, body, buttons) => {
  const response = await axios.post(
    `${WHATSAPP_API_URL}/${PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: to.replace(/[^0-9]/g, ''),
      type: 'interactive',
      interactive: {
        type: 'button',
        header: {
          type: 'text',
          text: header
        },
        body: {
          text: body
        },
        action: {
          buttons: buttons.map((btn, idx) => ({
            type: 'reply',
            reply: {
              id: `btn_${idx}`,
              title: btn
            }
          }))
        }
      }
    },
    {
      headers: {
        'Authorization': `Bearer ${ACCESS_TOKEN}`,
        'Content-Type': 'application/json'
      }
    }
  );

  return response.data;
};
```

### 7.2 Cloud Storage (S3) Integration

```javascript
// src/services/storage.service.js
import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import fs from 'fs';

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
  }
});

const BUCKET_NAME = process.env.AWS_S3_BUCKET;

/**
 * Upload file to S3
 */
export const uploadToS3 = async (filePath, key, contentType) => {
  const fileContent = fs.readFileSync(filePath);

  const command = new PutObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key,
    Body: fileContent,
    ContentType: contentType,
    ACL: 'private'
  });

  await s3Client.send(command);

  return {
    key,
    url: `https://${BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`
  };
};

/**
 * Get presigned URL for download
 */
export const getDownloadUrl = async (key, expiresIn = 3600) => {
  const command = new GetObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key
  });

  const url = await getSignedUrl(s3Client, command, { expiresIn });
  return url;
};

/**
 * Delete file from S3
 */
export const deleteFromS3 = async (key) => {
  const command = new DeleteObjectCommand({
    Bucket: BUCKET_NAME,
    Key: key
  });

  await s3Client.send(command);
};
```

### 7.3 Payment Gateway (Razorpay) Integration

```javascript
// src/services/payment.service.js
import Razorpay from 'razorpay';
import crypto from 'crypto';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

/**
 * Create payment order
 */
export const createPaymentOrder = async (amount, currency = 'INR', receipt) => {
  const order = await razorpay.orders.create({
    amount: amount * 100, // Convert to paise
    currency,
    receipt,
    payment_capture: 1
  });

  return order;
};

/**
 * Verify payment signature
 */
export const verifyPaymentSignature = (orderId, paymentId, signature) => {
  const generated_signature = crypto
    .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  return generated_signature === signature;
};

/**
 * Capture payment
 */
export const capturePayment = async (paymentId, amount) => {
  const payment = await razorpay.payments.capture(paymentId, amount * 100);
  return payment;
};
```

---

## 8. AI Module (Placeholder Architecture)

### 8.1 AI Service Architecture

```javascript
// src/services/ai.service.js

/**
 * AI Service - Placeholder implementation
 * In production, this would connect to:
 * - Google Vision API (OCR)
 * - AWS Textract (Document processing)
 * - Custom ML models
 */

/**
 * Perform OCR on document
 */
export const performOCR = async (imagePath) => {
  // Placeholder - integrate with actual OCR service
  // Example: Google Vision API, AWS Textract, Tesseract.js
  
  return {
    text: 'Extracted text from document',
    confidence: 0.95,
    fields: {
      name: 'John Doe',
      documentNumber: '1234567890'
    }
  };
};

/**
 * Detect if image is blurry
 */
export const detectBlur = async (imagePath) => {
  // Placeholder - use image processing library
  // Example: Sharp for edge detection, variance calculation
  
  return {
    isBlurry: false,
    blurScore: 0.3, // 0 = sharp, 1 = very blurry
    confidence: 0.9
  };
};

/**
 * Predict employee productivity (placeholder)
 */
export const predictProductivity = async (employeeId, historicalData) => {
  // Placeholder - ML model for productivity prediction
  // Input: Work hours, tasks completed, attendance etc.
  
  return {
    productivityScore: 0.85,
    trend: 'increasing',
    recommendation: 'Employee is performing well'
  };
};

/**
 * Analyze lead conversion probability
 */
export const analyzeLead Conversion = async (leadData) => {
  // Placeholder - ML model for lead scoring
  // Features: Source, estimated value, interaction count, time since creation
  
  return {
    conversionProbability: 0.72,
    score: 7.2,
    factors: {
      positive: ['Multiple interactions', 'High estimated value'],
      negative: ['Long time since last contact']
    }
  };
};
```

### 8.2 AI Integration Points

```
┌─────────────────────────────────────────────┐
│ 1. Document Upload (CRM/HR)                 │
│    ↓                                         │
│    → OCR Extraction                          │
│    → Blur Detection                          │
│    → Auto-fill form fields                   │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│ 2. Lead Scoring                              │
│    ↓                                         │
│    → Analyze lead data                       │
│    → Predict conversion probability          │
│    → Suggest next action                     │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│ 3. Productivity Analysis (WFH)               │
│    ↓                                         │
│    → Analyze work logs                       │
│    → Predict productivity score              │
│    → Generate recommendations                │
└─────────────────────────────────────────────┘

┌─────────────────────────────────────────────┐
│ 4. Expense Categorization                    │
│    ↓                                         │
│    → OCR receipt                             │
│    → Extract amount, date, vendor            │
│    → Auto-categorize expense                 │
└─────────────────────────────────────────────┘
```

---
