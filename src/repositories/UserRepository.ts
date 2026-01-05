import { IUserRepository } from '@/interfaces/repositories/IUserRepository';
import { RegisterDTO, UserResponseDTO } from '@/interfaces/dtos/UserDTO';
import { User, IUser } from '@/models/User';
import { PasswordUtils } from '@/utils/passwordUtils';

export class UserRepository implements IUserRepository {
  
  async create(userData: RegisterDTO): Promise<UserResponseDTO> {
    const hashedMasterPassword = await PasswordUtils.hashPassword(userData.masterPassword);
    
    const user = await User.create({
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: userData.email,
      masterPassword: hashedMasterPassword
    });
    
    return this.mapToDTO(user);
  }

  async findById(id: string): Promise<UserResponseDTO | null> {
    const user = await User.findById(id);
    return user ? this.mapToDTO(user) : null;
  }

  async findByEmail(email: string): Promise<UserResponseDTO | null> {
    const user = await User.findOne({ email }).select('+masterPassword');
    return user ? this.mapToDTO(user) : null;
  }

  async updateMasterPassword(id: string, hashedMasterPassword: string): Promise<boolean> {
    const result = await User.findByIdAndUpdate(
      id,
      { masterPassword: hashedMasterPassword }
    );
    return !!result;
  }

  async updateLastLogin(id: string): Promise<boolean> {
    const result = await User.findByIdAndUpdate(
      id,
      { lastLoginAt: new Date() }
    );
    return !!result;
  }

  async delete(id: string): Promise<boolean> {
    const result = await User.findByIdAndDelete(id);
    return !!result;
  }

  private mapToDTO(user: IUser): UserResponseDTO {
    return {
      id: user._id.toString(),
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      isEmailVerified: user.isEmailVerified,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    };
  }
}