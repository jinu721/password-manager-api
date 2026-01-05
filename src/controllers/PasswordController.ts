import { Response } from 'express';
import { IPasswordService } from '@/interfaces/services/IPasswordService';
import {
  CreatePasswordDTO,
  UpdatePasswordDTO,
  SearchPasswordsDTO,
  PasswordCategory,
  GeneratePasswordDTO,
  PasswordStrengthDTO,
  ExportPasswordsDTO
} from '@/interfaces/dtos/PasswordDTO';
import { asyncHandler } from '@/utils/asyncHandler';
import { AuthenticatedRequest } from '@/middlewares/auth';

export class PasswordController {
  constructor(private passwordService: IPasswordService) {}

  createPassword = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const masterKey = req.masterKey as string;
    const passwordData: CreatePasswordDTO = req.body;
    
    const password = await this.passwordService.createPassword(userId, passwordData, masterKey);
    
    res.status(201).json({
      success: true,
      message: 'Password created successfully',
      data: password
    });
  });

  getPasswordById = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const userId = req.user?.userId as string;
    const masterKey = req.masterKey as string;
    
    const password = await this.passwordService.getPasswordById(id, userId, masterKey);
    
    res.status(200).json({
      success: true,
      data: password
    });
  });

  getAllPasswords = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const masterKey = req.masterKey as string;
    
    const searchParams: SearchPasswordsDTO = {
      query: req.query.query as string,
      category: req.query.category as PasswordCategory,
      tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
      website: req.query.website as string,
      page: req.query.page ? parseInt(req.query.page as string) : 1,
      limit: req.query.limit ? parseInt(req.query.limit as string) : 10,
      sortBy: req.query.sortBy as 'title' | 'website' | 'category' | 'createdAt' | 'updatedAt' | 'lastAccessed',
      sortOrder: req.query.sortOrder as 'asc' | 'desc'
    };
    
    const result = await this.passwordService.getAllPasswords(userId, searchParams, masterKey);
    
    res.status(200).json({
      success: true,
      data: result
    });
  });

  updatePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const userId = req.user?.userId as string;
    const masterKey = req.masterKey as string;
    const updateData: UpdatePasswordDTO = req.body;
    
    const password = await this.passwordService.updatePassword(id, userId, updateData, masterKey);
    
    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
      data: password
    });
  });

  deletePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { id } = req.params;
    const userId = req.user?.userId as string;
    
    await this.passwordService.deletePassword(id, userId);
    
    res.status(200).json({
      success: true,
      message: 'Password deleted successfully'
    });
  });

  getPasswordsByCategory = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { category } = req.params;
    const userId = req.user?.userId as string;
    const masterKey = req.masterKey as string;
    
    const passwords = await this.passwordService.getPasswordsByCategory(userId, category as PasswordCategory, masterKey);
    
    res.status(200).json({
      success: true,
      data: passwords
    });
  });

  generatePassword = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const options: GeneratePasswordDTO = req.body;
    const password = await this.passwordService.generatePassword(options);
    
    res.status(200).json({
      success: true,
      data: { password }
    });
  });

  checkPasswordStrength = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const passwordData: PasswordStrengthDTO = req.body;
    const result = await this.passwordService.checkPasswordStrength(passwordData);
    
    res.status(200).json({
      success: true,
      data: result
    });
  });

  getSecurityAnalysis = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const masterKey = req.masterKey as string;
    
    const analysis = await this.passwordService.getSecurityAnalysis(userId, masterKey);
    
    res.status(200).json({
      success: true,
      data: analysis
    });
  });

  exportPasswords = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const masterKey = req.masterKey as string;
    const exportOptions: ExportPasswordsDTO = req.body;
    
    const exportData = await this.passwordService.exportPasswords(userId, exportOptions, masterKey);
    
    const filename = `passwords_export_${new Date().toISOString().split('T')[0]}.${exportOptions.format}`;
    const contentType = exportOptions.format === 'json' ? 'application/json' : 'text/csv';
    
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    
    res.status(200).send(exportData);
  });
}