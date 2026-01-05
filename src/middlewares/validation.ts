import { body, query, param, validationResult } from 'express-validator';
import { Request, Response, NextFunction } from 'express';
import { AppError } from '@/utils/AppError';
import { PasswordEntryType } from '@/interfaces/dtos/PasswordEntryDTO';

export const validateRegister = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required')
    .isLength({ max: 50 })
    .withMessage('First name cannot exceed 50 characters'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required')
    .isLength({ max: 50 })
    .withMessage('Last name cannot exceed 50 characters'),
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email')
    .normalizeEmail(),
  body('masterPassword')
    .isLength({ min: 12 })
    .withMessage('Master password must be at least 12 characters long')
    .matches(/(?=.*[a-z])/)
    .withMessage('Master password must contain at least one lowercase letter')
    .matches(/(?=.*[A-Z])/)
    .withMessage('Master password must contain at least one uppercase letter')
    .matches(/(?=.*\d)/)
    .withMessage('Master password must contain at least one number')
    .matches(/(?=.*[@$!%*?&])/)
    .withMessage('Master password must contain at least one special character'),
  body('confirmMasterPassword')
    .custom((value, { req }) => {
      if (value !== req.body.masterPassword) {
        throw new Error('Master passwords do not match');
      }
      return true;
    })
];

export const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please enter a valid email')
    .normalizeEmail(),
  body('masterPassword')
    .notEmpty()
    .withMessage('Master password is required')
];

export const validateChangeMasterPassword = [
  body('currentMasterPassword')
    .notEmpty()
    .withMessage('Current master password is required'),
  body('newMasterPassword')
    .isLength({ min: 12 })
    .withMessage('New master password must be at least 12 characters long')
    .matches(/(?=.*[a-z])/)
    .withMessage('New master password must contain at least one lowercase letter')
    .matches(/(?=.*[A-Z])/)
    .withMessage('New master password must contain at least one uppercase letter')
    .matches(/(?=.*\d)/)
    .withMessage('New master password must contain at least one number')
    .matches(/(?=.*[@$!%*?&])/)
    .withMessage('New master password must contain at least one special character'),
  body('confirmNewMasterPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newMasterPassword) {
        throw new Error('New master passwords do not match');
      }
      return true;
    })
];

export const validateCreatePasswordEntry = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('type')
    .notEmpty()
    .withMessage('Entry type is required')
    .isIn(Object.values(PasswordEntryType))
    .withMessage(`Type must be one of: ${Object.values(PasswordEntryType).join(', ')}`),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  body('websiteUrl')
    .optional()
    .isURL()
    .withMessage('Please enter a valid URL'),
  body('username')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Username cannot exceed 100 characters'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('masterPassword')
    .notEmpty()
    .withMessage('Master password is required for encryption')
];

export const validateUpdatePasswordEntry = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('websiteUrl')
    .optional()
    .isURL()
    .withMessage('Please enter a valid URL'),
  body('username')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Username cannot exceed 100 characters'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('Please enter a valid email'),
  body('notes')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Notes cannot exceed 1000 characters'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('masterPassword')
    .notEmpty()
    .withMessage('Master password is required for encryption')
];

export const validateGetPasswordEntry = [
  body('masterPassword')
    .notEmpty()
    .withMessage('Master password is required to decrypt password')
];

export const validatePasswordEntryId = [
  param('id')
    .isMongoId()
    .withMessage('Invalid password entry ID format')
];

export const validateGeneratePassword = [
  body('length')
    .optional()
    .isInt({ min: 4, max: 128 })
    .withMessage('Password length must be between 4 and 128 characters'),
  body('includeUppercase')
    .optional()
    .isBoolean()
    .withMessage('includeUppercase must be a boolean'),
  body('includeLowercase')
    .optional()
    .isBoolean()
    .withMessage('includeLowercase must be a boolean'),
  body('includeNumbers')
    .optional()
    .isBoolean()
    .withMessage('includeNumbers must be a boolean'),
  body('includeSymbols')
    .optional()
    .isBoolean()
    .withMessage('includeSymbols must be a boolean'),
  body('excludeSimilar')
    .optional()
    .isBoolean()
    .withMessage('excludeSimilar must be a boolean')
];

export const validatePasswordStrength = [
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

export const validateSearchPasswordEntries = [
  query('type')
    .optional()
    .isIn(Object.values(PasswordEntryType))
    .withMessage(`Type must be one of: ${Object.values(PasswordEntryType).join(', ')}`),
  query('isFavorite')
    .optional()
    .isBoolean()
    .withMessage('isFavorite must be a boolean'),
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),
  query('sortBy')
    .optional()
    .isIn(['title', 'createdAt', 'updatedAt', 'lastAccessed'])
    .withMessage('SortBy must be one of: title, createdAt, updatedAt, lastAccessed'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('SortOrder must be either asc or desc')
];

export const validateRefreshToken = [
  body('refreshToken')
    .notEmpty()
    .withMessage('Refresh token is required')
];

export const validateDeleteAccount = [
  body('masterPassword')
    .notEmpty()
    .withMessage('Master password is required for account deletion')
];

export const validateSecurityReport = [
  body('masterPassword')
    .notEmpty()
    .withMessage('Master password is required to generate security report')
];

export const handleValidationErrors = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);
    throw new AppError(errorMessages.join(', '), 400);
  }
  
  next();
};