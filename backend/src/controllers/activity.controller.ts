import { Request, Response } from 'express';
import { Activity } from '../models/activity.model';


// GET /api/activities
export const getActivities = async (req: Request, res: Response) => {
  try {
    const activities = await Activity.find().sort({ date: 1 });
    res.json(activities);
  } catch (error) {
    console.error('getActivities error:', error);
    res.status(500).json({ message: 'Failed to get activities' });
  }
};

// GET /api/activities/:id
export const getActivityById = async (req: Request, res: Response) => {
  try {
    const activity = await Activity.findById(req.params.id);
    if (!activity) {
      return res.status(404).json({ message: 'Activity not found' });
    }
    res.json(activity);
  } catch (error) {
    console.error('getActivityById error:', error);
    res.status(500).json({ message: 'Failed to get activity' });
  }
};

// POST /api/activities
export const createActivity = async (req: Request, res: Response) => {
  try {
    const newActivity = new Activity({
      ...req.body,
      createdBy: req.body.createdBy || 'admin-default',
    });

    const saved = await newActivity.save();
    res.status(201).json(saved);
  } catch (error) {
    console.error('createActivity error:', error);
    res.status(400).json({ message: 'Failed to create activity', error });
  }
};

// PUT /api/activities/:id
export const updateActivity = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // ดึงค่า (อาจจะส่งมาบางฟิลด์เท่านั้น)
    const {
      title,
      description,
      category,
      location,
      date,
      startTime,
      endTime,
      maxParticipants,
      currentParticipants,
      status,
      createdBy,
    } = req.body as {
      title?: string;
      description?: string;
      category?: string;
      location?: string;
      date?: string;
      startTime?: string;
      endTime?: string;
      maxParticipants?: string | number;
      currentParticipants?: string | number;
      status?: string;
      createdBy?: string;
    };

    // ✅ สร้าง object update แบบ "เติมเฉพาะฟิลด์ที่ส่งมา"
    const update: Record<string, unknown> = {};

    if (title !== undefined) update.title = title.trim();
    if (description !== undefined) update.description = description.trim();
    if (category !== undefined) update.category = category;
    if (location !== undefined) update.location = location.trim();
    if (date !== undefined) update.date = date;
    if (startTime !== undefined) update.startTime = startTime;
    if (endTime !== undefined) update.endTime = endTime;
    if (maxParticipants !== undefined) {
      update.maxParticipants = Number(maxParticipants);
    }
    if (currentParticipants !== undefined) {
      update.currentParticipants = Number(currentParticipants);
    }
    if (status !== undefined) update.status = status;
    if (createdBy !== undefined) update.createdBy = createdBy;

    // ถ้าอัปเดตรูปด้วย (PUT แบบมี FormData + upload.single('image'))
    if ((req as any).file) {
      const file = (req as any).file as Express.Multer.File;
      // แล้วแต่เราจะเก็บ path แบบไหน
      update.coverImageUrl = `/uploads/${file.filename}`;
    }

    // กันเคสส่ง body ว่าง ๆ มา
    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: 'ไม่มีข้อมูลสำหรับอัปเดต' });
    }

    const updated = await Activity.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return res.status(404).json({ message: 'ไม่พบกิจกรรมที่ต้องการแก้ไข' });
    }

    return res.json(updated);
  } catch (err) {
    console.error('updateActivity error:', err);
    return res.status(400).json({
      message: 'ไม่สามารถอัปเดตกิจกรรมได้',
      // ยิง error ออกมาเผื่อ debug (จะเห็นใน Network tab)
      detail: err instanceof Error ? err.message : String(err),
    });
  }
};

// DELETE /api/activities/:id
export const deleteActivity = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    const deleted = await Activity.findByIdAndDelete(id);

    if (!deleted) {
      return res.status(404).json({ message: 'Activity not found' });
    }

    res.json({ message: 'Activity deleted' });
  } catch (error) {
    console.error('deleteActivity error:', error);
    res.status(400).json({ message: 'Failed to delete activity' });
  }
};
