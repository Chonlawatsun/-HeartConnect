// src/pages/UserLoginPage.tsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../store/hooks';
import { setAuth } from '../store/authSlice';
import { loginUser } from '../services/authApi';
import { isAxiosError } from 'axios';

// สำหรับ type error จาก backend
interface BackendError {
  message?: string;
}

const UserLoginPage = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const trimmedEmail = email.trim().toLowerCase();
      const trimmedPassword = password.trim();

      if (!trimmedEmail || !trimmedPassword) {
        setErrorMsg('กรุณากรอกอีเมลและรหัสผ่าน');
        setLoading(false);
        return;
      }

      //  เรียก backend : POST /api/auth/user/login
      const { token } = await loginUser({
        email: trimmedEmail,
        password: trimmedPassword,
      });

      // บันทึก token + role ลง Redux
      dispatch(
        setAuth({
          token,
          userRole: 'user',
        }),
      );

      // ไปหน้าแรกหรือหน้า profile ก็ได้
      navigate('/', { replace: true });
    } catch (err: unknown) {
      console.error(err);

      if (isAxiosError<BackendError>(err)) {
        const status = err.response?.status;
        const backendMsg = err.response?.data?.message;

        if (status === 400) {
          setErrorMsg(
            backendMsg ?? 'กรุณากรอกอีเมลและรหัสผ่านให้ครบถ้วน',
          );
        } else if (status === 401) {
          setErrorMsg(
            backendMsg ?? 'อีเมลหรือรหัสผ่านไม่ถูกต้อง',
          );
        } else {
          setErrorMsg(
            backendMsg ?? 'ไม่สามารถเข้าสู่ระบบได้ กรุณาลองใหม่อีกครั้ง',
          );
        }
      } else {
        setErrorMsg('เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ');
      }
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'bg-white border-slate-200 focus:border-sky-500 focus:outline-none focus:ring-0 text-slate-800 placeholder-slate-400 rounded-xl';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        <div className="card bg-white border border-slate-200 shadow-md rounded-2xl">
          <div className="card-body p-6 md:p-7 space-y-4">
            <div className="space-y-1 text-center">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-sky-600">
                USER LOGIN
              </p>
              <h1 className="text-xl md:text-2xl font-bold text-slate-900">
                เข้าสู่ระบบผู้ใช้
              </h1>
              <p className="text-xs text-slate-500">
                เข้าสู่ระบบเพื่อสมัครเข้าร่วมกิจกรรมจิตอาสา
              </p>
            </div>

            {errorMsg && (
              <div className="alert alert-error bg-red-50 border-red-200 text-red-800 rounded-xl text-sm">
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="form-control">
                <label className="label pb-1">
                  <span className="label-text text-slate-700 text-sm font-medium">
                    อีเมล <span className="text-red-400">*</span>
                  </span>
                </label>
                <input
                  type="email"
                  className={`input w-full ${inputClass}`}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="เช่น praew22@email.com"
                  autoComplete="email"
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
                  placeholder="กรอกรหัสผ่าน"
                  autoComplete="current-password"
                />
              </div>

              <button
                type="submit"
                className="btn w-full rounded-xl bg-sky-600 border-0 text-white shadow-md hover:bg-sky-700"
                disabled={loading}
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
            </form>

            {/* ลิงก์ไปหน้าลงทะเบียนผู้ใช้ */}
            <div className="pt-2 text-center text-xs text-slate-500">
              ยังไม่มีบัญชีผู้ใช้?{' '}
              <button
                type="button"
                className="font-semibold text-sky-600 hover:underline"
                onClick={() => navigate('/user/register')}
              >
                สมัครสมาชิก
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserLoginPage;
