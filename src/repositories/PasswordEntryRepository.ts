import { IPasswordEntryRepository } from '@/interfaces/repositories/IPasswordEntryRepository';
import {
  CreatePasswordEntryDTO,
  UpdatePasswordEntryDTO,
  SearchPasswordEntriesDTO,
  PaginatedPasswordEntriesResponseDTO,
  PasswordEntryResponseDTO,
  PasswordEntryWithPasswordDTO,
  PasswordEntryType,
  PasswordStrengthLevel
} from '@/interfaces/dtos/PasswordEntryDTO';
import { PasswordEntry, IPasswordEntry } from '@/models/PasswordEntry';
import { EncryptionUtils } from '@/utils/encryptionUtils';
import { AppError } from '@/utils/AppError';

export class PasswordEntryRepository implements IPasswordEntryRepository {
  
  async create(userId: string, entryData: CreatePasswordEntryDTO, masterKey: string): Promise<PasswordEntryResponseDTO> {
    const encryptedPassword = EncryptionUtils.encryptWithMasterKey(entryData.password, masterKey);
    
    let encryptedNotes;
    let notesIv;
    if (entryData.notes) {
      const notesEncryption = EncryptionUtils.encryptWithMasterKey(entryData.notes, masterKey);
      encryptedNotes = notesEncryption.encryptedData;
      notesIv = notesEncryption.iv;
    }

    let customFields;
    if (entryData.customFields) {
      customFields = new Map();
      for (const [key, value] of Object.entries(entryData.customFields)) {
        const encrypted = EncryptionUtils.encryptWithMasterKey(value, masterKey);
        customFields.set(key, {
          encryptedValue: encrypted.encryptedData,
          iv: encrypted.iv
        });
      }
    }

    const passwordStrength = EncryptionUtils.calculatePasswordStrength(entryData.password);
    
    const entry = await PasswordEntry.create({
      userId,
      title: entryData.title,
      type: entryData.type,
      websiteUrl: entryData.websiteUrl,
      username: entryData.username,
      encryptedPassword: encryptedPassword.encryptedData,
      passwordIv: encryptedPassword.iv,
      email: entryData.email,
      encryptedNotes,
      notesIv,
      tags: entryData.tags || [],
      customFields,
      passwordStrength: {
        score: passwordStrength.score,
        level: passwordStrength.level.toLowerCase().replace(' ', '_') as PasswordStrengthLevel
      }
    });
    
    return this.mapToDTO(entry);
  }

  async findById(id: string, userId: string): Promise<PasswordEntryResponseDTO | null> {
    const entry = await PasswordEntry.findOne({ _id: id, userId });
    return entry ? this.mapToDTO(entry) : null;
  }

  async findByIdWithPassword(id: string, userId: string, masterKey: string): Promise<PasswordEntryWithPasswordDTO | null> {
    const entry = await PasswordEntry.findOne({ _id: id, userId });
    if (!entry) return null;

    await this.updateLastAccessed(id, userId);

    const decryptedPassword = EncryptionUtils.decryptWithMasterKey({
      encryptedData: entry.encryptedPassword,
      iv: entry.passwordIv
    }, masterKey);

    return {
      ...this.mapToDTO(entry),
      password: decryptedPassword
    };
  }

  async findAll(userId: string, searchParams: SearchPasswordEntriesDTO): Promise<PaginatedPasswordEntriesResponseDTO> {
    const {
      query,
      type,
      tags,
      isFavorite,
      page = 1,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc'
    } = searchParams;

    const filter: any = { userId };
    
    if (query) {
      filter.$text = { $search: query };
    }
    
    if (type) {
      filter.type = type;
    }
    
    if (tags && tags.length > 0) {
      filter.tags = { $in: tags };
    }

    if (isFavorite !== undefined) {
      filter.isFavorite = isFavorite;
    }

    const sortOptions: any = {};
    sortOptions[sortBy] = sortOrder === 'asc' ? 1 : -1;

    const skip = (page - 1) * limit;
    
    const [entries, totalEntries, summary] = await Promise.all([
      PasswordEntry.find(filter)
        .sort(sortOptions)
        .skip(skip)
        .limit(limit),
      PasswordEntry.countDocuments(filter),
      this.getSecurityReport(userId)
    ]);

    const totalPages = Math.ceil(totalEntries / limit);

    return {
      entries: entries.map(entry => this.mapToDTO(entry)),
      pagination: {
        currentPage: page,
        totalPages,
        totalEntries,
        hasNext: page < totalPages,
        hasPrev: page > 1
      },
      summary
    };
  }

