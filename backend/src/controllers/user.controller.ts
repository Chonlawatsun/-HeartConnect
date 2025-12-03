import { Response } from 'express';
import { AuthRequest } from '../middleware/auth.middleware';
import UserModel from '../models/user.model';
import RegistrationModel, { IRegistration } from '../models/registration.model';
import { IActivity } from '../models/activity.model';

// ดึงโปรไฟล์ของ user ที่ login อยู่
export const getMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบ' });
    }

    const userId = req.user.id; 

    const user = await UserModel.findById(userId).select(
      '_id fullName email phone'
    );

    if (!user) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้ในระบบ' });
    }

    return res.json({
      _id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
    });
  } catch (error) {
    console.error('getMyProfile error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูลโปรไฟล์' });
  }
};

//  อัปเดตโปรไฟล์ของตัวเอง
export const updateMyProfile = async (req: AuthRequest, res: Response) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบ' });
    }

    const userId = req.user.id; 
    
    const { fullName, email, phone } = req.body as {
      fullName?: string;
      email?: string;
      phone?: string;
    };

    if (!fullName || !email || !phone) {
      return res
        .status(400)
        .json({ message: 'กรุณากรอกชื่อ อีเมล และเบอร์โทรให้ครบถ้วน' });
    }

    const user = await UserModel.findByIdAndUpdate(
      userId, 
      { fullName, email, phone },
      { new: true }
    ).select('_id fullName email phone');

    if (!user) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้' });
    }

    return res.json({
      _id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
    });
  } catch (error) {
    console.error('updateMyProfile error:', error);
    return res.status(500).json({ message: 'เกิดข้อผิดพลาดในการบันทึกข้อมูลโปรไฟล์' });
  }
};

//  ดึงกิจกรรมที่ user สมัครไว้ 
export const getMyRegistrations = async (
  req: AuthRequest,
  res: Response,
) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: 'กรุณาเข้าสู่ระบบ' });
    }

    const { id: userId, email } = req.user;

    //  สร้าง array ของเงื่อนไขแบบปลอดภัย ไม่โยน undefined เข้าไป
    const orConditions: Record<string, unknown>[] = [];

    if (userId) {
      orConditions.push({ userId });
    }

    if (email) {
      // ใน if (email) -> email ถูก narrow เหลือ string แล้ว
      orConditions.push({ email });
    }

    if (orConditions.length === 0) {
      
      return res.json([]);
    }

    const regs = (await RegistrationModel.find({
      $or: orConditions,
    })
      .sort({ createdAt: -1 })
      .populate('activityId', 'title date location')
      .exec()) as unknown as (IRegistration & {
      activityId: IActivity | null;
    })[];

    const results = regs
      .map((reg) => {
        const activity = reg.activityId;
        if (!activity) return null;

        return {
          _id: reg._id.toString(),
          activityTitle: activity.title,
          activityDate: activity.date,
          activityLocation: activity.location,
          status: reg.status,
          registeredAt: reg.createdAt,
        };
      })
      .filter(
        (item): item is NonNullable<typeof item> => item !== null,
      );

    return res.json(results);
  } catch (error) {
    console.error('getMyRegistrations error:', error);
    return res.status(500).json({
      message: 'เกิดข้อผิดพลาดในการดึงรายการกิจกรรมที่สมัครไว้',
    });
  }
};