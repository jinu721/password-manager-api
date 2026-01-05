export enum PasswordEntryType {
  LOGIN = 'login',
  CREDIT_CARD = 'credit_card',
  SECURE_NOTE = 'secure_note',
  IDENTITY = 'identity',
  WIFI = 'wifi',
  SERVER = 'server'
}

export enum PasswordStrengthLevel {
  VERY_WEAK = 'very_weak',
  WEAK = 'weak',
  FAIR = 'fair',
  GOOD = 'good',
  STRONG = 'strong'
}

export interface CreatePasswordEntryDTO {
  title: string;
  type: PasswordEntryType;
  websiteUrl?: string;
  username?: string;
  password: string;
  email?: string;
  notes?: string;
  tags?: string[];
  customFields?: Record<string, string>;
}

export interface UpdatePasswordEntryDTO {
  title?: string;
  websiteUrl?: string;
  username?: string;
  password?: string;
  email?: string;
  notes?: string;
  tags?: string[];
  customFields?: Record<string, string>;
}

export interface PasswordEntryResponseDTO {
  id: string;
  title: string;
  type: PasswordEntryType;
  websiteUrl?: string;
  username?: string;
  email?: string;
  notes?: string;
  tags: string[];
  customFields?: Record<string, string>;
  passwordStrength: {
    score: number;
    level: PasswordStrengthLevel;
  };
  isFavorite: boolean;
  lastAccessed?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PasswordEntryWithPasswordDTO extends PasswordEntryResponseDTO {
  password: string;
}

export interface SearchPasswordEntriesDTO {
  query?: string;
  type?: PasswordEntryType;
  tags?: string[];
  isFavorite?: boolean;
  page?: number;
  limit?: number;
  sortBy?: 'title' | 'createdAt' | 'updatedAt' | 'lastAccessed';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedPasswordEntriesResponseDTO {
  entries: PasswordEntryResponseDTO[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalEntries: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  summary: {
    totalByType: Record<PasswordEntryType, number>;
    weakPasswords: number;
    duplicatePasswords: number;
    oldPasswords: number;
  };
}

export interface GeneratePasswordDTO {
  length?: number;
  includeUppercase?: boolean;
  includeLowercase?: boolean;
  includeNumbers?: boolean;
  includeSymbols?: boolean;
  excludeSimilar?: boolean;
}

export interface PasswordStrengthDTO {
  password: string;
}

export interface PasswordStrengthResponseDTO {
  score: number;
  level: PasswordStrengthLevel;
  feedback: string[];
  estimatedCrackTime: string;
}