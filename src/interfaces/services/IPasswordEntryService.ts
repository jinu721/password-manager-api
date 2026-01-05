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
  PasswordEntryType
} from '@/interfaces/dtos/PasswordEntryDTO';

export interface IPasswordEntryService {
  createEntry(userId: string, entryData: CreatePasswordEntryDTO, masterPassword: string): Promise<PasswordEntryResponseDTO>;
  getEntryById(id: string, userId: string): Promise<PasswordEntryResponseDTO>;
  getEntryWithPassword(id: string, userId: string, masterPassword: string): Promise<PasswordEntryWithPasswordDTO>;
  getAllEntries(userId: string, searchParams: SearchPasswordEntriesDTO): Promise<PaginatedPasswordEntriesResponseDTO>;
  updateEntry(id: string, userId: string, updateData: UpdatePasswordEntryDTO, masterPassword: string): Promise<PasswordEntryResponseDTO>;
  deleteEntry(id: string, userId: string): Promise<void>;
  toggleFavorite(id: string, userId: string): Promise<PasswordEntryResponseDTO>;
  getEntriesByType(userId: string, type: PasswordEntryType): Promise<PasswordEntryResponseDTO[]>;
  getEntriesByTags(userId: string, tags: string[]): Promise<PasswordEntryResponseDTO[]>;
  generatePassword(options: GeneratePasswordDTO): Promise<string>;
  checkPasswordStrength(passwordData: PasswordStrengthDTO): Promise<PasswordStrengthResponseDTO>;
  getSecurityReport(userId: string, masterPassword: string): Promise<{
    totalEntries: number;
    weakPasswords: number;
    duplicatePasswords: number;
    oldPasswords: number;
    totalByType: Record<PasswordEntryType, number>;
    duplicatePasswordsList: PasswordEntryResponseDTO[];
    weakPasswordsList: PasswordEntryResponseDTO[];
  }>;
}