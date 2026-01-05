import { Router } from 'express';
import { PasswordController } from '@/controllers/PasswordController';
import { PasswordService } from '@/services/PasswordService';
import { PasswordRepository } from '@/repositories/PasswordRepository';
import { UserRepository } from '@/repositories/UserRepository';
import { authenticate, extractMasterKey } from '@/middlewares/auth';
import {
  validateCreatePassword,
  validateUpdatePassword,
  validatePasswordId,
  validateSearchPasswords,
  validateCategoryParam,
  validateGeneratePassword,
  validatePasswordStrength,
  validateExportPasswords,
  handleValidationErrors
} from '@/middlewares/validation';

const userRepository = new UserRepository();
const passwordRepository = new PasswordRepository();
const passwordService = new PasswordService(passwordRepository, userRepository);
const passwordController = new PasswordController(passwordService);

const router = Router();

router.post(
  '/',
  authenticate,
  extractMasterKey,
  validateCreatePassword,
  handleValidationErrors,
  passwordController.createPassword
);

router.get(
  '/',
  authenticate,
  extractMasterKey,
  validateSearchPasswords,
  handleValidationErrors,
  passwordController.getAllPasswords
);

router.get(
  '/security-analysis',
  authenticate,
  extractMasterKey,
  passwordController.getSecurityAnalysis
);

router.post(
  '/generate',
  authenticate,
  validateGeneratePassword,
  handleValidationErrors,
  passwordController.generatePassword
);

router.post(
  '/check-strength',
  authenticate,
  validatePasswordStrength,
  handleValidationErrors,
  passwordController.checkPasswordStrength
);

router.post(
  '/export',
  authenticate,
  extractMasterKey,
  validateExportPasswords,
  handleValidationErrors,
  passwordController.exportPasswords
);

router.get(
  '/category/:category',
  authenticate,
  extractMasterKey,
  validateCategoryParam,
  handleValidationErrors,
  passwordController.getPasswordsByCategory
);

router.get(
  '/:id',
  authenticate,
  extractMasterKey,
  validatePasswordId,
  handleValidationErrors,
  passwordController.getPasswordById
);

router.put(
  '/:id',
  authenticate,
  extractMasterKey,
  validatePasswordId,
  validateUpdatePassword,
  handleValidationErrors,
  passwordController.updatePassword
);

router.delete(
  '/:id',
  authenticate,
  validatePasswordId,
  handleValidationErrors,
  passwordController.deletePassword
);

export { router as passwordRoutes };