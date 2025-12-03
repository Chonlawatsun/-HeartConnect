// src/pages/MyProfilePage.tsx
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import type { RootState } from '../store/store';
import {
  fetchMyProfile,
  fetchMyRegistrations,
  updateMyProfile,
  cancelMyRegistration,
  type UserProfile,
  type UserRegistration,
} from '../services/userProfileApi';

// --- Icons ---
const UserIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
    />
  </svg>
);

const CalendarIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);

const MapPinIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);

export default function MyProfilePage() {
  const navigate = useNavigate();

  // ดึง token / สถานะล็อกอินจาก Redux
  const { token, isAuthenticated, userRole } = useAppSelector(
    (state: RootState) => state.auth,
  );

  const [user, setUser] = useState<UserProfile | null>(null);
  const [registrations, setRegistrations] = useState<UserRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // state สำหรับแก้ไขโปรไฟล์
  const [isEditing, setIsEditing] = useState(false);
  const [formFullName, setFormFullName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPhone, setFormPhone] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMsg, setSaveMsg] = useState<string | null>(null);

  // state สำหรับการยกเลิกการสมัครกิจกรรม
  const [regActionMsg, setRegActionMsg] = useState<string | null>(null);
  const [regActionError, setRegActionError] = useState<string | null>(null);
  const [cancelLoadingId, setCancelLoadingId] = useState<string | null>(null);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = (dateStr: string) => {
    return new Date(dateStr).toLocaleString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (status: string) => {
    if (status === 'CONFIRMED') {
      return {
        text: 'ยืนยันแล้ว',
        className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    }
    return {
      text: 'ยกเลิกแล้ว',
      className: 'bg-slate-100 text-slate-600 border-slate-200',
    };
  };

  const cardClass =
    'card bg-white border border-slate-200 shadow-sm rounded-2xl';

  // ถ้ายังไม่ล็อกอิน / ไม่ใช่ user → เด้งไปหน้า login
  useEffect(() => {
    if (!isAuthenticated || userRole !== 'user') {
      navigate('/user/login', {
        replace: true,
        state: {
          message: 'กรุณาเข้าสู่ระบบเพื่อดูโปรไฟล์ของคุณ 😊',
          from: '/my-profile',
        },
      });
    }
  }, [isAuthenticated, userRole, navigate]);

  //  ดึงข้อมูลจริงจาก backend 
  useEffect(() => {
    const loadData = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      setLoading(true);
      setErrorMsg(null);
      setRegActionMsg(null);
      setRegActionError(null);

      try {
        // 1) โหลดโปรไฟล์ก่อน 
        const profile = await fetchMyProfile(token);
        setUser(profile);
        setFormFullName(profile.fullName);
        setFormEmail(profile.email);
        setFormPhone(profile.phone);

        // 2) พยายามโหลดรายการกิจกรรม แต่ถ้าพังจะไม่ทำให้โปรไฟล์หาย
        try {
          const regs = await fetchMyRegistrations(token);
          setRegistrations(regs);
        } catch (err) {
          console.error('โหลดกิจกรรมที่สมัครไว้ไม่สำเร็จ:', err);
          // ไม่ตั้งค่า errorMsg หลัก จะไม่บล็อกหน้าโปรไฟล์
        }
      } catch (err) {
        console.error('โหลดโปรไฟล์ไม่สำเร็จ:', err);
        setErrorMsg('ไม่สามารถดึงข้อมูลโปรไฟล์ได้ กรุณาลองใหม่อีกครั้ง');
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [token]);

  const handleStartEdit = () => {
    if (!user) return;
    setIsEditing(true);
    setSaveMsg(null);
    setErrorMsg(null);
    setFormFullName(user.fullName);
    setFormEmail(user.email);
    setFormPhone(user.phone);
  };

  const handleCancelEdit = () => {
    if (!user) return;
    setIsEditing(false);
    setSaveMsg(null);
    setFormFullName(user.fullName);
    setFormEmail(user.email);
    setFormPhone(user.phone);
  };

  const handleSaveProfile = async () => {
    if (!token || !user) return;

    const name = formFullName.trim();
    const email = formEmail.trim();
    const phone = formPhone.trim();

    if (!name || !email || !phone) {
      setErrorMsg('กรุณากรอกชื่อ อีเมล และเบอร์โทรให้ครบถ้วน');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setSaveMsg(null);

    try {
      const updated = await updateMyProfile(token, {
        fullName: name,
        email,
        phone,
      });

      setUser(updated);
      setIsEditing(false);
      setSaveMsg('บันทึกข้อมูลโปรไฟล์เรียบร้อยแล้ว ✅');
    } catch (err) {
      console.error(err);
      setErrorMsg('บันทึกข้อมูลไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSaving(false);
    }
  };

  const handleCancelRegistration = async (registrationId: string) => {
    if (!token) return;

    const ok = window.confirm(
      'คุณแน่ใจหรือไม่ว่าต้องการยกเลิกการสมัครกิจกรรมนี้?',
    );
    if (!ok) return;

    setRegActionMsg(null);
    setRegActionError(null);
    setCancelLoadingId(registrationId);

    try {
      await cancelMyRegistration(token, registrationId);

      // อัปเดต state ให้ status เป็น CANCELLED
      setRegistrations((prev) =>
        prev.map((r) =>
          r._id === registrationId ? { ...r, status: 'CANCELLED' } : r,
        ),
      );

      setRegActionMsg('ยกเลิกการสมัครกิจกรรมเรียบร้อยแล้ว ✅');
    } catch (err) {
      console.error(err);
      setRegActionError('ยกเลิกการสมัครไม่สำเร็จ กรุณาลองใหม่อีกครั้ง');
    } finally {
      setCancelLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center">
        <span className="loading loading-dots loading-lg text-sky-500" />
      </div>
    );
  }

  if (!user) {
    // มักเกิดจาก token ไม่ถูกต้อง / backend ตอบ 401 / 404 / 500
    return (
      <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center">
        <div className="text-center space-y-3">
          <p className="text-slate-600">
            {errorMsg ??
              'ไม่พบข้อมูลผู้ใช้ กรุณาลองเข้าสู่ระบบใหม่อีกครั้ง'}
          </p>
          <Link
            to="/user/login"
            className="btn btn-sm bg-sky-600 text-white border-0 rounded-full"
          >
            ไปหน้าเข้าสู่ระบบ
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Back to Home Button */}
        <div className="mb-6 flex items-center justify-between">
          <Link
            to="/"
            className="btn btn-sm btn-ghost text-slate-600 hover:text-slate-900 gap-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              />
            </svg>
            กลับหน้าหลัก
          </Link>
        </div>

        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900">
            โปรไฟล์ของฉัน
          </h1>
          <p className="mt-2 text-slate-600">
            ดูและแก้ไขข้อมูลส่วนตัว รวมทั้งกิจกรรมที่คุณสมัครไว้
          </p>
        </header>

        {errorMsg && (
          <div className="alert alert-error bg-red-50 border-red-200 text-red-800 rounded-xl mb-4 text-sm">
            <span>{errorMsg}</span>
          </div>
        )}
        {saveMsg && (
          <div className="alert alert-success bg-emerald-50 border-emerald-200 text-emerald-800 rounded-xl mb-4 text-sm">
            <span>{saveMsg}</span>
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {/* Left: Profile Info */}
          <div className="md:col-span-1">
            <div className={cardClass}>
              <div className="card-body p-6 space-y-4">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-sky-400 to-cyan-500 flex items-center justify-center text-white text-2xl font-bold">
                    {user.fullName?.charAt(0) ?? '?'}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      {user.fullName}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="divider my-4" />

                {/* แก้ไขข้อมูลส่วนตัว */}
                <div className="space-y-3 text-sm">
                  <div className="flex items-center gap-3">
                    <UserIcon />
                    {isEditing ? (
                      <input
                        className="input input-sm bg-white border-slate-200 w-full"
                        value={formFullName}
                        onChange={(e) => setFormFullName(e.target.value)}
                      />
                    ) : (
                      <span className="text-slate-600">
                        {user.fullName}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-slate-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    {isEditing ? (
                      <input
                        type="email"
                        className="input input-sm bg-white border-slate-200 w-full"
                        value={formEmail}
                        onChange={(e) => setFormEmail(e.target.value)}
                      />
                    ) : (
                      <span className="text-slate-600">{user.email}</span>
                    )}
                  </div>
                  <div className="flex items-center gap-3">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-slate-500"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                      />
                    </svg>
                    {isEditing ? (
                      <input
                        className="input input-sm bg-white border-slate-200 w-full"
                        value={formPhone}
                        onChange={(e) => setFormPhone(e.target.value)}
                      />
                    ) : (
                      <span className="text-slate-600">{user.phone}</span>
                    )}
                  </div>
                </div>

                <div className="divider my-4" />

                {/* ปุ่มแก้ไข / บันทึก */}
                <div className="flex flex-col gap-2">
                  {isEditing ? (
                    <>
                      <button
                        type="button"
                        className="btn btn-sm w-full bg-sky-600 border-0 text-white rounded-full"
                        onClick={handleSaveProfile}
                        disabled={saving}
                      >
                        {saving ? (
                          <>
                            <span className="loading loading-spinner" />
                            กำลังบันทึก...
                          </>
                        ) : (
                          'บันทึกข้อมูล'
                        )}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm w-full btn-ghost rounded-full"
                        onClick={handleCancelEdit}
                        disabled={saving}
                      >
                        ยกเลิก
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-sm w-full bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-full"
                      onClick={handleStartEdit}
                    >
                      แก้ไขข้อมูลส่วนตัว
                    </button>
                  )}

                  <Link
                    to="/activities"
                    className="btn btn-sm w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-full"
                  >
                    ดูกิจกรรมทั้งหมด
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Registered Activities */}
          <div className="md:col-span-2">
            <div className={cardClass}>
              <div className="card-body p-6">
                <h2 className="text-xl font-bold text-slate-900 mb-4">
                  กิจกรรมที่สมัครไว้
                </h2>

                {regActionError && (
                  <div className="alert alert-error bg-red-50 border-red-200 text-red-800 rounded-xl mb-3 text-sm">
                    <span>{regActionError}</span>
                  </div>
                )}
                {regActionMsg && (
                  <div className="alert alert-success bg-emerald-50 border-emerald-200 text-emerald-800 rounded-xl mb-3 text-sm">
                    <span>{regActionMsg}</span>
                  </div>
                )}

                {registrations.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="text-slate-400 mb-4">
                      <CalendarIcon />
                    </div>
                    <p className="text-slate-600 mb-2">
                      ยังไม่มีกิจกรรมที่สมัครไว้
                    </p>
                    <Link
                      to="/activities"
                      className="btn btn-sm bg-sky-600 border-0 text-white rounded-full"
                    >
                      ไปสมัครกิจกรรม
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {registrations.map((reg) => {
                      const badge = getStatusBadge(reg.status);
                      const canCancel = reg.status === 'CONFIRMED';

                      return (
                        <div
                          key={reg._id}
                          className="border border-slate-200 rounded-xl p-4 hover:shadow-md transition-shadow"
                        >
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <h3 className="font-semibold text-slate-900 mb-2">
                                {reg.activityTitle}
                              </h3>
                              <div className="space-y-1 text-sm text-slate-600">
                                <div className="flex items-center gap-2">
                                  <CalendarIcon />
                                  <span>
                                    {formatDate(reg.activityDate)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <MapPinIcon />
                                  <span>{reg.activityLocation}</span>
                                </div>
                                <div className="text-xs text-slate-500 mt-2">
                                  สมัครเมื่อ:{' '}
                                  {formatDateTime(reg.registeredAt)}
                                </div>
                              </div>
                            </div>
                            <div className="w-32 flex flex-col items-end gap-2">
                              <span
                                className={`badge badge-sm border ${badge.className}`}
                              >
                                {badge.text}
                              </span>

                              {canCancel && (
                                <button
                                  type="button"
                                  className="btn btn-xs mt-1 w-full bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 rounded-full"
                                  onClick={() =>
                                    handleCancelRegistration(reg._id)
                                  }
                                  disabled={cancelLoadingId === reg._id}
                                >
                                  {cancelLoadingId === reg._id ? (
                                    <>
                                      <span className="loading loading-spinner loading-xs" />
                                      กำลังยกเลิก...
                                    </>
                                  ) : (
                                    'ยกเลิกการสมัคร'
                                  )}
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
