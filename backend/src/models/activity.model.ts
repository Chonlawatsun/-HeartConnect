// src/models/activity.model.ts
import { Schema, model, Document } from 'mongoose';

export type ActivityStatus = 'OPEN' | 'FULL' | 'CLOSED' | 'FINISHED';
export type ActivityCategory =
  | 'ENVIRONMENT'
  | 'EDUCATION'
  | 'COMMUNITY'
  | 'HEALTH'
  | 'OTHER';

export interface IActivity extends Document {
  title: string;
  description: string;
  category: ActivityCategory;
  location: string;
  date: Date;
  startTime?: string;
  endTime?: string;
  maxParticipants: number;
  currentParticipants: number;
  status: ActivityStatus;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  imageUrl?: string | null;
}

const activitySchema = new Schema<IActivity>(
  {
    title: { type: String, required: true },
    description: { type: String, required: true },
    category: {
      type: String,
      enum: ['ENVIRONMENT', 'EDUCATION', 'COMMUNITY', 'HEALTH', 'OTHER'],
      required: true,
    },
    location: { type: String, required: true },
    date: { type: Date, required: true },
    startTime: { type: String },
    endTime: { type: String },
    maxParticipants: { type: Number, required: true },
    currentParticipants: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ['OPEN', 'FULL', 'CLOSED', 'FINISHED'],
      default: 'OPEN',
    },
    createdBy: { type: String, required: true },
    imageUrl: { type: String, default: null },
  },
  { timestamps: true },
);

//  สร้าง model แล้ว export ทั้ง default และชื่อ Activity
const Activity = model<IActivity>('Activity', activitySchema);

export default Activity;
export { Activity };
