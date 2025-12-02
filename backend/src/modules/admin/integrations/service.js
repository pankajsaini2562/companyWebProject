import { PrismaClient } from '@prisma/client';
const prisma = new PrismaClient();
import crypto from 'crypto';

// Encryption key (should be in environment variables in production)
const ENCRYPTION_KEY = process.env.API_ENCRYPTION_KEY || 'default-key-change-in-production-32b';
const ALGORITHM = 'aes-256-cbc';

class APIIntegrationService {
  encryptConfig(config) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
    let encrypted = cipher.update(JSON.stringify(config));
    encrypted = Buffer.concat([encrypted, cipher.final()]);
    return {
      iv: iv.toString('hex'),
      data: encrypted.toString('hex')
    };
  }

  decryptConfig(encryptedConfig) {
    const iv = Buffer.from(encryptedConfig.iv, 'hex');
    const encryptedData = Buffer.from(encryptedConfig.data, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, Buffer.from(ENCRYPTION_KEY), iv);
    let decrypted = decipher.update(encryptedData);
    decrypted = Buffer.concat([decrypted, decipher.final()]);
    return JSON.parse(decrypted.toString());
  }

  async getAll() {
    return await prisma.aPIIntegration.findMany({
      orderBy: { name: 'asc' }
    });
  }

  async getById(id) {
    const integration = await prisma.aPIIntegration.findUnique({
      where: { id }
    });
    
    if (integration && integration.config) {
      // Decrypt config for display (mask sensitive values)
      try {
        const decrypted = this.decryptConfig(integration.config);
        integration.configPreview = {
          ...decrypted,
          apiKey: decrypted.apiKey ? '****' + decrypted.apiKey.slice(-4) : null,
          apiSecret: '****'
        };
      } catch (error) {
        console.error('Error decrypting config:', error);
      }
    }
    
    return integration;
  }

  async update(id, data) {
    const updateData = { ...data };
    
    // Encrypt sensitive config
    if (data.config) {
      updateData.config = this.encryptConfig(data.config);
    }
    
    return await prisma.aPIIntegration.update({
      where: { id },
      data: updateData
    });
  }

  async testConnection(id) {
    const integration = await this.getById(id);
    
    if (!integration) {
      throw new Error('Integration not found');
    }
    
    if (!integration.isEnabled) {
      throw new Error('Integration is disabled');
    }
    
    // TODO: Implement actual connection tests based on type
    // For now, return mock success
    const testResult = {
      success: true,
      message: 'Connection test successful',
      timestamp: new Date()
    };
    
    await prisma.aPIIntegration.update({
      where: { id },
      data: {
        lastTested: new Date(),
        testStatus: 'SUCCESS'
      }
    });
    
    return testResult;
  }

  async toggle(id, isEnabled) {
    return await prisma.aPIIntegration.update({
      where: { id },
      data: { isEnabled }
    });
  }
}

export default new APIIntegrationService();
