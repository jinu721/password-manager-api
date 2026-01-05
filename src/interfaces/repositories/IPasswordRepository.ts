import { CreatePasswordDTO, UpdatePasswordDTO, SearchPasswordsDTO, PaginatedPasswordsResponseDTO, PasswordResponseDTO, PasswordCategory } from '@/interfaces/dtos/PasswordDTO';

export interface IPasswordRepository {
  create(userId: string, passwordData: CreatePasswordDTO, masterKey: string): Promise<PasswordResponseDTO>;
  findById(id: string, userId: string, masterKey: string): Promise<PasswordResponseDTO | null>;
  findAll(userId: string, searchParams: SearchPasswordsDTO, masterKey: string): Promise<PaginatedPasswordsResponseDTO>;
  update(id: string, userId: string, updateData: UpdatePasswordDTO, masterKey: string): Promise<PasswordResponseDTO | null>;
  delete(id: string, userId: string): Promise<boolean>;
  updateLastAccessed(id: string, userId: string): Promise<boolean>;
  findByCategory(userId: string, category: PasswordCategory, masterKey: string): Promise<PasswordResponseDTO[]>;
  findDuplicatePasswords(userId: string, masterKey: string): Promise<PasswordResponseDTO[]>;
  findWeakPasswords(userId: string, masterKey: string): Promise<PasswordResponseDTO[]>;
  getSecurityAnalysis(userId: string, masterKey: string): Promise<{
    totalPasswords: number;
    weakPasswords: number;
    duplicatePasswords: number;
    oldPasswords: number;
    categoryBreakdown: Record<PasswordCategory, number>;
  }>;
}