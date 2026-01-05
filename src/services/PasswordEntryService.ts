import { IPasswordEntryService } from '@/interfaces/services/IPasswordEntryService';
import { IPasswordEntryRepository } from '@/interfaces/repositories/IPasswordEntryRepository';
import { IUserRepository } from '@/interfaces/repositories/IUserRepository';
import {
  CreatePasswordEntryDTO,
  UpdatePasswordEntryDTO,
  SearchPasswordEntriesDTO,
  PaginatedPasswordEntriesResponseDTO,
  PasswordEntryResponseDTO,
  PasswordEntryWithPasswordDTO,
  GeneratePasswordDTO,
  PasswordStrengthDTO,
  PasswordStrengthResponseDTO,
  PasswordEntryType,
  PasswordStrengthLevel
} from '@/interfaces/dtos/PasswordEntryDTO';
import { AppError } from '@/utils/AppError';
import { EncryptionUtils } from '@/utils/encryptionUtils';
import { PasswordUtils } from '@/utils/passwordUtils';

export class PasswordEntryService implements IPasswordEntryService {
  constructor(
    private passwordEntryRepository: IPasswordEntryRepository,
    private userRepository: IUserRepository
  ) {}

  async createEntry(userId: string, entryData: CreatePasswordEntryDTO, masterPassword: string): Promise<PasswordEntryResponseDTO> {
    if (!entryData.title?.trim()) {
      throw new AppError('Title is required', 400);
    }

    if (!entryData.password?.trim()) {
      throw new AppError('Password is required', 400);
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isValidMasterPassword = await PasswordUtils.comparePassword(
      masterPassword,
      (user as any).masterPassword
    );

    if (!isValidMasterPassword) {
      throw new AppError('Invalid master password', 401);
    }

    return await this.passwordEntryRepository.create(userId, entryData, masterPassword);
  }

  async getEntryById(id: string, userId: string): Promise<PasswordEntryResponseDTO> {
    const entry = await this.passwordEntryRepository.findById(id, userId);
    
    if (!entry) {
      throw new AppError('Password entry not found', 404);
    }
    
    return entry;
  }

  async getEntryWithPassword(id: string, userId: string, masterPassword: string): Promise<PasswordEntryWithPasswordDTO> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isValidMasterPassword = await PasswordUtils.comparePassword(
      masterPassword,
      (user as any).masterPassword
    );

    if (!isValidMasterPassword) {
      throw new AppError('Invalid master password', 401);
    }

    const entry = await this.passwordEntryRepository.findByIdWithPassword(id, userId, masterPassword);
    
    if (!entry) {
      throw new AppError('Password entry not found', 404);
    }
    
    return entry;
  }

  async getAllEntries(userId: string, searchParams: SearchPasswordEntriesDTO): Promise<PaginatedPasswordEntriesResponseDTO> {
    return await this.passwordEntryRepository.findAll(userId, searchParams);
  }

