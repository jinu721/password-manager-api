import { Response } from 'express';
import { IPasswordEntryService } from '@/interfaces/services/IPasswordEntryService';
import {
  CreatePasswordEntryDTO,
  UpdatePasswordEntryDTO,
  SearchPasswordEntriesDTO,
  GeneratePasswordDTO,
  PasswordStrengthDTO,
  PasswordEntryType
} from '@/interfaces/dtos/PasswordEntryDTO';
import { asyncHandler } from '@/utils/asyncHandler';
import { AuthenticatedRequest } from '@/middlewares/auth';

export class PasswordEntryController {
  constructor(private passwordEntryService: IPasswordEntryService) {}

  createEntry = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { masterPassword, ...entryData } = req.body;
    const createData: CreatePasswordEntryDTO = entryData;
    
    const entry = await this.passwordEntryService.createEntry(userId, createData, masterPassword);
    
    res.status(201).json({
      success: true,
      message: 'Password entry created successfully',
      data: entry
    });
  });

  getEntryById = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { id } = req.params;
    
    const entry = await this.passwordEntryService.getEntryById(id, userId);
    
    res.status(200).json({
      success: true,
      data: entry
    });
  });

  getEntryWithPassword = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { id } = req.params;
    const { masterPassword } = req.body;
    
    const entry = await this.passwordEntryService.getEntryWithPassword(id, userId, masterPassword);
    
    res.status(200).json({
      success: true,
      data: entry
    });
  });

  getAllEntries = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    
    const searchParams: SearchPasswordEntriesDTO = {
      query: req.query.query as string,
      type: req.query.type as PasswordEntryType,
      tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
      isFavorite: req.query.isFavorite === 'true',
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
      sortBy: req.query.sortBy as 'title' | 'createdAt' | 'updatedAt' | 'lastAccessed',
      sortOrder: req.query.sortOrder as 'asc' | 'desc'
    };
    
    const result = await this.passwordEntryService.getAllEntries(userId, searchParams);
    
    res.status(200).json({
      success: true,
      data: result
    });
  });

  updateEntry = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { id } = req.params;
    const { masterPassword, ...updateData } = req.body;
    const updateEntryData: UpdatePasswordEntryDTO = updateData;
    
    const entry = await this.passwordEntryService.updateEntry(id, userId, updateEntryData, masterPassword);
    
    res.status(200).json({
      success: true,
      message: 'Password entry updated successfully',
      data: entry
    });
  });

  deleteEntry = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { id } = req.params;
    
    await this.passwordEntryService.deleteEntry(id, userId);
    
    res.status(200).json({
      success: true,
      message: 'Password entry deleted successfully'
    });
  });

  toggleFavorite = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { id } = req.params;
    
    const entry = await this.passwordEntryService.toggleFavorite(id, userId);
    
    res.status(200).json({
      success: true,
      message: 'Favorite status updated successfully',
      data: entry
    });
  });

  getEntriesByType = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { type } = req.params;
    
    const entries = await this.passwordEntryService.getEntriesByType(userId, type as PasswordEntryType);
    
    res.status(200).json({
      success: true,
      data: entries
    });
  });

  getEntriesByTags = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { tags } = req.query;
    const tagArray = (tags as string).split(',');
    
    const entries = await this.passwordEntryService.getEntriesByTags(userId, tagArray);
    
    res.status(200).json({
      success: true,
      data: entries
    });
  });

  generatePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const options: GeneratePasswordDTO = req.body;
    const password = await this.passwordEntryService.generatePassword(options);
    
    res.status(200).json({
      success: true,
      data: { password }
    });
  });

  checkPasswordStrength = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const passwordData: PasswordStrengthDTO = req.body;
    const strength = await this.passwordEntryService.checkPasswordStrength(passwordData);
    
    res.status(200).json({
      success: true,
      data: strength
    });
  });

  getSecurityReport = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { masterPassword } = req.body;
    
    const report = await this.passwordEntryService.getSecurityReport(userId, masterPassword);
    
    res.status(200).json({
      success: true,
      data: report
    });
  });
}