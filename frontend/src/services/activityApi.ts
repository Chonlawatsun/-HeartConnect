// src/services/activityApi.ts
import api from './apiClient';
import type { Activity } from '../types/activity';

// payload สำหรับสร้าง/แก้ไขกิจกรรม 
export interface ActivityPayload {
  title: string;
  description: string;
  category: Activity['category'];
  location: string;
  date: string; // ใช้ ISO string จาก frontend
  startTime?: string;
  endTime?: string;
  maxParticipants: number;
  currentParticipants?: number;
  status: Activity['status'];
  createdBy?: string;
}

//  สร้างกิจกรรม (รองรับ optional imageFile)
export const createActivity = async (
  payload: ActivityPayload,
  imageFile?: File,
): Promise<Activity> => {
  // ถ้ามีไฟล์รูป ให้ใช้ FormData
  if (imageFile) {
    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    formData.append('image', imageFile);

    const res = await api.post<Activity>('/activities', formData);
    return res.data;
  }

  // ถ้าไม่มีรูป ส่งแบบ JSON ปกติ
  const res = await api.post<Activity>('/activities', payload);
  return res.data;
};

// ✅ แก้ไขกิจกรรม 
export const updateActivity = async (
  id: string,
  payload: Partial<ActivityPayload>,
  imageFile?: File,
): Promise<Activity> => {
  if (imageFile) {
    const formData = new FormData();

    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });

    formData.append('image', imageFile);

    const res = await api.put<Activity>(`/activities/${id}`, formData);
    return res.data;
  }

  const res = await api.put<Activity>(`/activities/${id}`, payload);
  return res.data;
};

//  ดึงทั้งหมด
export const getActivities = async (): Promise<Activity[]> => {
  const res = await api.get<Activity[]>('/activities');
  return res.data;
};

//  ลบ
export const deleteActivity = async (id: string): Promise<void> => {
  await api.delete(`/activities/${id}`);
};

