import mongoose, { Document, Schema } from 'mongoose';
import { PasswordCategory } from '@/interfaces/dtos/PasswordDTO';

export interface IPassword extends Document {
  userId: mongoose.Types.ObjectId;
  title: string;
  website?: string;
  username?: string;
  email?: string;
  encryptedPassword: string;
  category: PasswordCategory;
  encryptedNotes?: string;
  tags: string[];
  lastAccessed?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const passwordSchema = new Schema<IPassword>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  website: {
    type: String,
    trim: true,
    maxlength: [200, 'Website URL cannot exceed 200 characters']
  },
  username: {
    type: String,
    trim: true,
    maxlength: [100, 'Username cannot exceed 100 characters']
  },
  email: {
    type: String,
    trim: true,
    lowercase: true,
    maxlength: [100, 'Email cannot exceed 100 characters']
  },
  encryptedPassword: {
    type: String,
    required: [true, 'Password is required']
  },
  category: {
    type: String,
    enum: Object.values(PasswordCategory),
    required: [true, 'Category is required']
  },
  encryptedNotes: {
    type: String
  },
  tags: [{
    type: String,
    trim: true,
    lowercase: true
  }],
  lastAccessed: {
    type: Date
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

passwordSchema.index({ userId: 1 });
passwordSchema.index({ category: 1 });
passwordSchema.index({ tags: 1 });
passwordSchema.index({ title: 'text', website: 'text' });
passwordSchema.index({ createdAt: -1 });
passwordSchema.index({ lastAccessed: -1 });

export const Password = mongoose.model<IPassword>('Password', passwordSchema);