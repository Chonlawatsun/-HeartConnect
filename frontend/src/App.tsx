// src/App.tsx
import { useEffect, type ReactNode } from 'react';
import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from 'react-router-dom';
import ActivitiesPage from './pages/ActivitiesPage';
import AdminActivitiesPage from './pages/AdminActivitiesPage';
import LoginPage from './pages/LoginPage';
import UserRegisterPage from './pages/UserRegisterPage';
import UserLoginPage from './pages/UserLoginPage';
import MyProfilePage from './pages/MyProfilePage';
import AdminProfilePage from './pages/AdminProfilePage';
import { useAppSelector, useAppDispatch } from './store/hooks';
import { logout } from './store/authSlice';
import type { RootState } from './store/store';
import { fetchActivities } from './store/activitiesSlice';
import type { Activity } from './types/activity';


// --- Icons (SVG) ---
const HeartIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-7 w-7 text-rose-500"
    viewBox="0 0 24 24"
    stroke="currentColor"
  >
    <defs>
      <linearGradient id="heart-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#fb7185" />
        <stop offset="100%" stopColor="#ec4899" />
      </linearGradient>
    </defs>
    <path
      fill="url(#heart-gradient)"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.5"
      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
    />
  </svg>
);

const ListIcon = () => (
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

const LogInIcon = () => (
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
      d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
    />
  </svg>
);

const LogOutIcon = () => (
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
      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1"
    />
  </svg>
);

const UserIcon = () => (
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
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
    />
  </svg>
);

function Navbar() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const location = useLocation();

  const { token, userRole } = useAppSelector(
    (state: RootState) => state.auth
  );

  const isLoggedIn = !!token;
  const isAdmin = userRole === 'admin';

  const handleLogout = () => {
    dispatch(logout());
    navigate('/', { replace: true });
  };

  // เช็คว่า link ไหน active
  const getLinkClass = (path: string) =>
    [
      'btn btn-sm rounded-full border-0 px-4 gap-2 transition-all duration-300',
      'bg-white/0 text-slate-600 hover:bg-white hover:text-cyan-700 hover:-translate-y-[1px]',
      location.pathname === path
        ? 'bg-white text-cyan-700 font-semibold shadow-sm shadow-cyan-100'
        : '',
    ].join(' ');

  return (
    <div className="sticky top-0 z-50">
      <div className="bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm">
        <div className="navbar max-w-7xl mx-auto px-4">
          <div className="flex-1">
            <Link
              to="/"
              className="flex items-center gap-2 px-0 text-xl normal-case hover:text-cyan-700 transition-colors"
            >
              <div className="relative flex items-center justify-center">
                {/* คลื่นวงกลมชั้นนอก */}
                <span className="absolute inline-flex h-12 w-12 rounded-full bg-rose-300/30 animate-ping" />
                {/* คลื่นวงกลมชั้นใน (ดีเลย์นิดนึง) */}
                <span className="absolute inline-flex h-9 w-9 rounded-full bg-rose-300/20 animate-ping [animation-delay:200ms]" />
                {/* หัวใจด้านใน + effect เต้น */}
                <div className="relative flex items-center justify-center rounded-full bg-white shadow-md w-9 h-9 animate-heartbeat">
                  <HeartIcon />
                </div>
              </div>


              <span className="font-extrabold text-slate-800">
                HeartConnect
              </span>
            </Link>
          </div>

          <div className="flex-none gap-3 items-center">
            {/* Desktop Menu */}
            <div className="hidden md:flex items-center gap-2 bg-slate-50/80 px-2 py-1 rounded-full border border-slate-200 shadow-sm">
              <Link to="/activities" className={getLinkClass('/activities')}>
                <ListIcon />{' '}
                <span className="hidden sm:inline">กิจกรรมทั้งหมด</span>
              </Link>
              {isAdmin && (
                <Link
                  to="/admin/activities"
                  className={getLinkClass('/admin/activities')}
                >
                  <ShieldIcon />{' '}
                  <span className="hidden sm:inline">จัดการ (Admin)</span>
                </Link>
              )}
            </div>

            {/* เส้นแบ่งเล็ก ๆ */}
            <div className="w-px h-7 bg-slate-200 hidden md:block" />

            {/* Auth Section */}
            {isLoggedIn ? (
              <div className="flex items-center gap-3 bg-white px-3 py-1.5 rounded-full border border-slate-200 shadow-sm">
                {isAdmin ? (
                  <>
                    <Link
                      to="/admin/profile"
                      className="btn btn-xs rounded-full border-0 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 gap-1"
                    >
                      <ShieldIcon />
                      <span className="hidden sm:inline">โปรไฟล์ Admin</span>
                    </Link>
                    <span className="badge badge-sm bg-emerald-500 border-0 text-white font-medium">
                      Admin
                    </span>
                  </>
                ) : (
                  <Link
                    to="/profile"
                    className="btn btn-xs rounded-full border-0 bg-sky-50 hover:bg-sky-100 text-sky-700 gap-1"
                  >
                    <UserIcon />
                    <span className="hidden sm:inline">โปรไฟล์ของฉัน</span>
                  </Link>
                )}
                <button
                  type="button"
                  className="btn btn-xs btn-circle btn-ghost text-slate-500 hover:bg-rose-100 hover:text-rose-500 transition-colors"
                  onClick={handleLogout}
                  title="ออกจากระบบ"
                >
                  <LogOutIcon />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/register"
                  className="btn btn-sm btn-ghost border border-slate-200 text-slate-700 hover:bg-slate-50 rounded-full px-4 transition-all"
                >
                  สมัครสมาชิก
                </Link>
                <Link
                  to="/user/login"
                  className="btn btn-sm bg-sky-600 border-0 text-white shadow hover:bg-sky-700 rounded-full px-5 transition-all"
                >
                  <LogInIcon /> เข้าสู่ระบบ
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function HomePage() {
  const dispatch = useAppDispatch();
  const { items: activities, loading } = useAppSelector(
    (state: RootState) => state.activities,
  );

  // ดึง activities จาก backend ผ่าน Redux แค่ตอนยังไม่มีข้อมูล
  useEffect(() => {
    if (activities.length === 0 && !loading) {
      dispatch(fetchActivities());
    }
  }, [dispatch, activities.length, loading]);

  // --- Helper สถิติต่าง ๆ ---
  const totalActivities = activities.length;
  const openActivities = activities.filter((a) => a.status === 'OPEN').length;
  const totalVolunteers = activities.reduce(
    (sum, a) => sum + (a.currentParticipants ?? 0),
    0,
  );

  // --- Helper สำหรับ "ภาพรวมกิจกรรมวันนี้" ---
  const todayKey = new Date().toISOString().slice(0, 10);

  const activitiesWithDate: Activity[] = activities.filter(
    (a) => !!a.date,
  ) as Activity[];

  const sortedByDate = [...activitiesWithDate].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
  );

  const todayActivities = sortedByDate.filter(
    (a) => a.date.slice(0, 10) === todayKey,
  );

  const overviewList =
    todayActivities.length > 0
      ? todayActivities.slice(0, 3)
      : sortedByDate.slice(0, 3);

  const overviewTitle =
    todayActivities.length > 0
      ? 'ภาพรวมกิจกรรมวันนี้'
      : 'กิจกรรมที่ใกล้จะถึง';

  const overviewSubtitle =
    todayActivities.length > 0
      ? 'กิจกรรมที่จัดขึ้นในวันนี้จากข้อมูลจริงในระบบ'
      : 'แสดงกิจกรรมที่กำลังจะจัดตามลำดับเวลา';

  const formatOverviewLine = (a: Activity) => {
    const d = new Date(a.date);
    const datePart = d.toLocaleDateString('th-TH', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
    });
    const timePart = a.startTime ? `${a.startTime} น.` : 'เวลาไม่ระบุ';
    return `${datePart} · ${timePart} · ${a.location}`;
  };

  const getOverviewBadge = (a: Activity) => {
    const ratio =
      a.maxParticipants > 0
        ? a.currentParticipants / a.maxParticipants
        : 0;

    if (a.status !== 'OPEN') {
      return {
        text: 'ปิดรับสมัคร',
        className:
          'badge badge-xs bg-slate-100 text-slate-500 border-slate-200',
      };
    }

    if (ratio >= 1) {
      return {
        text: 'เต็มแล้ว',
        className:
          'badge badge-xs bg-amber-50 text-amber-700 border-amber-100',
      };
    }

    if (ratio >= 0.7) {
      return {
        text: 'ใกล้เต็ม',
        className:
          'badge badge-xs bg-orange-50 text-orange-700 border-orange-100',
      };
    }

    return {
      text: 'เปิดอยู่',
      className:
        'badge badge-xs bg-emerald-50 text-emerald-700 border-emerald-100',
    };
  };

  // ---------- 🔥 รูปกิจกรรมที่ผ่านมาแบบ "ระบบจริง" ----------
  // pastActivities = ใช้ข้อมูลจาก activities จริง
  const now = new Date();

  const pastActivities = activitiesWithDate
    .filter((a) => new Date(a.date).getTime() < now.getTime())
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 6); // โชว์ล่าสุดไม่เกิน 6 กิจกรรม

  // ฟังก์ชันเลือกภาพปกของกิจกรรม
 const getCoverImage = (a: Activity, index: number) => {
  // ถ้ามี imageUrl จากฐานข้อมูล ใช้อันนั้นเลย
  if (a.imageUrl && a.imageUrl.trim() !== '') {
    return a.imageUrl;
  }

  // fallback: ถ้าไม่มีรูปจากระบบ ใช้รูป default ตามหมวดหมู่
  const base = '/images/activities'; // หรือ '/uploads' ถ้าคุณเก็บไฟล์ในโฟลเดอร์นี้

  switch (a.category) {
    case 'ENVIRONMENT':
      return `${base}/environment-${(index % 3) + 1}.jpg`;
    case 'EDUCATION':
      return `${base}/education-${(index % 3) + 1}.jpg`;
    case 'COMMUNITY':
      return `${base}/community-${(index % 3) + 1}.jpg`;
    case 'HEALTH':
      return `${base}/health-${(index % 3) + 1}.jpg`;
    default:
      return `${base}/other-${(index % 3) + 1}.jpg`;
  }
};



  const cardClass =
    'card bg-white border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-[2px] transition-all duration-200 rounded-2xl';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 py-10 space-y-12">
        {/* HERO SECTION: 2 คอลัมน์ */}
        <section className="grid gap-10 md:grid-cols-2 items-center">
          {/* ซ้าย: ข้อความ + ปุ่ม */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 shadow-sm">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                COMMUNITY VOLUNTEER PLATFORM
              </span>
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 leading-tight">
                ระบบกิจกรรมจิตอาสา
                <br className="hidden md:block" /> เชื่อมใจคนในชุมชน
              </h1>
              <p className="text-base md:text-lg text-slate-600">
                รวมกิจกรรมจิตอาสาในพื้นที่เดียว
                ให้คนในชุมชนค้นหากิจกรรมที่สนใจ สมัครเข้าร่วม
                และติดตามข้อมูลได้สะดวกบนระบบออนไลน์
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to="/activities"
                className="btn bg-sky-600 hover:bg-sky-700 border-0 text-white rounded-full px-6"
              >
                ดูกิจกรรมทั้งหมด
              </Link>
              <Link
                to="/admin/activities"
                className="btn btn-ghost rounded-full border-slate-200 text-slate-700"
              >
                สำหรับผู้ดูแลระบบ
              </Link>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-slate-500">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                <span>จัดการกิจกรรมได้จากที่เดียว</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-sky-400" />
                <span>รองรับการค้นหาและกรองข้อมูล</span>
              </div>
            </div>
          </div>

          {/* ขวา: การ์ดภาพรวม + ตัวเลขสรุป */}
          <div className="space-y-4">
            {/* การ์ดภาพรวมกิจกรรมวันนี้ / กิจกรรมที่ใกล้จะถึง */}
            <div className={cardClass}>
              <div className="card-body p-5 space-y-4">
                <h2 className="text-sm font-semibold text-slate-700 flex items-center justify-between">
                  {overviewTitle}
                  <span className="text-[11px] text-slate-400">
                    {overviewSubtitle}
                  </span>
                </h2>

                {loading && activities.length === 0 && (
                  <div className="space-y-3 animate-pulse">
                    <div className="h-4 bg-slate-100 rounded-lg" />
                    <div className="h-4 bg-slate-100 rounded-lg w-5/6" />
                    <div className="h-4 bg-slate-100 rounded-lg w-4/6" />
                  </div>
                )}

                {!loading && overviewList.length === 0 && (
                  <div className="text-sm text-slate-500 py-4">
                    ยังไม่มีกิจกรรมในระบบ
                  </div>
                )}

                {!loading && overviewList.length > 0 && (
                  <div className="space-y-2">
                    {overviewList.map((a) => {
                      const badge = getOverviewBadge(a);
                      return (
                        <div
                          key={a._id}
                          className="flex items-start gap-3 rounded-xl px-2 py-2 hover:bg-slate-50 transition-colors"
                        >
                          <div className="mt-1 h-8 w-8 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center text-[10px] font-semibold text-center px-1">
                            {a.category === 'ENVIRONMENT'
                              ? 'สิ่งแวดล้อม'
                              : a.category === 'EDUCATION'
                              ? 'การศึกษา'
                              : a.category === 'COMMUNITY'
                              ? 'ชุมชน'
                              : a.category === 'HEALTH'
                              ? 'สุขภาพ'
                              : 'อื่นๆ'}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm font-semibold text-slate-800 line-clamp-1">
                              {a.title}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              {formatOverviewLine(a)}
                            </p>
                          </div>
                          <span className={badge.className}>{badge.text}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* ตัวเลขสรุป (ใช้ข้อมูลจริง) */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-white border border-slate-100 rounded-2xl px-3 py-3 text-center">
                <p className="text-xs text-slate-500">กิจกรรมทั้งหมด</p>
                <p className="text-lg font-bold text-slate-900">
                  {loading ? '…' : totalActivities}
                </p>
              </div>
              <div className="bg-white border border-slate-100 rounded-2xl px-3 py-3 text-center">
                <p className="text-xs text-slate-500">เปิดรับสมัคร</p>
                <p className="text-lg font-bold text-emerald-600">
                  {loading ? '…' : openActivities}
                </p>
              </div>
              <div className="bg-white border border-slate-100 rounded-2xl px-3 py-3 text-center">
                <p className="text-xs text-slate-500">
                  อาสาสมัครที่สมัครแล้ว
                </p>
                <p className="text-lg font-bold text-sky-600">
                  {loading ? '…' : totalVolunteers}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FEATURE CARDS: 3 กล่องด้านล่าง */}
        <section className="grid gap-6 md:grid-cols-3">
          {/* Card 1 */}
          <div className={cardClass}>
            <div className="card-body items-start text-left">
              <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center mb-3">
                <ListIcon />
              </div>
              <h2 className="card-title text-slate-800 text-lg">
                ค้นหากิจกรรมง่าย
              </h2>
              <p className="text-slate-600 text-sm">
                ดูตารางกิจกรรมทั้งหมด พร้อมตัวกรองตามหมวดหมู่ วันที่ และสถานที่
                เพื่อลดเวลาค้นหา
              </p>
              <div className="card-actions justify-start mt-4">
                <Link
                  to="/activities"
                  className="btn btn-sm bg-cyan-50 hover:bg-cyan-100 text-cyan-800 border border-cyan-100 rounded-full"
                >
                  เปิดหน้ากิจกรรม
                </Link>
              </div>
            </div>
          </div>

          {/* Card 2 */}
          <div className={cardClass}>
            <div className="card-body items-start text-left">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-6 w-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z"
                  />
                </svg>
              </div>
              <h2 className="card-title text-slate-800 text-lg">
                สมัครออนไลน์สะดวก
              </h2>
              <p className="text-slate-600 text-sm">
                กรอกแบบฟอร์มสั้น ๆ เพื่อเข้าร่วมกิจกรรม
                พร้อมระบบแจ้งเตือนเมื่อสมัครสำเร็จ
              </p>
              <div className="card-actions justify-start mt-4">
                <Link
                  to="/activities"
                  className="btn btn-sm bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-100 rounded-full"
                >
                  เริ่มสมัคร
                </Link>
              </div>
            </div>
          </div>

          {/* Card 3 */}
          <div className={cardClass}>
            <div className="card-body items-start text-left">
              <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center mb-3">
                <ShieldIcon />
              </div>
              <h2 className="card-title text-slate-800 text-lg">
                เครื่องมือสำหรับ Admin
              </h2>
              <p className="text-slate-600 text-sm">
                เพิ่ม แก้ไข ลบกิจกรรม และดูรายชื่อผู้สมัคร
                พร้อมปรับสถานะกิจกรรมได้จากหน้าเดียว
              </p>
              <div className="card-actions justify-start mt-4">
                <Link
                  to="/admin/activities"
                  className="btn btn-sm btn-outline rounded-full border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300"
                >
                  เข้าหน้า Admin
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* 🔥 SECTION: รูปภาพกิจกรรมที่ผ่านมา (ใช้ข้อมูลจริง) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                รูปกิจกรรมที่ผ่านมา
              </h2>
              <p className="text-sm text-slate-500">
                แสดงจากกิจกรรมที่จัดเสร็จแล้วในระบบ (วันที่ผ่านมาแล้ว)
              </p>
            </div>
            {!loading && (
              <span className="text-xs text-slate-400">
                ทั้งหมด {pastActivities.length} กิจกรรมที่แสดงในส่วนนี้
              </span>
            )}
          </div>

          {loading && pastActivities.length === 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 animate-pulse">
              <div className="h-40 bg-slate-100 rounded-2xl" />
              <div className="h-40 bg-slate-100 rounded-2xl hidden sm:block" />
              <div className="h-40 bg-slate-100 rounded-2xl hidden md:block" />
            </div>
          ) : pastActivities.length === 0 ? (
            <div className="text-sm text-slate-500 bg-white border border-dashed border-slate-300 rounded-2xl px-4 py-6 text-center">
              ยังไม่มีกิจกรรมที่จัดเสร็จแล้วในระบบ
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
              {pastActivities.map((a, index) => (
                <article
                  key={a._id}
                  className="group rounded-2xl overflow-hidden bg-white border border-slate-100 shadow-sm hover:shadow-md hover:-translate-y-[2px] transition-all duration-200"
                >
                  <div className="relative aspect-video overflow-hidden">
                    <img
                      src={getCoverImage(a, index)}
                      alt={a.title}
                      className="w-full h-full object-cover group-hover:scale-105 group-hover:brightness-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/10 to-transparent opacity-80" />
                    <div className="absolute bottom-2 left-3 right-3 text-white">
                      <h3 className="text-sm font-semibold line-clamp-2 drop-shadow">
                        {a.title}
                      </h3>
                      <p className="text-[11px] opacity-90">
                        {a.location}{' '}
                        ·{' '}
                        {new Date(a.date).toLocaleDateString('th-TH', {
                          month: 'short',
                          year: 'numeric',
                        })}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}



// ใช้ Redux auth
function RequireAuth({ children }: { children: ReactNode }) {
  const token = useAppSelector((state: RootState) => state.auth.token);
  if (!token) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white/80 backdrop-blur-md mt-8">
      <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs sm:text-sm text-slate-500">
        <div>
          © {new Date().getFullYear()} HeartConnect · ระบบจัดการกิจกรรมจิตอาสา
        </div>
        <div className="text-slate-600">
          BY :  <span className="font-semibold">Chonlawat Nguensub</span> · มหาวิทยาลัยกรุงเทพ
        </div>
      </div>
    </footer>
  );
}

function App() {
  return (
    // พื้นหลังรวมของแอปโทนเรียบ
    <div className="min-h-screen bg-slate-100 text-slate-800 flex flex-col">
      <Navbar />

      {/* ส่วนเนื้อหาหลักของแต่ละหน้า */}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/activities" element={<ActivitiesPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<UserRegisterPage />} />
          <Route path="/user/login" element={<UserLoginPage />} />
          <Route path="/my-profile" element={<MyProfilePage />} />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <MyProfilePage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/activities"
            element={
              <RequireAuth>
                <AdminActivitiesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/admin/profile"
            element={
              <RequireAuth>
                <AdminProfilePage />
              </RequireAuth>
            }
          />
        </Routes>
      </main>

      {/* Footer อยู่ล่างสุดของหน้าจอ */}
      <Footer />
    </div>
  );
}



export default App;
