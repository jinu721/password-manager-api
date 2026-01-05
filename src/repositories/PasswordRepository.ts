import { IPasswordRepository } from '@/interfaces/repositories/IPasswordRepository';
import { CreatePasswordDTO, UpdatePasswordDTO, SearchPasswordsDTO, PaginatedPasswordsResponseDTO, PasswordResponseDTO, PasswordCategory } from '@/interfaces/dtos/PasswordDTO';
import { Password, IPassword } from '@/models/Password';
import { EncryptionUtils } from '@/utils/encryption';
import { AppError } from '@/utils/AppError';

export class PasswordRepository implements IPasswordRepository {
  
  async create(userId: string, passwordData: CreatePasswordDTO, masterKey: string): Promise<PasswordResponseDTO> {
    const encryptedPassword = EncryptionUtils.encryptWithCryptoJS(passwordData.password, masterKey);
    const encryptedNotes = passwordData.notes ? EncryptionUtils.encryptWithCryptoJS(passwordData.notes, masterKey) : undefined;

    const password = await Password.create({
      userId,
      title: passwordData.title,
      website: passwordData.website,
      username: passwordData.username,
      email: passwordData.email,
      encryptedPassword,
      category: passwordData.category,
      encryptedNotes,
      tags: passwordData.tags || []
    });
    
    return this.mapToDTO(password, passwordData.password, passwordData.notes);
  }

  async findById(id: string, userId: string, masterKey: string): Promise<PasswordResponseDTO | null> {
    const password = await Password.findOne({ _id: id, userId });
    
    if (!password) {
      return null;
    }

    await Password.findByIdAndUpdate(id, { lastAccessed: new Date() });

    try {
      const decryptedPassword = EncryptionUtils.decryptWithCryptoJS(password.encryptedPassword, masterKey);
      const decryptedNotes = password.encryptedNotes ? EncryptionUtils.decryptWithCryptoJS(password.encryptedNotes, masterKey) : undefined;
      
      return this.mapToDTO(password, decryptedPassword, decryptedNotes);
    } catch (error) {
      throw new AppError('Failed to decrypt password', 500);
    }
  }

  async findAll(userId: string, searchParams: SearchPasswordsDTO, masterKey: string): Promise<PaginatedPasswordsResponseDTO> {
    const {
      query,
      category,
      tags,
      website,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = searchParams;

    const filter: any = { userId };
    
    if (query) {
      filter.$text = { $search: query };
    }
    
    if (category) {
      filter.category = category;
    }
    
    if (tags && tags.length > 0) {
      filter.tags = { $in: tags };
    }

    if (website) {
      filter.website = { $regex: website, $options: 'i' };
    }

    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;
    
    const [passwords, totalPasswords, summary] = await Promise.all([
      Password.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit),
      Password.countDocuments(filter),
      this.getSecurityAnalysis(userId, masterKey)
    ]);

    const decryptedPasswords: PasswordResponseDTO[] = [];
    
    for (const password of passwords) {
      try {
        const decryptedPassword = EncryptionUtils.decryptWithCryptoJS(password.encryptedPassword, masterKey);
        const decryptedNotes = password.encryptedNotes ? EncryptionUtils.decryptWithCryptoJS(password.encryptedNotes, masterKey) : undefined;
        
        decryptedPasswords.push(this.mapToDTO(password, decryptedPassword, decryptedNotes));
      } catch (error) {
        continue;
      }
    }

    const totalPages = Math.ceil(totalPasswords / limit);

    return {
      passwords: decryptedPasswords,
      pagination: {
        currentPage: page,
        totalPages,
        totalPasswords,
        hasNext: page < totalPages,
        hasPrev: page > 1
      },
      summary: {
        totalByCategory: summary.categoryBreakdown,
        weakPasswords: summary.weakPasswords,
        duplicatePasswords: summary.duplicatePasswords,
        oldPasswords: summary.oldPasswords
      }
    };
  }

  async update(id: string, userId: string, updateData: UpdatePasswordDTO, masterKey: string): Promise<PasswordResponseDTO | null> {
    const updateFields: any = {};
    
    if (updateData.title) updateFields.title = updateData.title;
    if (updateData.website) updateFields.website = updateData.website;
    if (updateData.username) updateFields.username = updateData.username;
    if (updateData.email) updateFields.email = updateData.email;
    if (updateData.category) updateFields.category = updateData.category;
    if (updateData.tags) updateFields.tags = updateData.tags;
    
    if (updateData.password) {
      updateFields.encryptedPassword = EncryptionUtils.encryptWithCryptoJS(updateData.password, masterKey);
    }
    
    if (updateData.notes) {
      updateFields.encryptedNotes = EncryptionUtils.encryptWithCryptoJS(updateData.notes, masterKey);
    }

    const password = await Password.findOneAndUpdate(
      { _id: id, userId },
      updateFields,
      { new: true, runValidators: true }
    );

    if (!password) {
      return null;
    }

    try {
      const decryptedPassword = EncryptionUtils.decryptWithCryptoJS(password.encryptedPassword, masterKey);
      const decryptedNotes = password.encryptedNotes ? EncryptionUtils.decryptWithCryptoJS(password.encryptedNotes, masterKey) : undefined;
      
      return this.mapToDTO(password, decryptedPassword, decryptedNotes);
    } catch (error) {
      throw new AppError('Failed to decrypt password', 500);
    }
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const result = await Password.findOneAndDelete({ _id: id, userId });
    return !!result;
  }

