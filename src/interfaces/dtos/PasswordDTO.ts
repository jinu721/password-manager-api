export enum PasswordCategory {
  SOCIAL = 'social',
  WORK = 'work',
  FINANCE = 'finance',
  SHOPPING = 'shopping',
  ENTERTAINMENT = 'entertainment',
  UTILITIES = 'utilities',
  HEALTH = 'health',
  EDUCATION = 'education',
  OTHER = 'other'
}

export interface CreatePasswordDTO {
  title: string;
  website?: string;
  username?: string;
  email?: string;
  password: string;
  category: PasswordCategory;
  notes?: string;
  tags?: string[];
}

export interface UpdatePasswordDTO {
  title?: string;
  website?: string;
  username?: string;
  email?: string;
  password?: string;
  category?: PasswordCategory;
  notes?: string;
  tags?: string[];
}

export interface PasswordResponseDTO {
  id: string;
  title: string;
  website?: string;
  username?: string;
  email?: string;
  password: string;
  category: PasswordCategory;
  notes?: string;
  tags: string[];
  passwordStrength: {
    score: number;
    strength: string;
    feedback: string[];
  };
  lastAccessed?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface SearchPasswordsDTO {
  query?: string;
  category?: PasswordCategory;
  tags?: string[];
  website?: string;
  page?: number;
  limit?: number;
  sortBy?: 'title' | 'website' | 'category' | 'createdAt' | 'updatedAt' | 'lastAccessed';
  sortOrder?: 'asc' | 'desc';
}

export interface PaginatedPasswordsResponseDTO {
  passwords: PasswordResponseDTO[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalPasswords: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  summary: {
    totalByCategory: Record<PasswordCategory, number>;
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

export interface ExportPasswordsDTO {
  format: 'json' | 'csv';
  includePasswords: boolean;
}