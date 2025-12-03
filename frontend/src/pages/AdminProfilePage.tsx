// src/pages/AdminProfilePage.tsx
import { Link } from 'react-router-dom';

// --- Icons ---
const ShieldIcon = () => (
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
      d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
    />
  </svg>
);

const ActivityIcon = () => (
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
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
    />
  </svg>
);

const UserGroupIcon = () => (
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
      d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
    />
  </svg>
);

// Placeholder data - จะแทนที่ด้วยข้อมูลจริงจาก API
const placeholderAdmin = {
  username: 'admin',
  email: 'admin@heartconnect.com',
  role: 'Administrator',
};

const placeholderStats = {
  totalActivities: 15,
  totalRegistrations: 128,
  openActivities: 8,
  finishedActivities: 7,
};

export default function AdminProfilePage() {
  // TODO: ดึงข้อมูล admin และสถิติจาก API
  const admin = placeholderAdmin;
  const stats = placeholderStats;

  const cardClass =
    'card bg-white border border-slate-200 shadow-sm rounded-2xl';

  const statCardClass =
    'bg-white border border-slate-200 rounded-2xl px-4 py-4 text-center';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-10">
        {/* Back to Home Button */}
        <div className="mb-6">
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
            โปรไฟล์ผู้ดูแลระบบ
          </h1>
          <p className="mt-2 text-slate-600">
            ข้อมูลผู้ดูแลระบบและสถิติการจัดการกิจกรรม
          </p>
        </header>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Left: Admin Info */}
          <div className="md:col-span-1">
            <div className={cardClass}>
              <div className="card-body p-6">
                <div className="flex flex-col items-center text-center space-y-4">
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-rose-400 to-pink-500 flex items-center justify-center text-white">
                    <ShieldIcon />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-slate-900">
                      {admin.username}
                    </h2>
                    <p className="text-sm text-slate-500 mt-1">{admin.email}</p>
                    <span className="badge badge-sm bg-emerald-500 border-0 text-white mt-2">
                      {admin.role}
                    </span>
                  </div>
                </div>

                <div className="divider my-4" />

                <div className="space-y-3 text-sm">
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
                        d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                      />
                    </svg>
                    <span className="text-slate-600">{admin.username}</span>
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
                    <span className="text-slate-600">{admin.email}</span>
                  </div>
                </div>

                <div className="divider my-4" />

                <Link
                  to="/admin/activities"
                  className="btn btn-sm w-full bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-full"
                >
                  จัดการกิจกรรม
                </Link>
              </div>
            </div>
          </div>

          {/* Right: Statistics */}
          <div className="md:col-span-2 space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className={statCardClass}>
                <div className="flex items-center justify-center mb-2">
                  <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
                    <ActivityIcon />
                  </div>
                </div>
                <p className="text-xs text-slate-500 mb-1">กิจกรรมทั้งหมด</p>
                <p className="text-2xl font-bold text-slate-900">
                  {stats.totalActivities}
                </p>
              </div>

              <div className={statCardClass}>
                <div className="flex items-center justify-center mb-2">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                    <UserGroupIcon />
                  </div>
                </div>
                <p className="text-xs text-slate-500 mb-1">
                  ผู้สมัครทั้งหมด
                </p>
                <p className="text-2xl font-bold text-slate-900">
                  {stats.totalRegistrations}
                </p>
              </div>

              <div className={statCardClass}>
                <div className="flex items-center justify-center mb-2">
                  <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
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
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mb-1">เปิดรับสมัคร</p>
                <p className="text-2xl font-bold text-emerald-600">
                  {stats.openActivities}
                </p>
              </div>

              <div className={statCardClass}>
                <div className="flex items-center justify-center mb-2">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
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
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  </div>
                </div>
                <p className="text-xs text-slate-500 mb-1">จบกิจกรรมแล้ว</p>
                <p className="text-2xl font-bold text-amber-600">
                  {stats.finishedActivities}
                </p>
              </div>
            </div>

            {/* Quick Actions */}
            <div className={cardClass}>
              <div className="card-body p-6">
                <h2 className="text-lg font-bold text-slate-900 mb-4">
                  การจัดการ
                </h2>
                <div className="grid gap-3">
                  <Link
                    to="/admin/activities"
                    className="btn btn-sm w-full bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 rounded-full justify-start"
                  >
                    <ActivityIcon />
                    จัดการกิจกรรมทั้งหมด
                  </Link>
                  <button
                    className="btn btn-sm w-full bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-full justify-start"
                    disabled
                  >
                    <UserGroupIcon />
                    ดูรายชื่อผู้สมัครทั้งหมด
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

