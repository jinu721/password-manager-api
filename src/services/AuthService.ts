import { IAuthService } from '@/interfaces/services/IAuthService';
import { IUserRepository } from '@/interfaces/repositories/IUserRepository';
import { IRefreshTokenRepository } from '@/repositories/RefreshTokenRepository';
import {
  RegisterDTO,
  LoginDTO,
  ChangeMasterPasswordDTO,
  AuthResponseDTO,
  RefreshTokenDTO,
  TokenResponseDTO,
  UserResponseDTO
} from '@/interfaces/dtos/UserDTO';
import { AppError } from '@/utils/AppError';
import { PasswordUtils } from '@/utils/passwordUtils';
import { TokenUtils } from '@/utils/tokenUtils';

export class AuthService implements IAuthService {
  constructor(
    private userRepository: IUserRepository,
    private refreshTokenRepository: IRefreshTokenRepository
  ) {}

  async register(registerData: RegisterDTO): Promise<AuthResponseDTO> {
    if (registerData.masterPassword !== registerData.confirmMasterPassword) {
      throw new AppError('Master passwords do not match', 400);
    }

    const passwordValidation = PasswordUtils.validateMasterPasswordStrength(registerData.masterPassword);
    if (!passwordValidation.isValid) {
      throw new AppError(passwordValidation.errors.join(', '), 400);
    }

    const existingUser = await this.userRepository.findByEmail(registerData.email);
    if (existingUser) {
      throw new AppError('Email already exists', 400);
    }

    const user = await this.userRepository.create(registerData);
    
    const tokenPayload = {
      userId: user.id,
      email: user.email
    };

    const accessToken = TokenUtils.generateAccessToken(tokenPayload);
    const refreshToken = TokenUtils.generateRefreshToken(tokenPayload);

    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7);

    await this.refreshTokenRepository.create({
      userId: user.id,
      token: refreshToken,
      expiresAt: refreshTokenExpiry
    });

    return {
      user,
      accessToken,
      refreshToken,
      expiresIn: process.env.JWT_EXPIRES_IN as string
    };
  }

  async login(loginData: LoginDTO): Promise<AuthResponseDTO> {
    const user = await this.userRepository.findByEmail(loginData.email);
    if (!user) {
      throw new AppError('Invalid email or master password', 401);
    }

    const isPasswordValid = await PasswordUtils.comparePassword(
      loginData.masterPassword,
      (user as any).masterPassword
    );

    if (!isPasswordValid) {
      throw new AppError('Invalid email or master password', 401);
    }

    await this.userRepository.updateLastLogin(user.id);

    const tokenPayload = {
      userId: user.id,
      email: user.email
    };

    const accessToken = TokenUtils.generateAccessToken(tokenPayload);
    const refreshToken = TokenUtils.generateRefreshToken(tokenPayload);

    const refreshTokenExpiry = new Date();
    refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7);

    await this.refreshTokenRepository.create({
      userId: user.id,
      token: refreshToken,
      expiresAt: refreshTokenExpiry
    });

    return {
      user,
      accessToken,
      refreshToken,
      expiresIn: process.env.JWT_EXPIRES_IN as string
    };
  }

  async refreshToken(refreshTokenData: RefreshTokenDTO): Promise<TokenResponseDTO> {
    try {
      const payload = TokenUtils.verifyRefreshToken(refreshTokenData.refreshToken);
      
      const storedToken = await this.refreshTokenRepository.findByToken(refreshTokenData.refreshToken);
      if (!storedToken) {
        throw new AppError('Invalid refresh token', 401);
      }

      const user = await this.userRepository.findById(payload.userId);
      if (!user) {
        throw new AppError('User not found', 404);
      }

      await this.refreshTokenRepository.deleteByToken(refreshTokenData.refreshToken);

      const newTokenPayload = {
        userId: user.id,
        email: user.email
      };

      const newAccessToken = TokenUtils.generateAccessToken(newTokenPayload);
      const newRefreshToken = TokenUtils.generateRefreshToken(newTokenPayload);

      const refreshTokenExpiry = new Date();
      refreshTokenExpiry.setDate(refreshTokenExpiry.getDate() + 7);

      await this.refreshTokenRepository.create({
        userId: user.id,
        token: newRefreshToken,
        expiresAt: refreshTokenExpiry
      });

      return {
        accessToken: newAccessToken,
        refreshToken: newRefreshToken,
        expiresIn: process.env.JWT_EXPIRES_IN as string
      };
    } catch (error) {
      throw new AppError('Invalid refresh token', 401);
    }
  }

  async logout(refreshToken: string): Promise<void> {
    await this.refreshTokenRepository.deleteByToken(refreshToken);
  }

  async changeMasterPassword(userId: string, changePasswordData: ChangeMasterPasswordDTO): Promise<void> {
    if (changePasswordData.newMasterPassword !== changePasswordData.confirmNewMasterPassword) {
      throw new AppError('New master passwords do not match', 400);
    }

    const passwordValidation = PasswordUtils.validateMasterPasswordStrength(changePasswordData.newMasterPassword);
    if (!passwordValidation.isValid) {
      throw new AppError(passwordValidation.errors.join(', '), 400);
    }

    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isCurrentPasswordValid = await PasswordUtils.comparePassword(
      changePasswordData.currentMasterPassword,
      (user as any).masterPassword
    );

    if (!isCurrentPasswordValid) {
      throw new AppError('Current master password is incorrect', 400);
    }

    const hashedPassword = await PasswordUtils.hashPassword(changePasswordData.newMasterPassword);
    await this.userRepository.updateMasterPassword(userId, hashedPassword);
    await this.refreshTokenRepository.deleteByUserId(userId);
  }

  async getProfile(userId: string): Promise<UserResponseDTO> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    return user;
  }

  async deleteAccount(userId: string, masterPassword: string): Promise<void> {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new AppError('User not found', 404);
    }

    const isPasswordValid = await PasswordUtils.comparePassword(
      masterPassword,
      (user as any).masterPassword
    );

    if (!isPasswordValid) {
      throw new AppError('Master password is incorrect', 400);
    }

    await this.refreshTokenRepository.deleteByUserId(userId);
    await this.userRepository.delete(userId);
  }
}