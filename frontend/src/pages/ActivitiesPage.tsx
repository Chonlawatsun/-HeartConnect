// src/pages/ActivitiesPage.tsx
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import type { RootState } from '../store/store';
import { fetchActivities } from '../store/activitiesSlice';
import type {
  Activity,
  ActivityCategory,
  ActivityStatus,
} from '../types/activity';
import { createRegistration } from '../services/registrationApi';

// --- Icons ---
const SearchIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5 opacity-60"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2"
      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
    />
  </svg>
);

type FilterCategory = ActivityCategory | 'ALL';

export default function ActivitiesPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const { items: activities, loading, error } = useAppSelector(
    (state: RootState) => state.activities,
  );

  // token + สถานะล็อกอินจาก Redux
  const { token, isAuthenticated, userRole } = useAppSelector(
    (state: RootState) => state.auth,
  );

  // filter/search UI state
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] =
    useState<FilterCategory>('ALL');
  const [showOnlyAvailable, setShowOnlyAvailable] = useState(false);

  // modal สมัครกิจกรรม
  const [selectedActivity, setSelectedActivity] =
    useState<Activity | null>(null);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    if (activities.length === 0) {
      dispatch(fetchActivities());
    }
  }, [dispatch, activities.length]);

  const filteredActivities = useMemo(
    () =>
      activities.filter((a) => {
        if (categoryFilter !== 'ALL' && a.category !== categoryFilter) {
          return false;
        }
        if (showOnlyAvailable && a.status !== 'OPEN') return false;

        const keyword = searchText.trim().toLowerCase();
        if (keyword) {
          const text = `${a.title} ${a.description} ${a.location}`.toLowerCase();
          if (!text.includes(keyword)) return false;
        }
        return true;
      }),
    [activities, categoryFilter, showOnlyAvailable, searchText],
  );

  const openRegisterModal = (activity: Activity) => {
    setSelectedActivity(activity);
    setNote('');
    setSubmitMsg(null);
    setSubmitError(null);
    (document.getElementById(
      'register_modal',
    ) as HTMLDialogElement | null)?.showModal();
  };

  const closeRegisterModal = () => {
    setSelectedActivity(null);
    (document.getElementById(
      'register_modal',
    ) as HTMLDialogElement | null)?.close();
  };

  //  ถ้ากดสมัคร → ถ้าไม่ล็อกอิน เด้งไปหน้า login
  const handleClickRegister = (activity: Activity) => {
    if (!isAuthenticated) {
      navigate('/user/login', {
        state: {
          message: 'กรุณาเข้าสู่ระบบก่อนสมัครเข้าร่วมกิจกรรม 😊',
          from: '/activities',
        },
      });
      return;
    }

    if (userRole !== 'user') {
      // กันเคสถ้ามี role อื่น
      return;
    }

    openRegisterModal(activity);
  };

  const handleSubmitRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivity) return;

    // กันเคส token หาย/หมดอายุ
    if (!token) {
      setSubmitError('เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่อีกครั้ง');
      return;
    }

    setSubmitting(true);
    setSubmitMsg(null);
    setSubmitError(null);

    try {
      const trimmedNote = note.trim();

      await createRegistration(token, {
        activityId: selectedActivity._id,
        note: trimmedNote || undefined,
      });

      setNote('');
      setSubmitMsg('🎉 สมัครสำเร็จ! ระบบใช้ข้อมูลจากโปรไฟล์ของคุณเรียบร้อยแล้ว');

      setTimeout(() => closeRegisterModal(), 1500);
    } catch (err) {
      console.error(err);
      setSubmitError('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString('th-TH', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });

  const formatTimeRange = (a: Activity) => {
    if (!a.startTime && !a.endTime) return 'ไม่ระบุเวลา';
    if (a.startTime && !a.endTime) return `${a.startTime} เป็นต้นไป`;
    return `${a.startTime} - ${a.endTime}`;
  };

  const getStatusBadge = (status: ActivityStatus) => {
    switch (status) {
      case 'OPEN':
        return {
          text: 'เปิดรับสมัคร',
          className:
            'bg-emerald-50 text-emerald-700 border-emerald-200',
        };
      case 'FULL':
        return {
          text: 'เต็มแล้ว',
          className: 'bg-amber-50 text-amber-700 border-amber-200',
        };
      case 'CLOSED':
        return {
          text: 'ปิดรับสมัคร',
          className: 'bg-slate-100 text-slate-600 border-slate-200',
        };
      case 'FINISHED':
        return {
          text: 'จบกิจกรรม',
          className: 'bg-gray-100 text-gray-500 border-gray-200',
        };
      default:
        return {
          text: status,
          className: 'bg-gray-100 text-gray-600 border-gray-200',
        };
    }
  };

  const panelClass =
    'bg-white border border-slate-200 shadow-sm rounded-2xl';
  const inputClass =
    'bg-white border-slate-200 focus:border-cyan-500 focus:outline-none focus:ring-0 text-slate-700 placeholder-slate-400';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Header */}
        <header className="mb-6">
          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900">
            กิจกรรมจิตอาสา
          </h1>
          <p className="mt-2 text-slate-600">
            เลือกกิจกรรมที่สนใจ ค้นหาตามประเภท / สถานที่ และสมัครเข้าร่วมได้ทันที
          </p>
        </header>

        {/* Search & Filter Panel */}
        <section className={`${panelClass} p-5 mb-8`}>
          <div className="grid gap-4 md:grid-cols-12 items-end">
            {/* Search Input */}
            <div className="md:col-span-5 form-control">
              <label className="label pb-1">
                <span className="label-text font-medium text-slate-700">
                  ค้นหากิจกรรม
                </span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  className={`input w-full pl-10 ${inputClass}`}
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="เช่น เก็บขยะ, ปลูกป่า..."
                />
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                  <SearchIcon />
                </div>
              </div>
            </div>

            {/* Category Filter */}
            <div className="md:col-span-3 form-control">
              <label className="label pb-1">
                <span className="label-text font-medium text-slate-700">
                  ประเภทกิจกรรม
                </span>
              </label>
              <select
                className={`select w-full ${inputClass}`}
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as FilterCategory)
                }
              >
                <option value="ALL">ทั้งหมด</option>
                <option value="ENVIRONMENT">🌿 สิ่งแวดล้อม</option>
                <option value="EDUCATION">📚 การศึกษา</option>
                <option value="COMMUNITY">🏘️ ชุมชน</option>
                <option value="HEALTH">🏥 สุขภาพ</option>
                <option value="OTHER">✨ อื่น ๆ</option>
              </select>
            </div>

            {/* Only available */}
            <div className="md:col-span-4 form-control">
              <label className="label pb-1">
                <span className="label-text font-medium text-slate-700">
                  ตัวเลือกเพิ่มเติม
                </span>
              </label>
              <label className="cursor-pointer flex items-center gap-3 p-3 rounded-xl border border-slate-200/60 bg-white hover:bg-slate-50 transition-colors">
                <input
                  type="checkbox"
                  className="checkbox checkbox-info"
                  checked={showOnlyAvailable}
                  onChange={(e) =>
                    setShowOnlyAvailable(e.target.checked)
                  }
                />
                <span className="label-text text-slate-700">
                  แสดงเฉพาะกิจกรรมที่ยังเปิดรับสมัคร
                </span>
              </label>
            </div>
          </div>
        </section>

        {/* Activity Grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <span className="loading loading-dots loading-lg text-cyan-500 scale-150" />
          </div>
        ) : error ? (
          <div className="alert alert-error bg-red-50 border border-red-200 text-red-800">
            <span>{error}</span>
          </div>
        ) : filteredActivities.length === 0 ? (
          <div className={`${panelClass} py-16 flex flex-col items-center`}>
            <div className="text-5xl mb-3 opacity-60">🔍</div>
            <p className="text-lg text-slate-700 mb-2">
              ไม่พบกิจกรรมที่ตรงกับเงื่อนไขที่เลือก
            </p>
            <button
              type="button"
              className="btn btn-ghost text-cyan-700 hover:bg-cyan-50 rounded-full px-5"
              onClick={() => {
                setSearchText('');
                setCategoryFilter('ALL');
                setShowOnlyAvailable(false);
              }}
            >
              ล้างตัวกรองทั้งหมด
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {filteredActivities.map((a) => {
              const statusInfo = getStatusBadge(a.status);
              const isJoinDisabled =
                a.status !== 'OPEN' ||
                a.currentParticipants >= a.maxParticipants;
              const progressPercent = Math.min(
                (a.currentParticipants / a.maxParticipants) * 100,
                100,
              );

              return (
                <div
                  key={a._id}
                  className={`card bg-white border border-slate-200 shadow-sm rounded-2xl hover:shadow-md hover:-translate-y-[2px] transition-all duration-200`}
                >
                  {/* bar ด้านบน */}
                  <div className="h-1 w-full bg-gradient-to-r from-cyan-400 to-blue-500" />
                  <div className="card-body p-5">
                    <div className="flex justify-between items-start mb-2">
                      <span className="badge badge-outline border-slate-300 text-slate-600 text-xs font-semibold px-3 py-2">
                        {a.category}
                      </span>
                      <span
                        className={`badge border text-xs font-medium px-3 py-2 ${statusInfo.className}`}
                      >
                        {statusInfo.text}
                      </span>
                    </div>

                    <h2 className="card-title text-slate-900 text-lg mb-1">
                      {a.title}
                    </h2>
                    <p className="text-sm text-slate-600 line-clamp-2 min-h-[2.5rem]">
                      {a.description}
                    </p>

                    <div className="mt-3 space-y-1.5 text-sm text-slate-600 bg-slate-50 rounded-xl p-3">
                      <div className="flex items-center gap-2">
                        <span>📅</span>
                        <span className="font-medium">
                          {formatDate(a.date)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>⏰</span>
                        <span>{formatTimeRange(a)}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span>📍</span>
                        <span className="truncate">{a.location}</span>
                      </div>
                    </div>

                    {/* Progress */}
                    <div className="mt-4">
                      <div className="flex justify-between text-xs mb-1 font-semibold text-slate-500">
                        <span>
                          ผู้เข้าร่วม: {a.currentParticipants}/
                          {a.maxParticipants}
                        </span>
                        <span>{Math.round(progressPercent)}%</span>
                      </div>
                      <progress
                        className="progress progress-info w-full h-2"
                        value={a.currentParticipants}
                        max={a.maxParticipants}
                      />
                    </div>

                    <div className="card-actions mt-4">
                      <button
                        type="button"
                        className={`btn w-full rounded-full border-0 text-white ${
                          isJoinDisabled
                            ? 'bg-slate-300 cursor-not-allowed text-slate-600'
                            : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700'
                        }`}
                        disabled={isJoinDisabled}
                        onClick={() => handleClickRegister(a)}
                      >
                        {a.status === 'OPEN'
                          ? 'สมัครเข้าร่วมกิจกรรม'
                          : 'ไม่สามารถสมัครได้'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal สมัคร */}
      <dialog id="register_modal" className="modal">
        <div className="modal-box max-w-lg bg-white border border-slate-200 rounded-2xl shadow-xl p-7">
          <form method="dialog">
            <button
              className="btn btn-sm btn-circle btn-ghost absolute right-4 top-4 text-slate-400 hover:bg-slate-100"
              type="submit"
            >
              ✕
            </button>
          </form>

          <h3 className="font-bold text-2xl mb-2 text-slate-900">
            ยืนยันการสมัครเข้าร่วมกิจกรรม
          </h3>

          {selectedActivity && (
            <p className="mb-3 text-sm text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-200">
              คุณกำลังสมัครกิจกรรม:{' '}
              <span className="font-semibold text-slate-900">
                {selectedActivity.title}
              </span>
              <br />
              <span className="text-xs text-slate-500">
                ระบบจะใช้ชื่อ–อีเมล–เบอร์โทรจากโปรไฟล์ของคุณโดยอัตโนมัติ
              </span>
            </p>
          )}

          {submitError && (
            <div className="alert alert-error mb-3 text-sm rounded-xl">
              <span>{submitError}</span>
            </div>
          )}
          {submitMsg && (
            <div className="alert alert-success mb-3 text-sm rounded-xl">
              <span>{submitMsg}</span>
            </div>
          )}

          {!submitMsg && (
            <form className="space-y-4" onSubmit={handleSubmitRegister}>
              <div className="form-control">
                <label className="label text-slate-700 font-medium">
                  หมายเหตุเพิ่มเติม (ถ้ามี)
                </label>
                <textarea
                  className={`textarea ${inputClass} h-24`}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="เช่น อาหารที่แพ้, ข้อจำกัดด้านสุขภาพ ฯลฯ"
                />
              </div>

              <div className="modal-action mt-6">
                <button
                  type="button"
                  className="btn btn-ghost rounded-full px-5"
                  onClick={closeRegisterModal}
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="btn rounded-full px-7 bg-cyan-600 hover:bg-cyan-700 text-white border-0"
                  disabled={submitting}
                >
                  {submitting ? (
                    <span className="loading loading-spinner" />
                  ) : (
                    'ยืนยันการสมัคร'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}
