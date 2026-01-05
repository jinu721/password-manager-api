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

export interface IPasswordService {
  createPassword(userId: string, passwordData: CreatePasswordDTO, masterKey: string): Promise<PasswordResponseDTO>;
  getPasswordById(id: string, userId: string, masterKey: string): Promise<PasswordResponseDTO>;
  getAllPasswords(userId: string, searchParams: SearchPasswordsDTO, masterKey: string): Promise<PaginatedPasswordsResponseDTO>;
  updatePassword(id: string, userId: string, updateData: UpdatePasswordDTO, masterKey: string): Promise<PasswordResponseDTO>;
  deletePassword(id: string, userId: string): Promise<void>;
  getPasswordsByCategory(userId: string, category: PasswordCategory, masterKey: string): Promise<PasswordResponseDTO[]>;
  generatePassword(options: GeneratePasswordDTO): Promise<string>;
  checkPasswordStrength(passwordData: PasswordStrengthDTO): Promise<{
    score: number;
    strength: string;
    feedback: string[];
  }>;
  getSecurityAnalysis(userId: string, masterKey: string): Promise<{
    totalPasswords: number;
    weakPasswords: number;
    duplicatePasswords: number;
    oldPasswords: number;
    categoryBreakdown: Record<PasswordCategory, number>;
    recommendations: string[];
  }>;
  exportPasswords(userId: string, exportOptions: ExportPasswordsDTO, masterKey: string): Promise<string>;
}