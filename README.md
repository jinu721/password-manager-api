# Password Manager API with Encrypted Fields

A comprehensive password manager API with military-grade encryption, secure password storage, and advanced security features.

## Features

- **Military-Grade Encryption** - AES-256 encryption for all sensitive data
- **Master Password Protection** - Single master password to access all entries
- **Password Generation** - Secure password generator with customizable options
- **Password Strength Analysis** - Real-time password strength checking
- **Multiple Entry Types** - Login, Credit Card, Secure Note, Identity, WiFi, Server
- **Security Dashboard** - Comprehensive security reports and analytics
- **Duplicate Detection** - Find and manage duplicate passwords
- **Weak Password Detection** - Identify and strengthen weak passwords
- **Favorites System** - Mark frequently used entries as favorites
- **Tag Organization** - Organize entries with custom tags
- **Search & Filter** - Advanced search and filtering capabilities
- **JWT Authentication** - Secure token-based authentication
- **Clean Architecture** - Dependency injection, SOLID principles
- **TypeScript** - Strict typing throughout

## Tech Stack

- Node.js
- Express.js
- TypeScript
- MongoDB with Mongoose
- JWT (jsonwebtoken)
- bcryptjs for password hashing
- crypto-js for AES encryption

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MongoDB (local or cloud)

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

3. Copy environment variables:
   ```bash
   cp .env.example .env
   ```

4. Update `.env` with your configuration (IMPORTANT: Change encryption keys!)

5. Start development server:
   ```bash
   npm run dev
   ```

## API Endpoints

### Base URL: `http://localhost:3003/api/v1`

### Health Check
- **GET** `/health` - Check API status

### Authentication

#### User Management
- **POST** `/auth/register` - Register new user
- **POST** `/auth/login` - User login
- **POST** `/auth/refresh-token` - Refresh access token
- **POST** `/auth/logout` - Logout
- **GET** `/auth/profile` - Get user profile
- **POST** `/auth/change-master-password` - Change master password
- **DELETE** `/auth/account` - Delete user account

### Password Entries

#### CRUD Operations
- **POST** `/passwords` - Create password entry
- **GET** `/passwords` - Get all entries (with filtering & pagination)
- **GET** `/passwords/:id` - Get entry by ID (without password)
- **POST** `/passwords/:id/password` - Get entry with decrypted password
- **PUT** `/passwords/:id` - Update password entry
- **DELETE** `/passwords/:id` - Delete password entry

#### Organization & Management
- **PATCH** `/passwords/:id/favorite` - Toggle favorite status
- **GET** `/passwords/type/:type` - Get entries by type
- **GET** `/passwords/tags?tags=tag1,tag2` - Get entries by tags

#### Security Features
- **POST** `/passwords/generate-password` - Generate secure password
- **POST** `/passwords/check-strength` - Check password strength
- **POST** `/passwords/security-report` - Get comprehensive security report

## Request/Response Examples

### Register User
```http
POST /api/v1/auth/register
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "masterPassword": "SuperSecure123!@#",
  "confirmMasterPassword": "SuperSecure123!@#"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "id": "64f8a1b2c3d4e5f6a7b8c9d0",
      "firstName": "John",
      "lastName": "Doe",
      "email": "john.doe@example.com",
      "isEmailVerified": false,
      "createdAt": "2024-01-05T10:30:00.000Z",
      "updatedAt": "2024-01-05T10:30:00.000Z"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "15m"
  }
}
```

### Create Password Entry
```http
POST /api/v1/passwords
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "title": "Gmail Account",
  "type": "login",
  "websiteUrl": "https://gmail.com",
  "username": "john.doe@gmail.com",
  "password": "MySecurePassword123!",
  "email": "john.doe@gmail.com",
  "notes": "Personal email account",
  "tags": ["email", "personal", "google"],
  "customFields": {
    "Recovery Email": "backup@example.com",
    "Phone": "+1234567890"
  },
  "masterPassword": "SuperSecure123!@#"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Password entry created successfully",
  "data": {
    "id": "64f8a1b2c3d4e5f6a7b8c9d1",
    "title": "Gmail Account",
    "type": "login",
    "websiteUrl": "https://gmail.com",
    "username": "john.doe@gmail.com",
    "email": "john.doe@gmail.com",
    "notes": "[ENCRYPTED]",
    "tags": ["email", "personal", "google"],
    "customFields": {
      "Recovery Email": "[ENCRYPTED]",
      "Phone": "[ENCRYPTED]"
    },
    "passwordStrength": {
      "score": 5,
      "level": "good"
    },
    "isFavorite": false,
    "createdAt": "2024-01-05T11:00:00.000Z",
    "updatedAt": "2024-01-05T11:00:00.000Z"
  }
}
```

### Get Password Entry with Decrypted Password
```http
POST /api/v1/passwords/64f8a1b2c3d4e5f6a7b8c9d1/password
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "masterPassword": "SuperSecure123!@#"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "64f8a1b2c3d4e5f6a7b8c9d1",
    "title": "Gmail Account",
    "type": "login",
    "websiteUrl": "https://gmail.com",
    "username": "john.doe@gmail.com",
    "password": "MySecurePassword123!",
    "email": "john.doe@gmail.com",
    "notes": "Personal email account",
    "tags": ["email", "personal", "google"],
    "customFields": {
      "Recovery Email": "backup@example.com",
      "Phone": "+1234567890"
    },
    "passwordStrength": {
      "score": 5,
      "level": "good"
    },
    "isFavorite": false,
    "lastAccessed": "2024-01-05T12:00:00.000Z",
    "createdAt": "2024-01-05T11:00:00.000Z",
    "updatedAt": "2024-01-05T11:00:00.000Z"
  }
}
```

