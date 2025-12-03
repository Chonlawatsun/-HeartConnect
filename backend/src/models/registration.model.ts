import { Schema, model, Document, Types } from 'mongoose';

export type RegistrationStatus = 'CONFIRMED' | 'CANCELLED';

export interface IRegistration extends Document {
  userId?: Types.ObjectId; 
  activityId: Types.ObjectId;
  fullName: string;
  email: string;
  phone: string;
  note?: string;
  status: RegistrationStatus;
  createdAt: Date;
  updatedAt: Date;
}

const registrationSchema = new Schema<IRegistration>(
  {
    userId: { //  เพิ่ม Field นี้สำหรับเชื่อมโยง User
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: false, 
    },
    activityId: {
      type: Schema.Types.ObjectId,
      ref: 'Activity',
      required: true,
    },
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    note: { type: String },
    status: {
      type: String,
      enum: ['CONFIRMED', 'CANCELLED'],
      default: 'CONFIRMED',
    },
  },
  { timestamps: true },
);

const RegistrationModel = model<IRegistration>(
  'Registration',
  registrationSchema,
);

export default RegistrationModel;
export { RegistrationModel };
export const Registration = RegistrationModel;