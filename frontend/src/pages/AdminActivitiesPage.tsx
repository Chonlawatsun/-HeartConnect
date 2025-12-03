// src/pages/AdminActivitiesPage.tsx
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import {
  createActivity,
  getActivities,
  updateActivity,
  deleteActivity,
} from '../services/activityApi';
import type { ActivityPayload } from '../services/activityApi';
import {
  getRegistrationsByActivity,
  type Registration,
} from '../services/registrationApi';
import type {
  Activity,
  ActivityCategory,
  ActivityStatus,
} from '../types/activity';

// Redux
import { useAppDispatch } from '../store/hooks';
import { setActivities as setActivitiesRedux } from '../store/activitiesSlice';

// --- Icons (SVG) ---
const PlusIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
      clipRule="evenodd"
    />
  </svg>
);
const ListIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
      clipRule="evenodd"
    />
  </svg>
);
const UserGroupIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3zM6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
  </svg>
);
const PencilIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
  </svg>
);
const TrashIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-4 w-4"
    viewBox="0 0 20 20"
    fill="currentColor"
  >
    <path
      fillRule="evenodd"
      d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
      clipRule="evenodd"
    />
  </svg>
);

const CATEGORY_OPTIONS: ActivityCategory[] = [
  'ENVIRONMENT',
  'EDUCATION',
  'COMMUNITY',
  'HEALTH',
  'OTHER',
];

type AdminTab = 'create' | 'list' | 'registrations';
type ToastType = 'success' | 'error' | 'info';

