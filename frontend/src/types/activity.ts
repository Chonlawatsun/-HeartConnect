// src/types/activity.ts

export type ActivityStatus = 'OPEN' | 'FULL' | 'CLOSED' | 'FINISHED'; // หรือให้ตรง backend ถ้าใช้ CANCELLED
export type ActivityCategory =
  | 'ENVIRONMENT'
  | 'EDUCATION'
  | 'COMMUNITY'
  | 'HEALTH'
  | 'OTHER';

export interface Activity {
  _id: string;
  title: string;
  description: string;
  category: ActivityCategory;
  location: string;
  date: string; // มักจะเป็น string ISO จาก backend
  startTime?: string;
  endTime?: string;
  maxParticipants: number;
  currentParticipants: number;
  status: ActivityStatus;
  createdBy: string;
  createdAt: string;
  updatedAt: string;

  // ✅ เพิ่มอันนี้เข้าไป
  imageUrl?: string | null;
}
