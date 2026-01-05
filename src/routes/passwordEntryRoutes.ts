import { Router } from 'express';
import { PasswordEntryController } from '@/controllers/PasswordEntryController';
import { PasswordEntryService } from '@/services/PasswordEntryService';
import { PasswordEntryRepository } from '@/repositories/PasswordEntryRepository';
import { UserRepository } from '@/repositories/UserRepository';
import { authenticate } from '@/middlewares/auth';
import {
  validateCreatePasswordEntry,
  validateUpdatePasswordEntry,
  validateGetPasswordEntry,
  validatePasswordEntryId,
  validateGeneratePassword,
  validatePasswordStrength,
  validateSearchPasswordEntries,
  validateSecurityReport,
  handleValidationErrors
} from '@/middlewares/validation';

const userRepository = new UserRepository();
const passwordEntryRepository = new PasswordEntryRepository();
const passwordEntryService = new PasswordEntryService(passwordEntryRepository, userRepository);
const passwordEntryController = new PasswordEntryController(passwordEntryService);

const router = Router();

router.use(authenticate);

router.post(
  '/',
  validateCreatePasswordEntry,
  handleValidationErrors,
  passwordEntryController.createEntry
);

router.get(
  '/',
  validateSearchPasswordEntries,
  handleValidationErrors,
  passwordEntryController.getAllEntries
);

router.post(
  '/generate-password',
  validateGeneratePassword,
  handleValidationErrors,
  passwordEntryController.generatePassword
);

router.post(
  '/check-strength',
  validatePasswordStrength,
  handleValidationErrors,
  passwordEntryController.checkPasswordStrength
);

router.post(
  '/security-report',
  validateSecurityReport,
  handleValidationErrors,
  passwordEntryController.getSecurityReport
);

router.get(
  '/type/:type',
  handleValidationErrors,
  passwordEntryController.getEntriesByType
);

router.get(
  '/tags',
  handleValidationErrors,
  passwordEntryController.getEntriesByTags
);

router.get(
  '/:id',
  validatePasswordEntryId,
  handleValidationErrors,
  passwordEntryController.getEntryById
);

router.post(
  '/:id/password',
  validatePasswordEntryId,
  validateGetPasswordEntry,
  handleValidationErrors,
  passwordEntryController.getEntryWithPassword
);

router.put(
  '/:id',
  validatePasswordEntryId,
  validateUpdatePasswordEntry,
  handleValidationErrors,
  passwordEntryController.updateEntry
);

router.delete(
  '/:id',
  validatePasswordEntryId,
  handleValidationErrors,
  passwordEntryController.deleteEntry
);

router.patch(
  '/:id/favorite',
  validatePasswordEntryId,
  handleValidationErrors,
  passwordEntryController.toggleFavorite
);

export { router as passwordEntryRoutes };