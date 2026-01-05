export interface RegisterDTO {
  firstName: string;
  lastName: string;
  email: string;
  masterPassword: string;
  confirmMasterPassword: string;
}

export interface LoginDTO {
  email: string;
  masterPassword: string;
}

export interface ChangeMasterPasswordDTO {
  currentMasterPassword: string;
  newMasterPassword: string;
  confirmNewMasterPassword: string;
}

export interface UserResponseDTO {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isEmailVerified: boolean;
  lastLoginAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponseDTO {
  user: UserResponseDTO;
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}

export interface RefreshTokenDTO {
  refreshToken: string;
}

export interface TokenResponseDTO {
  accessToken: string;
  refreshToken: string;
  expiresIn: string;
}