// backend/src/routes/auth.routes.ts
import { Router } from 'express';
import {
  registerUser,
  loginUser,
  loginAdmin,
  getMe,
  updateMe,
} from '../controllers/auth.controller';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();

// ================= USER AUTH =================

// POST /api/auth/user/register  → สมัครสมาชิกผู้ใช้ทั่วไป
router.post('/user/register', registerUser);

// POST /api/auth/user/login    → ล็อกอินผู้ใช้ทั่วไป
router.post('/user/login', loginUser);

// ================= ADMIN AUTH =================

// POST /api/auth/admin/login   → ล็อกอินแอดมิน (ใช้ ADMIN_USERNAME / ADMIN_PASSWORD จาก .env)
router.post('/admin/login', loginAdmin);

// ================= PROFILE (USER & ADMIN ใช้ร่วมกันได้) =================

// GET /api/auth/me  → ดึงโปรไฟล์ของคนที่ล็อกอินอยู่ (ต้องแนบ token)
router.get('/me', requireAuth, getMe);

// PUT /api/auth/me  → แก้ไขโปรไฟล์ของคนที่ล็อกอินอยู่
router.put('/me', requireAuth, updateMe);

export default router;
