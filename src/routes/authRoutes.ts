import { Router } from 'express';
import { AuthController } from '@/controllers/AuthController';
import { AuthService } from '@/services/AuthService';
import { UserRepository } from '@/repositories/UserRepository';
import { RefreshTokenRepository } from '@/repositories/RefreshTokenRepository';
import { authenticate } from '@/middlewares/auth';
import {
  validateRegister,
  validateLogin,
  validateChangeMasterPassword,
  validateRefreshToken,
  validateDeleteAccount,
  handleValidationErrors
} from '@/middlewares/validation';

const userRepository = new UserRepository();
const refreshTokenRepository = new RefreshTokenRepository();
const authService = new AuthService(userRepository, refreshTokenRepository);
const authController = new AuthController(authService);

const router = Router();

router.post(
  '/register',
  validateRegister,
  handleValidationErrors,
  authController.register
);

router.post(
  '/login',
  validateLogin,
  handleValidationErrors,
  authController.login
);

router.post(
  '/refresh-token',
  validateRefreshToken,
  handleValidationErrors,
  authController.refreshToken
);

router.post(
  '/logout',
  authController.logout
);

router.post(
  '/change-master-password',
  authenticate,
  validateChangeMasterPassword,
  handleValidationErrors,
  authController.changeMasterPassword
);

router.get(
  '/profile',
  authenticate,
  authController.getProfile
);

router.delete(
  '/account',
  authenticate,
  validateDeleteAccount,
  handleValidationErrors,
  authController.deleteAccount
);

export { router as authRoutes };