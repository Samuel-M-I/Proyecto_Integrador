import { model, Schema, type HydratedDocument } from 'mongoose';
import { USER_ROLES, type UserRole } from './../../types/roles';

export interface User {
  name: string;
  email: string;
  password: string;
  roles: UserRole[];
  phone?: string;
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type UserDocument = HydratedDocument<User>;

const userSchema = new Schema<User>(
  {
    name: {type: String,required: true,trim: true},
    email: {type: String,required: true,lowercase: true,trim: true},
    password: {type: String,required: true,select: false},
    roles: {
      type: [String],
      enum: USER_ROLES,
      validate:{
        validator: (roles: UserRole[])=> roles.length > 0,
        message: 'El usuario debe tener al menos un rol'
      }},
    phone: {type: String,trim: true},
    active: {type: Boolean,required: true,default: true}},
  {
    timestamps: true
  },
);


userSchema.index({ email: 1 }, { unique: true });

userSchema.index({ active: 1, roles: 1 });

export const UserModel = model<User>('User', userSchema);