  async update(id: string, userId: string, updateData: UpdatePasswordEntryDTO, masterKey: string): Promise<PasswordEntryResponseDTO | null> {
    const updateFields: any = {};

    if (updateData.title) updateFields.title = updateData.title;
    if (updateData.websiteUrl !== undefined) updateFields.websiteUrl = updateData.websiteUrl;
    if (updateData.username !== undefined) updateFields.username = updateData.username;
    if (updateData.email !== undefined) updateFields.email = updateData.email;
    if (updateData.tags !== undefined) updateFields.tags = updateData.tags;

    if (updateData.password) {
      const encryptedPassword = EncryptionUtils.encryptWithMasterKey(updateData.password, masterKey);
      updateFields.encryptedPassword = encryptedPassword.encryptedData;
      updateFields.passwordIv = encryptedPassword.iv;

      const passwordStrength = EncryptionUtils.calculatePasswordStrength(updateData.password);
      updateFields.passwordStrength = {
        score: passwordStrength.score,
        level: passwordStrength.level.toLowerCase().replace(' ', '_') as PasswordStrengthLevel
      };
    }

    if (updateData.notes !== undefined) {
      if (updateData.notes) {
        const notesEncryption = EncryptionUtils.encryptWithMasterKey(updateData.notes, masterKey);
        updateFields.encryptedNotes = notesEncryption.encryptedData;
        updateFields.notesIv = notesEncryption.iv;
      } else {
        updateFields.encryptedNotes = undefined;
        updateFields.notesIv = undefined;
      }
    }

    if (updateData.customFields !== undefined) {
      if (updateData.customFields && Object.keys(updateData.customFields).length > 0) {
        const customFields = new Map();
        for (const [key, value] of Object.entries(updateData.customFields)) {
          const encrypted = EncryptionUtils.encryptWithMasterKey(value, masterKey);
          customFields.set(key, {
            encryptedValue: encrypted.encryptedData,
            iv: encrypted.iv
          });
        }
        updateFields.customFields = customFields;
      } else {
        updateFields.customFields = undefined;
      }
    }

    const entry = await PasswordEntry.findOneAndUpdate(
      { _id: id, userId },
      updateFields,
      { new: true, runValidators: true }
    );
    
    return entry ? this.mapToDTO(entry) : null;
  }

  async delete(id: string, userId: string): Promise<boolean> {
    const result = await PasswordEntry.findOneAndDelete({ _id: id, userId });
    return !!result;
  }

  async toggleFavorite(id: string, userId: string): Promise<PasswordEntryResponseDTO | null> {
    const entry = await PasswordEntry.findOne({ _id: id, userId });
    if (!entry) return null;

    entry.isFavorite = !entry.isFavorite;
    await entry.save();

    return this.mapToDTO(entry);
  }

  async updateLastAccessed(id: string, userId: string): Promise<boolean> {
    const result = await PasswordEntry.findOneAndUpdate(
      { _id: id, userId },
      { lastAccessed: new Date() }
    );
    return !!result;
  }

  async findByType(userId: string, type: PasswordEntryType): Promise<PasswordEntryResponseDTO[]> {
    const entries = await PasswordEntry.find({ userId, type }).sort({ createdAt: -1 });
    return entries.map(entry => this.mapToDTO(entry));
  }

