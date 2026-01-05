import {
  CreatePasswordEntryDTO,
  UpdatePasswordEntryDTO,
  SearchPasswordEntriesDTO,
  PaginatedPasswordEntriesResponseDTO,
  PasswordEntryResponseDTO,
  PasswordEntryWithPasswordDTO,
  PasswordEntryType
} from '@/interfaces/dtos/PasswordEntryDTO';

export interface IPasswordEntryRepository {
  create(userId: string, entryData: CreatePasswordEntryDTO, masterKey: string): Promise<PasswordEntryResponseDTO>;
  findById(id: string, userId: string): Promise<PasswordEntryResponseDTO | null>;
  findByIdWithPassword(id: string, userId: string, masterKey: string): Promise<PasswordEntryWithPasswordDTO | null>;
  findAll(userId: string, searchParams: SearchPasswordEntriesDTO): Promise<PaginatedPasswordEntriesResponseDTO>;
  update(id: string, userId: string, updateData: UpdatePasswordEntryDTO, masterKey: string): Promise<PasswordEntryResponseDTO | null>;
  delete(id: string, userId: string): Promise<boolean>;
  toggleFavorite(id: string, userId: string): Promise<PasswordEntryResponseDTO | null>;
  updateLastAccessed(id: string, userId: string): Promise<boolean>;
  findByType(userId: string, type: PasswordEntryType): Promise<PasswordEntryResponseDTO[]>;
  findByTags(userId: string, tags: string[]): Promise<PasswordEntryResponseDTO[]>;
  findDuplicatePasswords(userId: string, masterKey: string): Promise<PasswordEntryResponseDTO[]>;
  findWeakPasswords(userId: string): Promise<PasswordEntryResponseDTO[]>;
  getSecurityReport(userId: string): Promise<{
    totalEntries: number;
    weakPasswords: number;
    duplicatePasswords: number;
    oldPasswords: number;
    totalByType: Record<PasswordEntryType, number>;
  }>;
}