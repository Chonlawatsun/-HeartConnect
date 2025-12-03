// backend/src/controllers/registration.controller.ts
import type { Request, Response } from 'express';
import mongoose from 'mongoose';
import RegistrationModel from '../models/registration.model';
import { Activity } from '../models/activity.model';
import UserModel from '../models/user.model';
import type { AuthRequest } from '../middleware/auth.middleware';

/**
 * POST /api/registrations
 * สมัครเข้าร่วมกิจกรรม (ต้องล็อกอิน)
 * ใช้ข้อมูล fullName / email / phone จาก User ที่ล็อกอินอยู่
 */
export const createRegistration = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res
        .status(401)
        .json({ message: 'กรุณาเข้าสู่ระบบก่อนสมัครกิจกรรม' });
    }

    const { activityId, note } = req.body as {
      activityId?: string;
      note?: string;
    };

    if (!activityId) {
      return res
        .status(400)
        .json({ message: 'กรุณาระบุ activityId ของกิจกรรม' });
    }

    if (!mongoose.Types.ObjectId.isValid(activityId)) {
      return res.status(400).json({ message: 'activityId ไม่ถูกต้อง' });
    }

    const activityObjectId = new mongoose.Types.ObjectId(activityId);

    // หา activity
    const activity = await Activity.findById(activityObjectId);
    if (!activity) {
      return res.status(404).json({ message: 'ไม่พบกิจกรรมนี้' });
    }

    if (activity.status !== 'OPEN') {
      return res
        .status(400)
        .json({ message: 'กิจกรรมนี้ไม่เปิดรับสมัครแล้ว' });
    }

    if (activity.currentParticipants >= activity.maxParticipants) {
      return res.status(400).json({ message: 'กิจกรรมนี้เต็มแล้ว' });
    }

    //  ใช้ข้อมูลจาก user ที่ล็อกอิน
    const userId = req.user.id;
    const user = await UserModel.findById(userId).select(
      'fullName email phone',
    );

    if (!user) {
      return res
        .status(404)
        .json({ message: 'ไม่พบข้อมูลผู้ใช้สำหรับการสมัคร' });
    }

    // สร้าง registration โดยใช้ข้อมูลของ user
    const registration = await RegistrationModel.create({
      // ถ้า schema มี userId ก็ใส่ได้ด้วย
      // userId: new mongoose.Types.ObjectId(userId),
      activityId: activityObjectId,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      note: note ?? '',
      status: 'CONFIRMED',
    } as any);

    // อัปเดตจำนวนผู้เข้าร่วมใน Activity
    activity.currentParticipants += 1;
    if (activity.currentParticipants >= activity.maxParticipants) {
      activity.status = 'FULL';
    }
    await activity.save();

    return res.status(201).json(registration);
  } catch (error) {
    console.error('createRegistration error:', error);
    return res
      .status(500)
      .json({ message: 'เกิดข้อผิดพลาดในการสมัครเข้าร่วมกิจกรรม' });
  }
};

/**
 * PATCH /api/registrations/:registrationId/cancel
 * ยกเลิกการสมัครของตัวเอง
 */
export const cancelMyRegistration = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบก่อน' });
    }

    const { registrationId } = req.params as { registrationId: string };

    if (!registrationId || !mongoose.Types.ObjectId.isValid(registrationId)) {
      return res.status(400).json({ message: 'registrationId ไม่ถูกต้อง' });
    }

    // หา registration
    const reg = await RegistrationModel.findById(registrationId);
    if (!reg) {
      return res.status(404).json({ message: 'ไม่พบการสมัครนี้' });
    }

    // เช็คว่าเป็นของ user คนนี้จริงไหม
    const tokenEmail = req.user.email;
    const regAny = reg as any;

    const isOwnerByEmail =
      tokenEmail && reg.email && reg.email.toLowerCase() === tokenEmail.toLowerCase();
    const isOwnerByUserId =
      regAny.userId && regAny.userId.toString() === req.user.id;

    if (!isOwnerByEmail && !isOwnerByUserId) {
      return res
        .status(403)
        .json({ message: 'คุณไม่มีสิทธิ์ยกเลิกการสมัครนี้' });
    }

    if (reg.status === 'CANCELLED') {
      return res
        .status(400)
        .json({ message: 'การสมัครนี้ถูกยกเลิกไปแล้วก่อนหน้า' });
    }

    // เปลี่ยนสถานะเป็น CANCELLED
    reg.status = 'CANCELLED';
    await reg.save();

    // อัปเดตจำนวนผู้เข้าร่วมใน Activity
    const activity = await Activity.findById(reg.activityId);
    if (activity) {
      if (activity.currentParticipants > 0) {
        activity.currentParticipants -= 1;
      }

      // ถ้าเคย FULL แล้วจำนวนลดลง → เปิดรับใหม่ (ตามที่ต้องการ)
      if (
        activity.status === 'FULL' &&
        activity.currentParticipants < activity.maxParticipants
      ) {
        activity.status = 'OPEN';
      }

      await activity.save();
    }

    return res.json({
      message: 'ยกเลิกการสมัครกิจกรรมเรียบร้อยแล้ว',
      registration: reg,
    });
  } catch (error) {
    console.error('cancelMyRegistration error:', error);
    return res
      .status(500)
      .json({ message: 'เกิดข้อผิดพลาดในการยกเลิกการสมัคร' });
  }
};

/**
 * GET /api/registrations/activity/:activityId
 * ดึงรายการสมัครของกิจกรรมหนึ่ง ๆ (ใช้ในหน้า admin / รายละเอียดกิจกรรม)
 */
export const getRegistrationsByActivity = async (
  req: Request,
  res: Response,
) => {
  try {
    const { activityId } = req.params as { activityId: string };

    if (!activityId) {
      return res.status(400).json({ message: 'ต้องระบุ activityId' });
    }

    if (!mongoose.Types.ObjectId.isValid(activityId)) {
      return res.status(400).json({ message: 'activityId ไม่ถูกต้อง' });
    }

    const activityObjectId = new mongoose.Types.ObjectId(activityId);

    const registrations = await RegistrationModel.find({
      activityId: activityObjectId,
    })
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    return res.json(registrations);
  } catch (error) {
    console.error('getRegistrationsByActivity error:', error);
    return res
      .status(500)
      .json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลการสมัคร' });
  }
};