  async updateEntry(id: string, userId: string, updateData: UpdatePasswordEntryDTO, masterPassword: string): Promise<PasswordEntryResponseDTO> {
    const existingEntry = await this.passwordEntryRepository.findById(id, userId);
    
    if (!existingEntry) {
      throw new AppError('Password entry not found', 404);
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isValidMasterPassword = await PasswordUtils.comparePassword(
      masterPassword,
      (user as any).masterPassword
    );

    if (!isValidMasterPassword) {
      throw new AppError('Invalid master password', 401);
    }

    const updatedEntry = await this.passwordEntryRepository.update(id, userId, updateData, masterPassword);
    
    if (!updatedEntry) {
      throw new AppError('Failed to update password entry', 500);
    }
    
    return updatedEntry;
  }

  async deleteEntry(id: string, userId: string): Promise<void> {
    const existingEntry = await this.passwordEntryRepository.findById(id, userId);
    
    if (!existingEntry) {
      throw new AppError('Password entry not found', 404);
    }

    const deleted = await this.passwordEntryRepository.delete(id, userId);
    
    if (!deleted) {
      throw new AppError('Failed to delete password entry', 500);
    }
  }

  async toggleFavorite(id: string, userId: string): Promise<PasswordEntryResponseDTO> {
    const entry = await this.passwordEntryRepository.toggleFavorite(id, userId);
    
    if (!entry) {
      throw new AppError('Password entry not found', 404);
    }
    
    return entry;
  }

  async getEntriesByType(userId: string, type: PasswordEntryType): Promise<PasswordEntryResponseDTO[]> {
    return await this.passwordEntryRepository.findByType(userId, type);
  }

  async getEntriesByTags(userId: string, tags: string[]): Promise<PasswordEntryResponseDTO[]> {
    if (!tags || tags.length === 0) {
      throw new AppError('At least one tag is required', 400);
    }
    
    return await this.passwordEntryRepository.findByTags(userId, tags);
  }

  async generatePassword(options: GeneratePasswordDTO): Promise<string> {
    const {
      length = parseInt(process.env.PASSWORD_GENERATOR_LENGTH as string) || 16,
      includeUppercase = true,
      includeLowercase = true,
      includeNumbers = true,
      includeSymbols = true,
      excludeSimilar = false
    } = options;

    if (length < 4 || length > 128) {
      throw new AppError('Password length must be between 4 and 128 characters', 400);
    }

    if (!includeUppercase && !includeLowercase && !includeNumbers && !includeSymbols) {
      throw new AppError('At least one character type must be included', 400);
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

    let password = '';
    
    if (includeLowercase) {
      const lowerChars = excludeSimilar ? 'abcdefghjkmnpqrstuvwxyz' : 'abcdefghijklmnopqrstuvwxyz';
      password += lowerChars[Math.floor(Math.random() * lowerChars.length)];
    }
    
    if (includeUppercase) {
      const upperChars = excludeSimilar ? 'ABCDEFGHJKMNPQRSTUVWXYZ' : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      password += upperChars[Math.floor(Math.random() * upperChars.length)];
    }
    
    if (includeNumbers) {
      const numberChars = excludeSimilar ? '23456789' : '0123456789';
      password += numberChars[Math.floor(Math.random() * numberChars.length)];
    }
    
    if (includeSymbols) {
      const symbolChars = '!@#$%^&*()_+-=[]{}|;:,.<>?';
      password += symbolChars[Math.floor(Math.random() * symbolChars.length)];
    }
    
    for (let i = password.length; i < length; i++) {
      password += charset[Math.floor(Math.random() * charset.length)];
    }
    
    return password.split('').sort(() => Math.random() - 0.5).join('');
  }

  async checkPasswordStrength(passwordData: PasswordStrengthDTO): Promise<PasswordStrengthResponseDTO> {
    const strength = EncryptionUtils.calculatePasswordStrength(passwordData.password);
    
    const estimatedCrackTime = this.calculateCrackTime(passwordData.password, strength.score);
    
    return {
      score: strength.score,
      level: strength.level.toLowerCase().replace(' ', '_') as PasswordStrengthLevel,
      feedback: strength.feedback,
      estimatedCrackTime
    };
  }

  async getSecurityReport(userId: string, masterPassword: string): Promise<{
    totalEntries: number;
    weakPasswords: number;
    duplicatePasswords: number;
    oldPasswords: number;
    totalByType: Record<PasswordEntryType, number>;
    duplicatePasswordsList: PasswordEntryResponseDTO[];
    weakPasswordsList: PasswordEntryResponseDTO[];
  }> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isValidMasterPassword = await PasswordUtils.comparePassword(
      masterPassword,
      (user as any).masterPassword
    );

    if (!isValidMasterPassword) {
      throw new AppError('Invalid master password', 401);
    }

    const [basicReport, duplicatePasswordsList, weakPasswordsList] = await Promise.all([
      this.passwordEntryRepository.getSecurityReport(userId),
      this.passwordEntryRepository.findDuplicatePasswords(userId, masterPassword),
      this.passwordEntryRepository.findWeakPasswords(userId)
    ]);

    return {
      ...basicReport,
      duplicatePasswords: duplicatePasswordsList.length,
      duplicatePasswordsList,
      weakPasswordsList
    };
  }

  private calculateCrackTime(password: string, score: number): string {
    const charset = this.getCharsetSize(password);
    const combinations = Math.pow(charset, password.length);
    const guessesPerSecond = 1000000000;
    const secondsToCrack = combinations / (2 * guessesPerSecond);

    if (secondsToCrack < 60) {
      return 'Less than a minute';
    } else if (secondsToCrack < 3600) {
      return `${Math.ceil(secondsToCrack / 60)} minutes`;
    } else if (secondsToCrack < 86400) {
      return `${Math.ceil(secondsToCrack / 3600)} hours`;
    } else if (secondsToCrack < 2592000) {
      return `${Math.ceil(secondsToCrack / 86400)} days`;
    } else if (secondsToCrack < 31536000) {
      return `${Math.ceil(secondsToCrack / 2592000)} months`;
    } else {
      return `${Math.ceil(secondsToCrack / 31536000)} years`;
    }
  }

  private getCharsetSize(password: string): number {
    let size = 0;
    
    if (/[a-z]/.test(password)) size += 26;
    if (/[A-Z]/.test(password)) size += 26;
    if (/\d/.test(password)) size += 10;
    if (/[^A-Za-z0-9]/.test(password)) size += 32;
    
    return size;
  }
}