  async updateLastAccessed(id: string, userId: string): Promise<boolean> {
    const result = await Password.findOneAndUpdate(
      { _id: id, userId },
      { lastAccessed: new Date() }
    );
    return !!result;
  }

  async findByCategory(userId: string, category: PasswordCategory, masterKey: string): Promise<PasswordResponseDTO[]> {
    const passwords = await Password.find({ userId, category }).sort({ createdAt: -1 });
    
    const decryptedPasswords: PasswordResponseDTO[] = [];
    
    for (const password of passwords) {
      try {
        const decryptedPassword = EncryptionUtils.decryptWithCryptoJS(password.encryptedPassword, masterKey);
        const decryptedNotes = password.encryptedNotes ? EncryptionUtils.decryptWithCryptoJS(password.encryptedNotes, masterKey) : undefined;
        
        decryptedPasswords.push(this.mapToDTO(password, decryptedPassword, decryptedNotes));
      } catch (error) {
        continue;
      }
    }
    
    return decryptedPasswords;
  }

  async findDuplicatePasswords(userId: string, masterKey: string): Promise<PasswordResponseDTO[]> {
    const passwords = await Password.find({ userId });
    const decryptedPasswords: { password: IPassword; decrypted: string }[] = [];
    
    for (const password of passwords) {
      try {
        const decryptedPassword = EncryptionUtils.decryptWithCryptoJS(password.encryptedPassword, masterKey);
        decryptedPasswords.push({ password, decrypted: decryptedPassword });
      } catch (error) {
        continue;
      }
    }

    const duplicates: PasswordResponseDTO[] = [];
    const seen = new Set<string>();
    
    for (const item of decryptedPasswords) {
      if (seen.has(item.decrypted)) {
        const decryptedNotes = item.password.encryptedNotes ? 
          EncryptionUtils.decryptWithCryptoJS(item.password.encryptedNotes, masterKey) : undefined;
        duplicates.push(this.mapToDTO(item.password, item.decrypted, decryptedNotes));
      } else {
        seen.add(item.decrypted);
      }
    }
    
    return duplicates;
  }

  async findWeakPasswords(userId: string, masterKey: string): Promise<PasswordResponseDTO[]> {
    const passwords = await Password.find({ userId });
    const weakPasswords: PasswordResponseDTO[] = [];
    
    for (const password of passwords) {
      try {
        const decryptedPassword = EncryptionUtils.decryptWithCryptoJS(password.encryptedPassword, masterKey);
        const strength = EncryptionUtils.calculatePasswordStrength(decryptedPassword);
        
        if (strength.score < 4) {
          const decryptedNotes = password.encryptedNotes ? 
            EncryptionUtils.decryptWithCryptoJS(password.encryptedNotes, masterKey) : undefined;
          weakPasswords.push(this.mapToDTO(password, decryptedPassword, decryptedNotes));
        }
      } catch (error) {
        continue;
      }
    }
    
    return weakPasswords;
  }

  async getSecurityAnalysis(userId: string, masterKey: string): Promise<{
    totalPasswords: number;
    weakPasswords: number;
    duplicatePasswords: number;
    oldPasswords: number;
    categoryBreakdown: Record<PasswordCategory, number>;
  }> {
    const passwords = await Password.find({ userId });
    
    const categoryBreakdown = Object.values(PasswordCategory).reduce((acc, category) => {
      acc[category] = 0;
      return acc;
    }, {} as Record<PasswordCategory, number>);

    let weakPasswords = 0;
    let oldPasswords = 0;
    const passwordValues = new Set<string>();
    let duplicatePasswords = 0;

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    for (const password of passwords) {
      categoryBreakdown[password.category]++;
      
      if (password.createdAt < sixMonthsAgo) {
        oldPasswords++;
      }

      try {
        const decryptedPassword = EncryptionUtils.decryptWithCryptoJS(password.encryptedPassword, masterKey);
        
        if (passwordValues.has(decryptedPassword)) {
          duplicatePasswords++;
        } else {
          passwordValues.add(decryptedPassword);
        }

        const strength = EncryptionUtils.calculatePasswordStrength(decryptedPassword);
        if (strength.score < 4) {
          weakPasswords++;
        }
      } catch (error) {
        continue;
      }
    }

    return {
      totalPasswords: passwords.length,
      weakPasswords,
      duplicatePasswords,
      oldPasswords,
      categoryBreakdown
    };
  }

  private mapToDTO(password: IPassword, decryptedPassword: string, decryptedNotes?: string): PasswordResponseDTO {
    const strength = EncryptionUtils.calculatePasswordStrength(decryptedPassword);
    
    return {
      id: password._id.toString(),
      title: password.title,
      website: password.website,
      username: password.username,
      email: password.email,
      password: decryptedPassword,
      category: password.category,
      notes: decryptedNotes,
      tags: password.tags,
      passwordStrength: {
        score: strength.score,
        strength: strength.strength,
        feedback: strength.feedback
      },
      lastAccessed: password.lastAccessed,
      createdAt: password.createdAt,
      updatedAt: password.updatedAt
    };
  }
}