  async findByTags(userId: string, tags: string[]): Promise<PasswordEntryResponseDTO[]> {
    const entries = await PasswordEntry.find({ 
      userId, 
      tags: { $in: tags } 
    }).sort({ createdAt: -1 });
    return entries.map(entry => this.mapToDTO(entry));
  }

  async findDuplicatePasswords(userId: string, masterKey: string): Promise<PasswordEntryResponseDTO[]> {
    const entries = await PasswordEntry.find({ userId });
    const passwordMap = new Map<string, IPasswordEntry[]>();

    for (const entry of entries) {
      try {
        const decryptedPassword = EncryptionUtils.decryptWithMasterKey({
          encryptedData: entry.encryptedPassword,
          iv: entry.passwordIv
        }, masterKey);

        if (!passwordMap.has(decryptedPassword)) {
          passwordMap.set(decryptedPassword, []);
        }
        passwordMap.get(decryptedPassword)?.push(entry);
      } catch (error) {
        continue;
      }
    }

    const duplicates: IPasswordEntry[] = [];
    for (const [password, entriesWithPassword] of passwordMap) {
      if (entriesWithPassword.length > 1) {
        duplicates.push(...entriesWithPassword);
      }
    }

    return duplicates.map(entry => this.mapToDTO(entry));
  }

  async findWeakPasswords(userId: string): Promise<PasswordEntryResponseDTO[]> {
    const entries = await PasswordEntry.find({ 
      userId,
      'passwordStrength.level': { 
        $in: [PasswordStrengthLevel.VERY_WEAK, PasswordStrengthLevel.WEAK] 
      }
    }).sort({ 'passwordStrength.score': 1 });
    
    return entries.map(entry => this.mapToDTO(entry));
  }

  async getSecurityReport(userId: string): Promise<{
    totalEntries: number;
    weakPasswords: number;
    duplicatePasswords: number;
    oldPasswords: number;
    totalByType: Record<PasswordEntryType, number>;
  }> {
    const [totalEntries, weakPasswords, typeStats, oldPasswords] = await Promise.all([
      PasswordEntry.countDocuments({ userId }),
      PasswordEntry.countDocuments({ 
        userId,
        'passwordStrength.level': { 
          $in: [PasswordStrengthLevel.VERY_WEAK, PasswordStrengthLevel.WEAK] 
        }
      }),
      PasswordEntry.aggregate([
        { $match: { userId: userId } },
        { $group: { _id: '$type', count: { $sum: 1 } } }
      ]),
      PasswordEntry.countDocuments({
        userId,
        updatedAt: { $lt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) }
      })
    ]);

    const totalByType = Object.values(PasswordEntryType).reduce((acc, type) => {
      acc[type] = 0;
      return acc;
    }, {} as Record<PasswordEntryType, number>);

    typeStats.forEach((stat: any) => {
      totalByType[stat._id as PasswordEntryType] = stat.count;
    });

    return {
      totalEntries,
      weakPasswords,
      duplicatePasswords: 0,
      oldPasswords,
      totalByType
    };
  }

  private mapToDTO(entry: IPasswordEntry): PasswordEntryResponseDTO {
    const customFields: Record<string, string> = {};
    if (entry.customFields) {
      for (const [key] of entry.customFields) {
        customFields[key] = '[ENCRYPTED]';
      }
    }

    return {
      id: entry._id.toString(),
      title: entry.title,
      type: entry.type,
      websiteUrl: entry.websiteUrl,
      username: entry.username,
      email: entry.email,
      notes: entry.encryptedNotes ? '[ENCRYPTED]' : undefined,
      tags: entry.tags,
      customFields: Object.keys(customFields).length > 0 ? customFields : undefined,
      passwordStrength: entry.passwordStrength,
      isFavorite: entry.isFavorite,
      lastAccessed: entry.lastAccessed,
      createdAt: entry.createdAt,
      updatedAt: entry.updatedAt
    };
  }
}