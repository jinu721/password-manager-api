import { Response } from 'express';
import { IAuthService } from '@/interfaces/services/IAuthService';
import {
  RegisterDTO,
  LoginDTO,
  ChangeMasterPasswordDTO,
  RefreshTokenDTO
} from '@/interfaces/dtos/UserDTO';
import { asyncHandler } from '@/utils/asyncHandler';
import { AuthenticatedRequest } from '@/middlewares/auth';

export class AuthController {
  constructor(private authService: IAuthService) {}

  register = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const registerData: RegisterDTO = req.body;
    const result = await this.authService.register(registerData);
    
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: result
    });
  });

  login = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const loginData: LoginDTO = req.body;
    const result = await this.authService.login(loginData);
    
    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: result
    });
  });

  refreshToken = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const refreshTokenData: RefreshTokenDTO = req.body;
    const result = await this.authService.refreshToken(refreshTokenData);
    
    res.status(200).json({
      success: true,
      message: 'Token refreshed successfully',
      data: result
    });
  });

  logout = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const { refreshToken } = req.body;
    await this.authService.logout(refreshToken);
    
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  });

  changeMasterPassword = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const changePasswordData: ChangeMasterPasswordDTO = req.body;
    await this.authService.changeMasterPassword(userId, changePasswordData);
    
    res.status(200).json({
      success: true,
      message: 'Master password changed successfully'
    });
  });

  getProfile = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const user = await this.authService.getProfile(userId);
    
    res.status(200).json({
      success: true,
      data: user
    });
  });

  deleteAccount = asyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    const userId = req.user?.userId as string;
    const { masterPassword } = req.body;
    await this.authService.deleteAccount(userId, masterPassword);
    
    res.status(200).json({
      success: true,
      message: 'Account deleted successfully'
    });
  });
}