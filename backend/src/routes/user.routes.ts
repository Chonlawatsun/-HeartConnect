// backend/src/routes/user.routes.ts
import { Router } from 'express';
import { requireAuth } from '../middleware/auth.middleware';
import { getMe, updateMe } from '../controllers/auth.controller';

const router = Router();

// GET /api/users/me  → ดึงโปรไฟล์ของ user/admin ที่ล็อกอินอยู่
router.get('/me', requireAuth, getMe);

// PUT /api/users/me → แก้ไขโปรไฟล์ของ user/admin ที่ล็อกอินอยู่
router.put('/me', requireAuth, updateMe);

export default router;