export default function AdminActivitiesPage() {
  const dispatch = useAppDispatch();

  // ฟอร์มสร้างกิจกรรม
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<ActivityCategory>('COMMUNITY');
  const [location, setLocation] = useState('');
  const [date, setDate] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [maxParticipants, setMaxParticipants] = useState(20);

  //  รูปตอนสร้างกิจกรรม
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [loadingCreate, setLoadingCreate] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // แท็บ + ข้อมูลกิจกรรม/ผู้สมัคร
  const [tab, setTab] = useState<AdminTab>('create');

  const [activities, setActivities] = useState<Activity[]>([]);
  const [activitiesLoading, setActivitiesLoading] = useState(false);
  const [activitiesError, setActivitiesError] = useState<string | null>(null);

  const [selectedActivityId, setSelectedActivityId] = useState('');
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [regLoading, setRegLoading] = useState(false);
  const [regError, setRegError] = useState<string | null>(null);

  // แก้ไขกิจกรรม
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [editCategory, setEditCategory] =
    useState<ActivityCategory>('COMMUNITY');
  const [editLocation, setEditLocation] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editStartTime, setEditStartTime] = useState('');
  const [editEndTime, setEditEndTime] = useState('');
  const [editMaxParticipants, setEditMaxParticipants] = useState(20);
  const [editStatus, setEditStatus] = useState<ActivityStatus>('OPEN');
  const [editLoading, setEditLoading] = useState(false);
  const [editErrorMsg, setEditErrorMsg] = useState<string | null>(null);

  //  รูปตอนแก้ไขกิจกรรม (ถ้าไม่เลือกใหม่ จะไม่เปลี่ยน)
  const [editImageFile, setEditImageFile] = useState<File | null>(null);

  // toast
  const [toast, setToast] = useState<{
    type: ToastType;
    message: string;
  } | null>(null);

  const showToast = (type: ToastType, message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 3000);
  };

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        setActivitiesLoading(true);
        setActivitiesError(null);
        const data = await getActivities();
        setActivities(data);
        dispatch(setActivitiesRedux(data));
      } catch (err) {
        console.error(err);
        setActivitiesError('โหลดรายการกิจกรรมไม่สำเร็จ');
      } finally {
        setActivitiesLoading(false);
      }
    };
    fetchActivities();
  }, [dispatch]);

  useEffect(() => {
    if (!selectedActivityId) {
      setRegistrations([]);
      return;
    }
    const fetchRegs = async () => {
      try {
        setRegLoading(true);
        setRegError(null);
        const data = await getRegistrationsByActivity(selectedActivityId);
        setRegistrations(data);
      } catch (err) {
        console.error(err);
        setRegError('โหลดรายชื่อผู้สมัครไม่สำเร็จ');
      } finally {
        setRegLoading(false);
      }
    };
    fetchRegs();
  }, [selectedActivityId]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setLoadingCreate(true);
    setSuccessMsg(null);
    setErrorMsg(null);

    const problems: string[] = [];
    const trimmedTitle = title.trim();
    const trimmedDesc = description.trim();
    const trimmedLocation = location.trim();

    if (trimmedTitle.length < 5) problems.push('ชื่อกิจกรรมสั้นเกินไป');
    if (trimmedDesc.length < 20) problems.push('รายละเอียดสั้นเกินไป');
    if (!date) problems.push('กรุณาระบุวันที่');
    if (trimmedLocation.length === 0) problems.push('กรุณาระบุสถานที่');
    if (maxParticipants < 1) problems.push('จำนวนผู้เข้าร่วมไม่ถูกต้อง');

    if (problems.length > 0) {
      const msg = problems.join(' • ');
      setErrorMsg(msg);
      showToast('error', msg);
      setLoadingCreate(false);
      return;
    }

    try {
      const payload = {
        title: trimmedTitle,
        description: trimmedDesc,
        category,
        location: trimmedLocation,
        date: new Date(date).toISOString(),
        startTime: startTime || undefined,
        endTime: endTime || undefined,
        maxParticipants,
        currentParticipants: 0,
        status: 'OPEN' as ActivityStatus,
        createdBy: 'admin-default',
      };

      const newActivity = await createActivity(payload, imageFile ?? undefined);

      setSuccessMsg('สร้างกิจกรรมสำเร็จแล้ว 🎉');
      showToast('success', 'สร้างกิจกรรมใหม่สำเร็จ');
      setTitle('');
      setDescription('');
      setLocation('');
      setDate('');
      setStartTime('');
      setEndTime('');
      setMaxParticipants(20);
      setImageFile(null); // ล้าง state รูป

      setActivities((prev) => {
        const updated = [...prev, newActivity];
        dispatch(setActivitiesRedux(updated));
        return updated;
      });
    } catch (err) {
      console.error(err);
      setErrorMsg('ไม่สามารถสร้างกิจกรรมได้');
      showToast('error', 'เกิดข้อผิดพลาดในการสร้างกิจกรรม');
    } finally {
      setLoadingCreate(false);
    }
  };

  const openEditModal = (activity: Activity) => {
    setEditingActivity(activity);
    setEditTitle(activity.title);
    setEditDescription(activity.description);
    setEditCategory(activity.category);
    setEditLocation(activity.location);
    setEditDate(activity.date.slice(0, 10));
    setEditStartTime(activity.startTime ?? '');
    setEditEndTime(activity.endTime ?? '');
    setEditMaxParticipants(activity.maxParticipants);
    setEditStatus(activity.status);
    setEditErrorMsg(null);
    setEditImageFile(null); // reset รูปใหม่ที่จะเลือก
    (
      document.getElementById('edit_activity_modal') as HTMLDialogElement | null
    )?.showModal();
  };

  const handleUpdateActivity = async () => {
  if (!editingActivity) return;

  setEditLoading(true);
  setEditErrorMsg(null);

  try {
    // 👇 สร้าง payload แบบ "เติมเฉพาะฟิลด์ที่มีค่า"
    const payload: Partial<ActivityPayload> = {};

    if (editTitle.trim()) {
      payload.title = editTitle.trim();
    }

    if (editDescription.trim()) {
      payload.description = editDescription.trim();
    }

    if (editCategory) {
      payload.category = editCategory;
    }

    if (editLocation.trim()) {
      payload.location = editLocation.trim();
    }

    if (editDate) {
      const d = new Date(editDate);
      if (Number.isNaN(d.getTime())) {
        setEditErrorMsg('รูปแบบวันที่ไม่ถูกต้อง');
        setEditLoading(false);
        return;
      }
      payload.date = d.toISOString();
    }

    if (editStartTime) {
      payload.startTime = editStartTime;
    }

    if (editEndTime) {
      payload.endTime = editEndTime;
    }

    if (editMaxParticipants !== undefined && editMaxParticipants !== null) {
      payload.maxParticipants = Number(editMaxParticipants);
    }

    if (editStatus) {
      payload.status = editStatus;
    }

    // กันเคสไม่มีอะไรเปลี่ยนเลย
    if (Object.keys(payload).length === 0 && !editImageFile) {
      setEditErrorMsg('ไม่มีข้อมูลที่จะแก้ไข');
      setEditLoading(false);
      return;
    }

    // 📨 ส่งไป backend (ถ้าเลือกภาพใหม่ก็แนบไปด้วย)
    const updated = await updateActivity(
      editingActivity._id,
      payload,
      editImageFile ?? undefined,
    );

    // อัปเดต state ทั้ง local และ Redux
    setActivities((prev) => {
      const updatedList = prev.map((a) =>
        a._id === updated._id ? updated : a,
      );
      dispatch(setActivitiesRedux(updatedList));
      return updatedList;
    });

    showToast('success', 'แก้ไขกิจกรรมสำเร็จ');

    setEditingActivity(null);
    (
      document.getElementById(
        'edit_activity_modal',
      ) as HTMLDialogElement | null
    )?.close();
  } catch (err) {
    console.error('handleUpdateActivity error:', err);
    setEditErrorMsg('ไม่สามารถแก้ไขกิจกรรมได้');
    showToast('error', 'เกิดข้อผิดพลาดในการแก้ไขกิจกรรม');
  } finally {
    setEditLoading(false);
  }
};


  const handleDeleteActivity = async (id: string) => {
    if (!window.confirm('ยืนยันการลบกิจกรรมนี้หรือไม่?')) return;
    try {
      await deleteActivity(id);
      setActivities((prev) => {
        const updatedList = prev.filter((a) => a._id !== id);
        dispatch(setActivitiesRedux(updatedList));
        return updatedList;
      });
      showToast('success', 'ลบกิจกรรมเรียบร้อยแล้ว');
    } catch (err) {
      console.error(err);
      showToast('error', 'ไม่สามารถลบกิจกรรมได้');
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  const formatDateTime = (dateStr: string) =>
    new Date(dateStr).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

  const renderStatusBadge = (status: ActivityStatus) => {
    switch (status) {
      case 'OPEN':
        return (
          <span className="badge bg-emerald-50 text-emerald-700 border-emerald-200">
            OPEN
          </span>
        );
      case 'FULL':
        return (
          <span className="badge bg-amber-50 text-amber-700 border-amber-200">
            FULL
          </span>
        );
      case 'CLOSED':
        return (
          <span className="badge bg-rose-50 text-rose-700 border-rose-200">
            CLOSED
          </span>
        );
      case 'FINISHED':
        return (
          <span className="badge bg-gray-100 text-gray-500 border-gray-200">
            FINISHED
          </span>
        );
      default:
        return <span className="badge badge-ghost">{status}</span>;
    }
  };

  // --- Theme Classes ---
  const panelClass = 'bg-white border border-slate-200 shadow-sm rounded-2xl';
  const inputClass =
    'bg-white border-slate-200 focus:border-cyan-500 focus:outline-none focus:ring-0 text-slate-700 placeholder-slate-400 rounded-xl';
  const tabActiveClass = 'bg-sky-600 text-white shadow-sm shadow-sky-200';
  const tabInactiveClass = 'bg-transparent text-slate-600 hover:bg-slate-100';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header + Tabs */}
        <div className="mb-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-sky-700 mb-1">
              ADMIN CONSOLE
            </p>
            <h1 className="text-3xl font-extrabold text-slate-900">
              จัดการกิจกรรมจิตอาสา
            </h1>
            <p className="text-slate-600 mt-1 text-sm">
              สร้าง แก้ไข ลบ และตรวจสอบรายชื่อผู้สมัครในแต่ละกิจกรรม
            </p>
          </div>

          <div className="flex bg-white border border-slate-200 shadow-sm rounded-2xl p-1 gap-1">
            <button
              onClick={() => setTab('create')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${
                tab === 'create' ? tabActiveClass : tabInactiveClass
              }`}
            >
              <PlusIcon />
              สร้างกิจกรรม
            </button>
            <button
              onClick={() => setTab('list')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${
                tab === 'list' ? tabActiveClass : tabInactiveClass
              }`}
            >
              <ListIcon />
              ทั้งหมด
            </button>
            <button
              onClick={() => setTab('registrations')}
              className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${
                tab === 'registrations' ? tabActiveClass : tabInactiveClass
              }`}
            >
              <UserGroupIcon />
              ผู้สมัคร
            </button>
          </div>
        </div>

        {/* TAB: Create */}
        {tab === 'create' && (
          <section className={`${panelClass} p-6`}>
            <div className="max-w-3xl mx-auto">
              <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <span className="text-cyan-600 text-xl">✨</span>
                แบบฟอร์มสร้างกิจกรรมใหม่
              </h2>

              {successMsg && (
                <div className="alert alert-success mb-4 bg-emerald-50 border-emerald-200 text-emerald-700 rounded-xl">
                  <span>{successMsg}</span>
                </div>
              )}
              {errorMsg && (
                <div className="alert alert-error mb-4 bg-red-50 border-red-200 text-red-800 rounded-xl">
                  <span>{errorMsg}</span>
                </div>
              )}

              <form onSubmit={handleCreate} className="space-y-5 md:space-y-6">
                {/* แถว 1: ชื่อกิจกรรม */}
                <div className="form-control">
                  <label className="label pb-1">
                    <span className="label-text text-slate-700 font-medium">
                      ชื่อกิจกรรม <span className="text-red-400">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    className={`input w-full ${inputClass}`}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="เช่น เก็บขยะริมคลอง ปลูกต้นไม้..."
                    required
                  />
                </div>

                {/* แถว 2: รายละเอียด */}
                <div className="form-control">
                  <label className="label pb-1">
                    <span className="label-text text-slate-700 font-medium">
                      รายละเอียดกิจกรรม <span className="text-red-400">*</span>
                    </span>
                  </label>
                  <textarea
                    className={`textarea w-full ${inputClass} h-28`}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="อธิบายวัตถุประสงค์ ลักษณะงาน เวลานัดหมาย ฯลฯ"
                    required
                  />
                </div>

                {/* แถว 3: ประเภท + วันที่ */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="form-control">
                    <label className="label pb-1">
                      <span className="label-text text-slate-700 font-medium">
                        ประเภทกิจกรรม
                      </span>
                    </label>
                    <select
                      className={`select w-full ${inputClass}`}
                      value={category}
                      onChange={(e) =>
                        setCategory(e.target.value as ActivityCategory)
                      }
                    >
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="form-control">
                    <label className="label pb-1">
                      <span className="label-text text-slate-700 font-medium">
                        วันที่จัดกิจกรรม <span className="text-red-400">*</span>
                      </span>
                    </label>
                    <input
                      type="date"
                      className={`input w-full ${inputClass}`}
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      required
                    />
                  </div>
                </div>

                {/* แถว 4: สถานที่ + จำนวนรับ */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="form-control">
                    <label className="label pb-1">
                      <span className="label-text text-slate-700 font-medium">
                        สถานที่จัดกิจกรรม <span className="text-red-400">*</span>
                      </span>
                    </label>
                    <input
                      type="text"
                      className={`input w-full ${inputClass}`}
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="เช่น ลานกิจกรรมหมู่บ้าน, โรงเรียน..., วัด..."
                      required
                    />
                  </div>
                  <div className="form-control">
                    <label className="label pb-1">
                      <span className="label-text text-slate-700 font-medium">
                        จำนวนผู้เข้าร่วมสูงสุด <span className="text-red-400">*</span>
                      </span>
                    </label>
                    <input
                      type="number"
                      min={1}
                      className={`input w-full ${inputClass}`}
                      value={maxParticipants}
                      onChange={(e) => setMaxParticipants(Number(e.target.value))}
                      required
                    />
                  </div>
                </div>

                {/* แถว 5: เวลาเริ่ม + เวลาสิ้นสุด */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="form-control">
                    <label className="label pb-1">
                      <span className="label-text text-slate-700 font-medium">
                        เวลาเริ่ม
                      </span>
                    </label>
                    <input
                      type="time"
                      className={`input w-full ${inputClass}`}
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                    />
                  </div>
                  <div className="form-control">
                    <label className="label pb-1">
                      <span className="label-text text-slate-700 font-medium">
                        เวลาสิ้นสุด
                      </span>
                    </label>
                    <input
                      type="time"
                      className={`input w-full ${inputClass}`}
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                    />
                  </div>
                </div>

                {/*  แถว 6: รูปกิจกรรม */}
                <div className="form-control">
                  <label className="label pb-1">
                    <span className="label-text text-slate-700 font-medium">
                      รูปกิจกรรม (ไม่บังคับ)
                    </span>
                  </label>

                  {/* กล่องอัปโหลด */}
                  <label
                    className="
                      relative flex items-center gap-3
                      rounded-2xl border border-dashed border-slate-300
                      bg-slate-50/60 px-4 py-3
                      hover:border-cyan-400 hover:bg-cyan-50/60
                      cursor-pointer transition-colors
                    "
                  >
                    {/* ไอคอนรูปภาพ */}
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-600 text-xl">
                      📷
                    </div>

                    {/* ข้อความบอกสถานะไฟล์ */}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-slate-800 line-clamp-1">
                        {imageFile
                          ? imageFile.name
                          : 'เลือกไฟล์รูปกิจกรรมจากเครื่องของคุณ'}
                      </p>
                      <p className="text-xs text-slate-500">
                        รองรับ .jpg .jpeg .png (ขนาดไม่เกินที่เซิร์ฟเวอร์กำหนด)
                      </p>
                    </div>

                    {/* input ตัวจริง ซ่อนไว้คลุมทั้ง label */}
                    <input
                      type="file"
                      accept="image/*"
                      className="absolute inset-0 opacity-0 cursor-pointer"
                      onChange={(e) => setImageFile(e.target.files?.[0] ?? null)}
                    />
                  </label>
                </div>

                <div className="pt-2 flex justify-end">
                  <button
                    type="submit"
                    className="btn rounded-xl px-8 bg-gradient-to-r from-cyan-500 to-blue-600 border-0 text-white shadow-md hover:from-cyan-600 hover:to-blue-700"
                    disabled={loadingCreate}
                  >
                    {loadingCreate ? (
                      <span className="loading loading-spinner" />
                    ) : (
                      'สร้างกิจกรรม'
                    )}
                  </button>
                </div>
              </form>
            </div>
          </section>
        )}

        {/* TAB: List */}
        {tab === 'list' && (
          <section className={`${panelClass} p-6`}>
            <h2 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
              <ListIcon />
              รายการกิจกรรมทั้งหมด
            </h2>

            {activitiesLoading ? (
              <div className="text-center py-10">
                <span className="loading loading-spinner text-cyan-500 loading-lg" />
              </div>
            ) : activitiesError ? (
              <div className="alert alert-error bg-red-50 border-red-200 text-red-800 rounded-xl">
                <span>{activitiesError}</span>
              </div>
            ) : activities.length === 0 ? (
              <div className="text-center py-10 text-slate-500">
                ยังไม่มีกิจกรรมในระบบ
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead className="bg-slate-50 text-slate-700 text-xs font-semibold uppercase">
                    <tr className="border-b border-slate-200">
                      <th>ชื่อกิจกรรม</th>
                      <th>วันที่</th>
                      <th>สถานที่</th>
                      <th>ผู้เข้าร่วม</th>
                      <th>สถานะ</th>
                      <th className="text-right">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm text-slate-700">
                    {activities.map((a) => (
                      <tr
                        key={a._id}
                        className="border-b border-slate-100 hover:bg-slate-50/80"
                      >
                        <td className="font-semibold">{a.title}</td>
                        <td>{formatDate(a.date)}</td>
                        <td>{a.location}</td>
                        <td>
                          <span className="font-mono">
                            {a.currentParticipants}/{a.maxParticipants}
                          </span>
                        </td>
                        <td>{renderStatusBadge(a.status)}</td>
                        <td className="text-right space-x-1">
                          <button
                            type="button"
                            className="btn btn-sm btn-circle btn-ghost text-cyan-600 hover:bg-cyan-50"
                            onClick={() => openEditModal(a)}
                            title="แก้ไข"
                          >
                            <PencilIcon />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm btn-circle btn-ghost text-rose-600 hover:bg-rose-50"
                            onClick={() => handleDeleteActivity(a._id)}
                            title="ลบ"
                          >
                            <TrashIcon />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB: Registrations */}
        {tab === 'registrations' && (
          <div className="space-y-6">
            <section className={`${panelClass} p-6`}>
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-sky-100 text-sky-600 flex items-center justify-center">
                    <UserGroupIcon />
                  </div>
                  <div>
                    <h2 className="text-base font-semibold text-slate-800">
                      ดูรายชื่อผู้สมัครตามกิจกรรม
                    </h2>
                    <p className="text-xs text-slate-500">
                      เลือกกิจกรรมที่ต้องการดูข้อมูลการสมัคร
                    </p>
                  </div>
                </div>
                <div className="form-control w-full max-w-md md:ml-auto">
                  <label className="label text-slate-700 text-sm font-medium">
                    เลือกกิจกรรม
                  </label>
                  <select
                    className={`select ${inputClass}`}
                    value={selectedActivityId}
                    onChange={(e) => setSelectedActivityId(e.target.value)}
                  >
                    <option value="">-- กรุณาเลือกกิจกรรม --</option>
                    {activities.map((a) => (
                      <option key={a._id} value={a._id}>
                        {a.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {selectedActivityId && (
              <section className={`${panelClass} p-6`}>
                {regLoading ? (
                  <div className="text-center py-10">
                    <span className="loading loading-spinner text-cyan-500" />
                  </div>
                ) : regError ? (
                  <div className="alert alert-error bg-red-50 border-red-200 text-red-800 rounded-xl">
                    <span>{regError}</span>
                  </div>
                ) : registrations.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-300">
                    <div className="text-4xl mb-2">🍃</div>
                    <p className="text-slate-500">
                      ยังไม่มีผู้สมัครในกิจกรรมนี้
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="table w-full">
                      <thead className="bg-slate-50 text-slate-700 text-xs font-semibold uppercase">
                        <tr className="border-b border-slate-200">
                          <th>ชื่อ-นามสกุล</th>
                          <th>อีเมล</th>
                          <th>เบอร์โทร</th>
                          <th>หมายเหตุ</th>
                          <th>วันที่สมัคร</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm text-slate-700">
                        {registrations.map((r) => (
                          <tr
                            key={r._id}
                            className="border-b border-slate-100 hover:bg-slate-50/80"
                          >
                            <td className="font-semibold">{r.fullName}</td>
                            <td>{r.email}</td>
                            <td>{r.phone}</td>
                            <td className="italic text-slate-500">
                              {r.note || '-'}
                            </td>
                            <td>{formatDateTime(r.createdAt)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      <dialog id="edit_activity_modal" className="modal">
        <div className="modal-box max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-xl p-7">
          <form method="dialog">
            <button
              className="btn btn-sm btn-circle btn-ghost absolute right-4 top-4 text-slate-400 hover:bg-slate-100"
              type="submit"
            >
              ✕
            </button>
          </form>

          <h3 className="font-bold text-2xl mb-4 text-slate-900">
            แก้ไขกิจกรรม
          </h3>

          {editErrorMsg && (
            <div className="alert alert-error mb-4 rounded-xl">
              <span>{editErrorMsg}</span>
            </div>
          )}

          {/* ฟอร์มแก้ไข */}
          <div className="space-y-5 md:space-y-6">
            <div className="form-control">
              <label className="label pb-1 text-slate-700 text-sm font-semibold">
                ชื่อกิจกรรม
              </label>
              <input
                type="text"
                className={`input w-full ${inputClass}`}
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
            </div>

            <div className="form-control">
              <label className="label pb-1 text-slate-700 text-sm font-semibold">
                รายละเอียด
              </label>
              <textarea
                className={`textarea w-full ${inputClass} h-24`}
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="form-control">
                <label className="label pb-1 text-slate-700 text-sm font-semibold">
                  ประเภท
                </label>
                <select
                  className={`select w-full ${inputClass}`}
                  value={editCategory}
                  onChange={(e) =>
                    setEditCategory(e.target.value as ActivityCategory)
                  }
                >
                  {CATEGORY_OPTIONS.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-control">
                <label className="label pb-1 text-slate-700 text-sm font-semibold">
                  วันที่
                </label>
                <input
                  type="date"
                  className={`input w-full ${inputClass}`}
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="form-control">
                <label className="label pb-1 text-slate-700 text-sm font-semibold">
                  เวลาเริ่ม
                </label>
                <input
                  type="time"
                  className={`input w-full ${inputClass}`}
                  value={editStartTime}
                  onChange={(e) => setEditStartTime(e.target.value)}
                />
              </div>
              <div className="form-control">
                <label className="label pb-1 text-slate-700 text-sm font-semibold">
                  เวลาสิ้นสุด
                </label>
                <input
                  type="time"
                  className={`input w-full ${inputClass}`}
                  value={editEndTime}
                  onChange={(e) => setEditEndTime(e.target.value)}
                />
              </div>
            </div>

            <div className="form-control">
              <label className="label pb-1 text-slate-700 text-sm font-semibold">
                สถานที่
              </label>
              <input
                type="text"
                className={`input w-full ${inputClass}`}
                value={editLocation}
                onChange={(e) => setEditLocation(e.target.value)}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="form-control">
                <label className="label pb-1 text-slate-700 text-sm font-semibold">
                  จำนวนรับ
                </label>
                <input
                  type="number"
                  className={`input w-full ${inputClass}`}
                  value={editMaxParticipants}
                  onChange={(e) =>
                    setEditMaxParticipants(Number(e.target.value))
                  }
                />
              </div>
              <div className="form-control">
                <label className="label pb-1 text-slate-700 text-sm font-semibold">
                  สถานะกิจกรรม
                </label>
                <select
                  className={`select w-full ${inputClass}`}
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as ActivityStatus)}
                >
                  <option value="OPEN">OPEN - เปิดรับ</option>
                  <option value="FULL">FULL - เต็ม</option>
                  <option value="CLOSED">CLOSED - ปิดรับ</option>
                  <option value="FINISHED">FINISHED - จบกิจกรรม</option>
                </select>
              </div>

              
            </div>

            {/* ✅ รูปตอนแก้ไข */}
            <div className="form-control">
              <label className="label pb-1 text-slate-700 text-sm font-semibold">
                รูปกิจกรรม
              </label>

              {/* ถ้ามีรูปเดิม แสดง preview */}
              {editingActivity?.imageUrl && (
                <div className="mb-3">
                  <p className="text-xs text-slate-500 mb-1">รูปปัจจุบัน:</p>
                  <img
                    src={editingActivity.imageUrl}
                    alt={editingActivity.title}
                    className="h-32 w-full max-w-xs rounded-lg object-cover border border-slate-200"
                  />
                </div>
              )}

              <input
                type="file"
                accept="image/*"
                className="file-input file-input-bordered w-full max-w-md rounded-xl"
                onChange={(e) =>
                  setEditImageFile(e.target.files?.[0] ?? null)
                }
              />
              <p className="text-xs text-slate-500 mt-1">
                หากไม่เลือกไฟล์ใหม่ ระบบจะใช้รูปเดิมไว้เหมือนเดิม
              </p>
            </div>
          </div>

          <div className="modal-action mt-6">
            <button
              type="button"
              className="btn btn-ghost rounded-xl"
              onClick={() =>
                (
                  document.getElementById(
                    'edit_activity_modal',
                  ) as HTMLDialogElement
                )?.close()
              }
            >
              ยกเลิก
            </button>
            <button
              type="button"
              className="btn bg-cyan-600 hover:bg-cyan-700 text-white border-0 rounded-xl px-6"
              onClick={handleUpdateActivity}
              disabled={editLoading}
            >
              {editLoading ? (
                <span className="loading loading-spinner" />
              ) : (
                'บันทึกการแก้ไข'
              )}
            </button>
          </div>
        </div>
      </dialog>

      {/* Toast */}
      {toast && (
        <div className="toast toast-end z-50">
          <div
            className={`alert text-white rounded-xl shadow-lg border-0 ${
              toast.type === 'success'
                ? 'bg-emerald-500'
                : toast.type === 'info'
                ? 'bg-sky-500'
                : 'bg-rose-500'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
