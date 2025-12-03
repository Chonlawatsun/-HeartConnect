import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { loginAdmin } from '../services/authApi';
import { useAppDispatch } from '../store/hooks';
import { setAuth } from '../store/authSlice'; 
import { isAxiosError } from 'axios';

type ToastType = 'success' | 'error' | 'info';

interface BackendError {
  message?: string;
}

export default function LoginPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<
    { type: ToastType; message: string } | null
  >(null);

  const showToast = (type: ToastType, message: string) => {
    setToast({ type, message });
    window.setTimeout(() => setToast(null), 2500);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const trimmedUsername = username.trim();
      const trimmedPassword = password.trim();

      if (!trimmedUsername || !trimmedPassword) {
        setErrorMsg('กรุณากรอกชื่อผู้ใช้และรหัสผ่าน');
        setLoading(false);
        return;
      }

      const { token } = await loginAdmin({
        username: trimmedUsername,
        password: trimmedPassword,
      });

      // ✅ ใช้ setAuth เพื่อบันทึก token และ Role เป็น 'admin'
      dispatch(setAuth({
        token: token,
        userRole: 'admin' // <<-- กำหนด Role ที่ถูกต้อง
      }));

      showToast('success', 'เข้าสู่ระบบสำเร็จ');

      setTimeout(() => {
        navigate('/admin/activities', { replace: true });
      }, 500);
    } catch (err: unknown) {
      console.error(err);

      // ใช้ isAxiosError แบบ type-safe
      if (isAxiosError<BackendError>(err)) {
        const status = err.response?.status;
        const backendMsg = err.response?.data?.message;

        if (status === 400) {
          setErrorMsg(
            backendMsg ?? 'กรุณากรอกชื่อผู้ใช้และรหัสผ่านให้ครบถ้วน',
          );
        } else if (status === 401) {
          setErrorMsg(
            backendMsg ?? 'ชื่อผู้ใช้หรือรหัสผ่านไม่ถูกต้อง',
          );
        } else {
          setErrorMsg(
            backendMsg ?? 'ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้ง',
          );
        }
      } else {
        setErrorMsg('เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ');
      }

      showToast('error', 'เข้าสู่ระบบไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'bg-white border-slate-200 focus:border-cyan-500 focus:outline-none focus:ring-0 text-slate-800 placeholder-slate-400 rounded-xl';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl grid gap-10 md:grid-cols-2 items-center">
        {/* Left side: intro / marketing text */}
        <div className="space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold tracking-[0.2em] text-sky-700">
              ADMIN ACCESS
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-snug">
            เข้าสู่ระบบผู้ดูแล
            <span className="block text-sky-600 text-2xl md:text-3xl mt-1">
              จัดการกิจกรรมจิตอาสาได้จากที่เดียว
            </span>
          </h1>

          <p className="text-slate-600 text-sm md:text-base max-w-md mx-auto md:mx-0">
            ใช้ชื่อผู้ใช้และรหัสผ่านสำหรับผู้ดูแลระบบ
            เพื่อสร้าง แก้ไข และตรวจสอบกิจกรรม
            รวมถึงรายชื่อผู้เข้าร่วมในชุมชนของคุณ
          </p>

          <ul className="mt-4 space-y-2 text-sm text-slate-600 max-w-sm mx-auto md:mx-0">
            <li className="flex items-start gap-2">
              <span className="mt-1 w-2 h-2 rounded-full bg-sky-500" />
              <span>สร้างกิจกรรมใหม่และกำหนดจำนวนผู้เข้าร่วม</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 w-2 h-2 rounded-full bg-emerald-500" />
              <span>อัปเดตสถานะกิจกรรมได้ตลอดเวลา</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 w-2 h-2 rounded-full bg-indigo-500" />
              <span>ตรวจสอบรายชื่อผู้สมัครอย่างเป็นระเบียบ</span>
            </li>
          </ul>
        </div>

        {/* Right side: login card */}
        <div className="card w-full bg-white border border-slate-200 shadow-md rounded-2xl">
          <div className="card-body p-6 md:p-7">
            <h2 className="text-xl font-bold text-slate-900 mb-1">
              เข้าสู่ระบบ Admin
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              กรอกชื่อผู้ใช้และรหัสผ่านที่ได้รับจากผู้ดูแลระบบหลัก
            </p>

            {errorMsg && (
              <div className="alert alert-error mb-3 bg-red-50 border-red-200 text-red-800 rounded-xl text-sm">
                <span>{errorMsg}</span>
              </div>
            )}

            <form className="space-y-4" onSubmit={handleSubmit}>
              <div className="form-control">
                <label className="label pb-1">
                  <span className="label-text text-slate-700 text-sm font-medium">
                    ชื่อผู้ใช้ <span className="text-red-400">*</span>
                  </span>
                </label>
                <input
                  type="text"
                  className={`input w-full ${inputClass}`}
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="เช่น admin"
                  autoComplete="username"
                />
              </div>

              <div className="form-control">
                <label className="label pb-1">
                  <span className="label-text text-slate-700 text-sm font-medium">
                    รหัสผ่าน <span className="text-red-400">*</span>
                  </span>
                </label>
                <input
                  type="password"
                  className={`input w-full ${inputClass}`}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านสำหรับแอดมิน"
                  autoComplete="current-password"
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span className="text-slate-600">ใช้ได้เฉพาะผู้ดูแลที่ได้รับสิทธิ์เท่านั้น</span>
                {/* เพิ่ม Link กลับไปหน้า User Login สำหรับความสะดวก */}
                <Link
                    to="/user/login"
                    className="text-sky-600 hover:text-sky-700 font-medium"
                  >
                    เข้าสู่ระบบผู้ใช้แทน
                </Link>
              </div>

              <div className="pt-2">
                <button
                  className="btn w-full rounded-xl bg-sky-600 border-0 text-white shadow-md hover:bg-sky-700"
                  disabled={loading}
                  type="submit"
                >
                  {loading ? (
                    <>
                      <span className="loading loading-spinner" />
                      กำลังเข้าสู่ระบบ...
                    </>
                  ) : (
                    'เข้าสู่ระบบ'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {toast && (
        <div className="toast toast-end z-50">
          <div
            className={`alert rounded-xl text-white shadow-lg border-0 ${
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