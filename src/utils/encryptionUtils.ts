import CryptoJS from 'crypto-js';
import crypto from 'crypto';

export interface EncryptedData {
  encryptedData: string;
  iv: string;
}

export class EncryptionUtils {
  private static readonly ENCRYPTION_KEY = process.env.ENCRYPTION_KEY as string;
  private static readonly IV_LENGTH = parseInt(process.env.ENCRYPTION_IV_LENGTH as string) || 16;

  static encrypt(text: string): EncryptedData {
    if (!text) {
      throw new Error('Text to encrypt cannot be empty');
    }

    if (!this.ENCRYPTION_KEY) {
      throw new Error('Encryption key not configured');
    }

    const iv = crypto.randomBytes(this.IV_LENGTH);
    const cipher = crypto.createCipher('aes-256-cbc', this.ENCRYPTION_KEY);
    cipher.setAutoPadding(true);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return {
      encryptedData: encrypted,
      iv: iv.toString('hex')
    };
  }

  static decrypt(encryptedData: EncryptedData): string {
    if (!encryptedData.encryptedData || !encryptedData.iv) {
      throw new Error('Invalid encrypted data format');
    }

    if (!this.ENCRYPTION_KEY) {
      throw new Error('Encryption key not configured');
    }

    try {
      const decipher = crypto.createDecipher('aes-256-cbc', this.ENCRYPTION_KEY);
      decipher.setAutoPadding(true);
      
      let decrypted = decipher.update(encryptedData.encryptedData, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      throw new Error('Failed to decrypt data');
    }
  }

  static encryptWithMasterKey(text: string, masterKey: string): EncryptedData {
    if (!text || !masterKey) {
      throw new Error('Text and master key are required');
    }

    const iv = crypto.randomBytes(this.IV_LENGTH);
    const cipher = crypto.createCipher('aes-256-cbc', masterKey);
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    return {
      encryptedData: encrypted,
      iv: iv.toString('hex')
    };
  }

  static decryptWithMasterKey(encryptedData: EncryptedData, masterKey: string): string {
    if (!encryptedData.encryptedData || !masterKey) {
      throw new Error('Encrypted data and master key are required');
    }

    try {
      const decipher = crypto.createDecipher('aes-256-cbc', masterKey);
      
      let decrypted = decipher.update(encryptedData.encryptedData, 'hex', 'utf8');
      decrypted += decipher.final('utf8');
      
      return decrypted;
    } catch (error) {
      throw new Error('Failed to decrypt data with master key');
    }
  }

  static generateSecurePassword(length: number = 16): string {
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';
    
    const allChars = lowercase + uppercase + numbers + symbols;
    
    let password = '';
    
    password += lowercase[Math.floor(Math.random() * lowercase.length)];
    password += uppercase[Math.floor(Math.random() * uppercase.length)];
    password += numbers[Math.floor(Math.random() * numbers.length)];
    password += symbols[Math.floor(Math.random() * symbols.length)];
    
    for (let i = 4; i < length; i++) {
      password += allChars[Math.floor(Math.random() * allChars.length)];
    }
    
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  static calculatePasswordStrength(password: string): {
    score: number;
    level: 'Very Weak' | 'Weak' | 'Fair' | 'Good' | 'Strong';
    feedback: string[];
  } {
    let score = 0;
    const feedback: string[] = [];

    if (password.length >= 8) score += 1;
    else feedback.push('Use at least 8 characters');

    if (password.length >= 12) score += 1;
    else if (password.length >= 8) feedback.push('Consider using 12+ characters');

    if (/[a-z]/.test(password)) score += 1;
    else feedback.push('Add lowercase letters');

    if (/[A-Z]/.test(password)) score += 1;
    else feedback.push('Add uppercase letters');

    if (/\d/.test(password)) score += 1;
    else feedback.push('Add numbers');

    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    else feedback.push('Add special characters');

    if (password.length >= 16) score += 1;

    const levels: Array<'Very Weak' | 'Weak' | 'Fair' | 'Good' | 'Strong'> = [
      'Very Weak', 'Weak', 'Fair', 'Good', 'Strong'
    ];
    
    const levelIndex = Math.min(Math.floor(score / 1.4), 4);
    
    return {
      score,
      level: levels[levelIndex] || 'Very Weak',
      feedback: feedback.length > 0 ? feedback : ['Password strength is good']
    };
  }
}