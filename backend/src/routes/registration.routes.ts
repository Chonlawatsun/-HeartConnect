// backend/src/routes/registration.routes.ts
import { Router } from 'express';
import {
  createRegistration,
  getRegistrationsByActivity,
} from '../controllers/registration.controller';

const router = Router();

// สมัครเข้าร่วมกิจกรรม
router.post('/', createRegistration);

// ดึงรายชื่อผู้สมัครตามกิจกรรม
router.get('/activity/:activityId', getRegistrationsByActivity);

export default router;
