// backend/src/routes/activity.routes.ts
import { Router } from 'express';
import multer from 'multer';
import {
  getActivities,
  getActivityById,
  createActivity,
  updateActivity,
  deleteActivity,
} from '../controllers/activity.controller';
import { requireAuth, requireAdmin } from '../middleware/auth.middleware';

const router = Router();
const upload = multer({ dest: 'uploads/' });

// ✅ ดึงกิจกรรมทั้งหมด (ให้ผู้ใช้ทั่วไปเห็นได้)
router.get('/', getActivities);

// ถ้ามีดึงทีละอัน
router.get('/:id', getActivityById);

// ✅ สร้างกิจกรรม – ต้องเป็น admin
router.post('/', requireAuth, requireAdmin, createActivity);

// ✅ แก้ไขกิจกรรม – ต้องเป็น admin
// ✅ update (รองรับทั้งมี/ไม่มีรูป)
router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  upload.single('image'),
  updateActivity,
);

// ✅ ลบกิจกรรม – ต้องเป็น admin
router.delete('/:id', requireAuth, requireAdmin, deleteActivity);

export default router;