### Generate Secure Password
```http
POST /api/v1/passwords/generate-password
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "length": 20,
  "includeUppercase": true,
  "includeLowercase": true,
  "includeNumbers": true,
  "includeSymbols": true,
  "excludeSimilar": true
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "password": "K7#mP9$nQ2@vR8!wX5"
  }
}
```

### Check Password Strength
```http
POST /api/v1/passwords/check-strength
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "password": "MyPassword123!"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "score": 5,
    "level": "good",
    "feedback": ["Consider using 16+ characters"],
    "estimatedCrackTime": "3 years"
  }
}
```

### Get Security Report
```http
POST /api/v1/passwords/security-report
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
Content-Type: application/json

{
  "masterPassword": "SuperSecure123!@#"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalEntries": 25,
    "weakPasswords": 3,
    "duplicatePasswords": 2,
    "oldPasswords": 5,
    "totalByType": {
      "login": 15,
      "credit_card": 3,
      "secure_note": 4,
      "identity": 2,
      "wifi": 1,
      "server": 0
    },
    "duplicatePasswordsList": [...],
    "weakPasswordsList": [...]
  }
}
```

### Get All Entries with Filtering
```http
GET /api/v1/passwords?type=login&tags=work,important&isFavorite=true&page=1&limit=10&sortBy=lastAccessed&sortOrder=desc
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

## Data Models

### Password Entry Types
- `login` - Website/app login credentials
- `credit_card` - Credit card information
- `secure_note` - Encrypted notes
- `identity` - Personal identity information
- `wifi` - WiFi network credentials
- `server` - Server access credentials

### Password Strength Levels
- `very_weak` - Score 0-1
- `weak` - Score 2
- `fair` - Score 3-4
- `good` - Score 5-6
- `strong` - Score 7+

### Entry Fields
- `title` (required) - Entry title
- `type` (required) - Entry type
- `websiteUrl` (optional) - Website URL
- `username` (optional) - Username/login
- `password` (required) - Encrypted password
- `email` (optional) - Email address
- `notes` (optional) - Encrypted notes
- `tags` (optional) - Organization tags
- `customFields` (optional) - Encrypted custom fields
- `passwordStrength` - Calculated strength metrics
- `isFavorite` - Favorite status
- `lastAccessed` - Last access timestamp

## Security Features

### Encryption
- **AES-256 Encryption** for all sensitive data
- **Master Password Derivation** for encryption keys
- **Unique IVs** for each encrypted field
- **Zero-Knowledge Architecture** - Server never sees plaintext passwords

### Master Password Requirements
- Minimum 12 characters
- At least one lowercase letter
- At least one uppercase letter
- At least one number
- At least one special character (@$!%*?&)

### Password Generation
- Customizable length (4-128 characters)
- Character set options (uppercase, lowercase, numbers, symbols)
- Similar character exclusion option
- Cryptographically secure random generation

### Security Analysis
- **Password Strength Scoring** (0-7 scale)
- **Crack Time Estimation** based on entropy
- **Duplicate Password Detection** across all entries
- **Weak Password Identification** with recommendations
- **Old Password Tracking** (90+ days without update)

## Environment Variables

```env
NODE_ENV=development
PORT=3003
MONGODB_URI=mongodb://localhost:27017/password-manager-api
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your-super-secret-refresh-token-key-change-this-in-production
REFRESH_TOKEN_EXPIRES_IN=7d
BCRYPT_SALT_ROUNDS=12
ENCRYPTION_KEY=your-32-character-encryption-key-change-this-in-production-now
ENCRYPTION_IV_LENGTH=16
PASSWORD_GENERATOR_LENGTH=16
```

**CRITICAL SECURITY NOTE:** Always change the `ENCRYPTION_KEY` in production! Use a cryptographically secure 32-character key.

## Architecture

The project follows Clean Architecture principles:

```
src/
├── config/          # Database and app configuration
├── controllers/     # HTTP request handlers
├── interfaces/      # TypeScript interfaces and contracts
│   ├── dtos/       # Data Transfer Objects
│   ├── repositories/# Repository interfaces
│   └── services/   # Service interfaces
├── middlewares/     # Express middlewares (auth, validation, error)
├── models/         # Mongoose models with encryption
├── repositories/   # Data access layer with encryption
├── routes/         # Express routes
├── services/       # Business logic layer
└── utils/          # Utility functions (encryption, passwords, tokens)
```

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint issues

## Security Highlights

### Zero-Knowledge Architecture
- Master password never stored on server
- All sensitive data encrypted client-side equivalent
- Server cannot decrypt user data without master password

### Advanced Encryption
- AES-256-CBC encryption for all sensitive fields
- Unique initialization vectors for each encrypted field
- Master password-derived encryption keys

### Password Security
- Secure password generation with entropy analysis
- Real-time password strength assessment
- Duplicate and weak password detection
- Password aging tracking

### Access Control
- JWT-based authentication with refresh tokens
- Master password verification for sensitive operations
- Automatic session management

### Data Protection
- Encrypted storage of passwords, notes, and custom fields
- Secure field-level encryption
- Protection against data breaches