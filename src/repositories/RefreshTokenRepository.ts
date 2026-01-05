export interface RefreshTokenData {
  userId: string;
  token: string;
  expiresAt: Date;
}

export interface IRefreshTokenRepository {
  create(tokenData: RefreshTokenData): Promise<void>;
  findByToken(token: string): Promise<RefreshTokenData | null>;
  deleteByToken(token: string): Promise<boolean>;
  deleteByUserId(userId: string): Promise<boolean>;
}

import { RefreshToken } from '@/models/RefreshToken';

export class RefreshTokenRepository implements IRefreshTokenRepository {
  
  async create(tokenData: RefreshTokenData): Promise<void> {
    await RefreshToken.create(tokenData);
  }

  async findByToken(token: string): Promise<RefreshTokenData | null> {
    const refreshToken = await RefreshToken.findOne({ token }).populate('userId');
    
    if (!refreshToken) {
      return null;
    }

    return {
      userId: refreshToken.userId.toString(),
      token: refreshToken.token,
      expiresAt: refreshToken.expiresAt
    };
  }

  async deleteByToken(token: string): Promise<boolean> {
    const result = await RefreshToken.findOneAndDelete({ token });
    return !!result;
  }

  async deleteByUserId(userId: string): Promise<boolean> {
    const result = await RefreshToken.deleteMany({ userId });
    return result.deletedCount > 0;
  }
}