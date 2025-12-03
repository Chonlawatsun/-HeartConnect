// backend/src/controllers/auth.controller.ts
import type { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import UserModel from '../models/user.model';
// ด้านบนสุดของ auth.controller.ts
import type { AuthRequest } from '../middleware/auth.middleware';



const JWT_SECRET = (process.env.JWT_SECRET ?? 'dev-secret').trim();

// =================== REGISTER USER ===================
export const registerUser = async (req: Request, res: Response) => {
  try {
    const { fullName, email, phone, password } = req.body as {
      fullName?: string;
      email?: string;
      phone?: string;
      password?: string;
    };

    if (!fullName || !email || !phone || !password) {
      return res
        .status(400)
        .json({ message: 'กรุณากรอกข้อมูลให้ครบทุกช่อง' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // เช็คว่า email ซ้ำไหม
    const existing = await UserModel.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json({ message: 'อีเมลนี้ถูกใช้ลงทะเบียนแล้ว' });
    }

    // สร้าง user ใหม่ (password จะถูก hash ใน pre-save hook)
    const user = new UserModel({
      fullName: fullName.trim(),
      email: normalizedEmail,
      phone: phone.trim(),
      password: password.trim(),
      isAdmin: false,
    });

    await user.save();

    // สร้าง Token
    const token = jwt.sign(
      {
        id: user._id.toString(),
        userId: user._id.toString(),
        email: user.email,
        role: 'user',
      },
      JWT_SECRET,
      { expiresIn: '8h' },
    );

    return res.status(201).json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
      },
      message: 'ลงทะเบียนสำเร็จ',
    });
  } catch (err) {
    console.error('registerUser error:', err);
    return res
      .status(500)
      .json({ message: 'เกิดข้อผิดพลาดในการลงทะเบียน' });
  }
};

// =================== LOGIN USER ===================
export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body as {
    email?: string;
    password?: string;
  };

  const inputEmail = (email ?? '').trim().toLowerCase();
  const inputPassword = (password ?? '').trim();

  if (!inputEmail || !inputPassword) {
    return res
      .status(400)
      .json({ message: 'กรุณากรอกอีเมลและรหัสผ่าน' });
  }

  try {
    const user = await UserModel.findOne({ email: inputEmail });

    if (!user || !user.password) {
      return res
        .status(401)
        .json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    }

    const isMatch = await bcrypt.compare(inputPassword, user.password);
    if (!isMatch) {
      return res
        .status(401)
        .json({ message: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' });
    }

    const token = jwt.sign(
      {
        id: user._id.toString(),
        userId: user._id.toString(),
        email: user.email,
        role: user.isAdmin ? 'admin' : 'user',
      },
      JWT_SECRET,
      { expiresIn: '8h' },
    );

    return res.json({
      token,
      user: {
        id: user._id.toString(),
        email: user.email,
        fullName: user.fullName,
      },
      message: 'เข้าสู่ระบบสำเร็จ',
    });
  } catch (err) {
    console.error('loginUser error:', err);
    return res
      .status(500)
      .json({ message: 'เกิดข้อผิดพลาดในการเข้าสู่ระบบ' });
  }
};

// =================== LOGIN ADMIN ===================
const ADMIN_USERNAME = (process.env.ADMIN_USERNAME ?? 'admin').trim();
const ADMIN_PASSWORD = (process.env.ADMIN_PASSWORD ?? '123456').trim();

export const loginAdmin = (req: Request, res: Response) => {
  const { username, password } = req.body as {
    username?: string;
    password?: string;
  };

  const inputUsername = (username ?? '').trim();
  const inputPassword = (password ?? '').trim();

  if (!inputUsername || !inputPassword) {
    return res
      .status(400)
      .json({ message: 'กรุณากรอกชื่อผู้ใช้และรหัสผ่าน' });
  }

  if (inputUsername !== ADMIN_USERNAME || inputPassword !== ADMIN_PASSWORD) {
    return res
      .status(401)
      .json({ message: 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง' });
  }

  // สร้าง token สำหรับ Admin (ไม่ได้อยู่ใน MongoDB ก็ใส่ id/email ปลอม ๆ ให้ middleware ใช้ได้)
  const token = jwt.sign(
    {
      id: 'admin-static-id',
      userId: 'admin-static-id',
      email: 'admin@system.local',
      username: inputUsername,
      role: 'admin',
    },
    JWT_SECRET,
    { expiresIn: '8h' },
  );

  return res.json({ token, message: 'เข้าสู่ระบบผู้ดูแลสำเร็จ' });
};

// =================== GET CURRENT USER PROFILE ===================
export const getMe = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;


    if (!userId) {
      return res.status(401).json({ message: 'ไม่พบสิทธิ์ผู้ใช้' });
    }

    const user = await UserModel.findById(userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้' });
    }

    return res.json({
      _id: user._id.toString(),
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      isAdmin: user.isAdmin,
    });
  } catch (err) {
    console.error('getMe error:', err);
    return res
      .status(500)
      .json({ message: 'เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง' });
  }
};

// =================== UPDATE CURRENT USER PROFILE ===================
export const updateMe = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ message: 'ไม่พบสิทธิ์ผู้ใช้' });
    }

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

    const updated = await UserModel.findByIdAndUpdate(
      userId,
      {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
      },
      { new: true, runValidators: true },
    ).select('-password');

    if (!updated) {
      return res.status(404).json({ message: 'ไม่พบผู้ใช้' });
    }

    return res.json({
      _id: updated._id.toString(),
      fullName: updated.fullName,
      email: updated.email,
      phone: updated.phone,
      isAdmin: updated.isAdmin,
    });
  } catch (err: unknown) {
    console.error('updateMe error:', err);

    // handle duplicate email error แบบ type-safe
    if (
      err &&
      typeof err === 'object' &&
      'code' in err &&
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (err as any).code === 11000 &&
      'keyPattern' in err &&
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      (err as any).keyPattern?.email
    ) {
      return res
        .status(400)
        .json({ message: 'อีเมลนี้ถูกใช้งานแล้ว' });
    }

    return res
      .status(500)
      .json({ message: 'เกิดข้อผิดพลาดในระบบ กรุณาลองใหม่อีกครั้ง' });
  }
};
