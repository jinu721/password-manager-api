import { IPasswordService } from '@/interfaces/services/IPasswordService';
import { IPasswordRepository } from '@/interfaces/repositories/IPasswordRepository';
import { IUserRepository } from '@/interfaces/repositories/IUserRepository';
import {
  CreatePasswordDTO,
  UpdatePasswordDTO,
  SearchPasswordsDTO,
  PaginatedPasswordsResponseDTO,
  PasswordResponseDTO,
  PasswordCategory,
  GeneratePasswordDTO,
  PasswordStrengthDTO,
  ExportPasswordsDTO
} from '@/interfaces/dtos/PasswordDTO';
import { AppError } from '@/utils/AppError';
import { EncryptionUtils } from '@/utils/encryption';

export class PasswordService implements IPasswordService {
  constructor(
    private passwordRepository: IPasswordRepository,
    private userRepository: IUserRepository
  ) {}

  async createPassword(userId: string, passwordData: CreatePasswordDTO, masterKey: string): Promise<PasswordResponseDTO> {
    if (!passwordData.title?.trim()) {
      throw new AppError('Title is required', 400);
    }

    if (!passwordData.password?.trim()) {
      throw new AppError('Password is required', 400);
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return await this.passwordRepository.create(userId, passwordData, masterKey);
  }

  async getPasswordById(id: string, userId: string, masterKey: string): Promise<PasswordResponseDTO> {
    const password = await this.passwordRepository.findById(id, userId, masterKey);
    
    if (!password) {
      throw new AppError('Password not found', 404);
    }
    
    return password;
  }

  async getAllPasswords(userId: string, searchParams: SearchPasswordsDTO, masterKey: string): Promise<PaginatedPasswordsResponseDTO> {
    return await this.passwordRepository.findAll(userId, searchParams, masterKey);
  }

  async updatePassword(id: string, userId: string, updateData: UpdatePasswordDTO, masterKey: string): Promise<PasswordResponseDTO> {
    const existingPassword = await this.passwordRepository.findById(id, userId, masterKey);
    
    if (!existingPassword) {
      throw new AppError('Password not found', 404);
    }

    const updatedPassword = await this.passwordRepository.update(id, userId, updateData, masterKey);
    
    if (!updatedPassword) {
      throw new AppError('Failed to update password', 500);
    }
    
    return updatedPassword;
  }

  async deletePassword(id: string, userId: string): Promise<void> {
    const existingPassword = await this.passwordRepository.findById(id, userId, 'dummy-key');
    
    if (!existingPassword) {
      throw new AppError('Password not found', 404);
    }

    const deleted = await this.passwordRepository.delete(id, userId);
    
    if (!deleted) {
      throw new AppError('Failed to delete password', 500);
    }
  }

  async getPasswordsByCategory(userId: string, category: PasswordCategory, masterKey: string): Promise<PasswordResponseDTO[]> {
    if (!Object.values(PasswordCategory).includes(category)) {
      throw new AppError('Invalid category', 400);
    }
    
    return await this.passwordRepository.findByCategory(userId, category, masterKey);
  }

  async generatePassword(options: GeneratePasswordDTO): Promise<string> {
    const {
      length = 16,
      includeUppercase = true,
      includeLowercase = true,
      includeNumbers = true,
      includeSymbols = true,
      excludeSimilar = false
    } = options;

    if (length < 4 || length > 128) {
      throw new AppError('Password length must be between 4 and 128 characters', 400);
    }

    let charset = '';
    
    if (includeLowercase) {
      charset += excludeSimilar ? 'abcdefghjkmnpqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz';
    }
    
    if (includeUppercase) {
      charset += excludeSimilar ? 'ABCDEFGHJKMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    }
    
    if (includeNumbers) {
      charset += excludeSimilar ? '23456789' : '0123456789';
    }
    
    if (includeSymbols) {
      charset += '!@#$%^&*()_+-=[]{}|;:,.<>?';
    }

    if (!charset) {
      throw new AppError('At least one character type must be selected', 400);
    }

    return EncryptionUtils.generateSecurePassword(length);
  }

  async checkPasswordStrength(passwordData: PasswordStrengthDTO): Promise<{
    score: number;
    strength: string;
    feedback: string[];
  }> {
    if (!passwordData.password) {
      throw new AppError('Password is required', 400);
    }

    const result = EncryptionUtils.calculatePasswordStrength(passwordData.password);
    
    return {
      score: result.score,
      strength: result.strength,
      feedback: result.feedback
    };
  }

  async getSecurityAnalysis(userId: string, masterKey: string): Promise<{
    totalPasswords: number;
    weakPasswords: number;
    duplicatePasswords: number;
    oldPasswords: number;
    categoryBreakdown: Record<PasswordCategory, number>;
    recommendations: string[];
  }> {
    const analysis = await this.passwordRepository.getSecurityAnalysis(userId, masterKey);
    
    const recommendations: string[] = [];
    
    if (analysis.weakPasswords > 0) {
      recommendations.push(`You have ${analysis.weakPasswords} weak passwords that should be strengthened`);
    }
    
    if (analysis.duplicatePasswords > 0) {
      recommendations.push(`You have ${analysis.duplicatePasswords} duplicate passwords that should be made unique`);
    }
    
    if (analysis.oldPasswords > 0) {
      recommendations.push(`You have ${analysis.oldPasswords} passwords older than 6 months that should be updated`);
    }
    
    if (analysis.totalPasswords === 0) {
      recommendations.push('Start by adding your first password to secure your accounts');
    } else if (analysis.totalPasswords < 10) {
      recommendations.push('Consider adding more of your accounts to improve your security coverage');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Great job! Your password security looks good. Keep it up!');
    }

    return {
      ...analysis,
      recommendations
    };
  }

  async exportPasswords(userId: string, exportOptions: ExportPasswordsDTO, masterKey: string): Promise<string> {
    const passwords = await this.passwordRepository.findAll(userId, {}, masterKey);
    
    if (exportOptions.format === 'json') {
      const exportData = passwords.passwords.map(password => ({
        title: password.title,
        website: password.website,
        username: password.username,
        email: password.email,
        password: exportOptions.includePasswords ? password.password : '[HIDDEN]',
        category: password.category,
        notes: password.notes,
        tags: password.tags,
        createdAt: password.createdAt
      }));
      
      return JSON.stringify(exportData, null, 2);
    } else if (exportOptions.format === 'csv') {
      const headers = ['Title', 'Website', 'Username', 'Email', 'Password', 'Category', 'Notes', 'Tags', 'Created At'];
      const rows = passwords.passwords.map(password => [
        password.title,
        password.website || '',
        password.username || '',
        password.email || '',
        exportOptions.includePasswords ? password.password : '[HIDDEN]',
        password.category,
        password.notes || '',
        password.tags.join(';'),
        password.createdAt.toISOString()
      ]);
      
      const csvContent = [headers, ...rows]
        .map(row => row.map(field => `"${field}"`).join(','))
        .join('\n');
      
      return csvContent;
    }
    
    throw new AppError('Invalid export format', 400);
  }
}