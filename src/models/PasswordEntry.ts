import mongoose, { Document, Schema } from 'mongoose';
import { PasswordEntryType, PasswordStrengthLevel } from '@/interfaces/dtos/PasswordEntryDTO';

export interface IPasswordEntry extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  type: PasswordEntryType;
  websiteUrl?: string;
  username?: string;
  encryptedPassword: string;
  passwordIv: string;
  email?: string;
  encryptedNotes?: string;
  notesIv?: string;
  tags: string[];
  customFields?: Record<string, {
    encryptedValue: string;
    iv: string;
  }>;
  passwordStrength: {
    score: number;
    level: PasswordStrengthLevel;
  };
  isFavorite: boolean;
  lastAccessed?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const passwordEntrySchema = new Schema<IPasswordEntry>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  type: {
    type: String,
    enum: Object.values(PasswordEntryType),
    required: [true, 'Entry type is required']
  },
  websiteUrl: {
    type: String,
    trim: true,
    validate: {
      validator: function(url: string) {
        if (!url) return true;
        return /^https?:\/\/.+/.test(url);
      },
      message: 'Please enter a valid URL'
    }
  },
  username: {
    type: String,
    trim: true,
    maxlength: [100, 'Username cannot exceed 100 characters']
  },
  encryptedPassword: {
    type: String,
    required: [true, 'Password is required']
  },
  passwordIv: {
    type: String,
    required: [true, 'Password IV is required']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
  },
  encryptedNotes: {
    type: String
  },
  notesIv: {
    type: String
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  customFields: {
    type: Map,
    of: {
      encryptedValue: String,
      iv: String
    }
  },
  passwordStrength: {
    score: {
      type: Number,
      min: 0,
      max: 7,
      default: 0
    },
    level: {
      type: String,
      enum: Object.values(PasswordStrengthLevel),
      default: PasswordStrengthLevel.VERY_WEAK
    }
  },
  isFavorite: {
    type: Boolean,
    default: false
  },
  lastAccessed: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

passwordEntrySchema.index({ userId: 1 });
passwordEntrySchema.index({ type: 1 });
passwordEntrySchema.index({ tags: 1 });
passwordEntrySchema.index({ isFavorite: 1 });
passwordEntrySchema.index({ title: 'text' });
passwordEntrySchema.index({ createdAt: -1 });
passwordEntrySchema.index({ lastAccessed: -1 });

export const PasswordEntry = mongoose.model<IPasswordEntry>('PasswordEntry', passwordEntrySchema);