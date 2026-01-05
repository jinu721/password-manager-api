import {
  RegisterDTO,
  LoginDTO,
  ChangeMasterPasswordDTO,
  AuthResponseDTO,
  RefreshTokenDTO,
  TokenResponseDTO,
  UserResponseDTO
} from '@/interfaces/dtos/UserDTO';

export interface IAuthService {
  register(registerData: RegisterDTO): Promise<AuthResponseDTO>;
  login(loginData: LoginDTO): Promise<AuthResponseDTO>;
  refreshToken(refreshTokenData: RefreshTokenDTO): Promise<TokenResponseDTO>;
  logout(refreshToken: string): Promise<void>;
  changeMasterPassword(userId: string, changePasswordData: ChangeMasterPasswordDTO): Promise<void>;
  getProfile(userId: string): Promise<UserResponseDTO>;
  deleteAccount(userId: string, masterPassword: string): Promise<void>;
}