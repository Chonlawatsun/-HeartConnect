import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerUser } from '../services/authApi'; 


type ToastType = 'success' | 'error' | 'info';

// ฟังก์ชันช่วยเหลือเพื่อตรวจสอบว่า Error มีโครงสร้างการตอบกลับจาก Axios หรือไม่
interface AxiosError {
  response?: {
    data?: {
      message?: string;
    };
  };
}

function isAxiosError(error: unknown): error is AxiosError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'response' in error &&
    typeof (error as AxiosError).response === 'object' &&
    (error as AxiosError).response !== null
  );
}

export default function UserRegisterPage() {
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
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
      const trimmedName = fullName.trim();
      const trimmedEmail = email.trim();
      const trimmedPhone = phone.trim();
      const trimmedPassword = password.trim();
      const trimmedConfirmPassword = confirmPassword.trim();

      // --- Client-side Validation ---
      if (!trimmedName || !trimmedEmail || !trimmedPhone || !trimmedPassword) {
        setErrorMsg('กรุณากรอกข้อมูลให้ครบถ้วน');
        setLoading(false);
        return;
      }

      if (trimmedPassword !== trimmedConfirmPassword) {
        setErrorMsg('รหัสผ่านไม่ตรงกัน');
        setLoading(false);
        return;
      }

      if (trimmedPassword.length < 6) {
        setErrorMsg('รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร');
        setLoading(false);
        return;
      }
      // ------------------------------------

      //  เชื่อมต่อ API สำหรับสมัครสมาชิกจริง
      await registerUser({
        fullName: trimmedName,
        email: trimmedEmail,
        phone: trimmedPhone,
        password: trimmedPassword,
      });

      showToast('success', 'สมัครสมาชิกสำเร็จ! กำลังเข้าสู่ระบบ...');

      // หากสมัครสำเร็จ นำทางไปหน้า Login
      setTimeout(() => {
        navigate('/user/login', { replace: true });
      }, 1500);
    } catch (err: unknown) { // ✅ เปลี่ยนจาก 'any' เป็น 'unknown'
      console.error('Registration Error:', err);
      
      let serverError = 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง';

      // ใช้ Type Narrowing เพื่อเข้าถึง response.data.message อย่างปลอดภัย
      if (isAxiosError(err)) {
        serverError = err.response?.data?.message || serverError;
      } else if (err instanceof Error) {
        serverError = err.message;
      }
      
      setErrorMsg(serverError);
      showToast('error', 'สมัครสมาชิกไม่สำเร็จ');
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'bg-white border-slate-200 focus:border-cyan-500 focus:outline-none focus:ring-0 text-slate-800 placeholder-slate-400 rounded-xl';

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-50 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-5xl">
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

        <div className="grid gap-10 md:grid-cols-2 items-center">
          {/* Left side: intro / marketing text */}
          <div className="space-y-4 text-center md:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-slate-200 shadow-sm">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold tracking-[0.2em] text-sky-700">
              JOIN OUR COMMUNITY
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 leading-snug">
            สมัครสมาชิก
            <span className="block text-sky-600 text-2xl md:text-3xl mt-1">
              ร่วมเป็นส่วนหนึ่งของชุมชนจิตอาสา
            </span>
          </h1>

          <p className="text-slate-600 text-sm md:text-base max-w-md mx-auto md:mx-0">
            สมัครสมาชิกเพื่อเข้าร่วมกิจกรรมจิตอาสาในชุมชนของคุณ
            ติดตามกิจกรรมที่สมัคร และสร้างผลกระทบเชิงบวกให้กับสังคม
          </p>

          <ul className="mt-4 space-y-2 text-sm text-slate-600 max-w-sm mx-auto md:mx-0">
            <li className="flex items-start gap-2">
              <span className="mt-1 w-2 h-2 rounded-full bg-sky-500" />
              <span>สมัครกิจกรรมได้ทันทีโดยไม่ต้องกรอกข้อมูลซ้ำ</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 w-2 h-2 rounded-full bg-emerald-500" />
              <span>ติดตามกิจกรรมที่สมัครไว้ในโปรไฟล์ของคุณ</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1 w-2 h-2 rounded-full bg-indigo-500" />
              <span>รับการแจ้งเตือนเมื่อมีกิจกรรมใหม่</span>
            </li>
          </ul>
          </div>

          {/* Right side: register card */}
          <div className="card w-full bg-white border border-slate-200 shadow-md rounded-2xl">
            <div className="card-body p-6 md:p-7">
              <h2 className="text-xl font-bold text-slate-900 mb-1">
                สร้างบัญชีผู้ใช้
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                กรอกข้อมูลเพื่อสมัครสมาชิกและเริ่มเข้าร่วมกิจกรรมจิตอาสา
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
                      ชื่อ-นามสกุล <span className="text-red-400">*</span>
                    </span>
                  </label>
                  <input
                    type="text"
                    className={`input w-full ${inputClass}`}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="เช่น สมชาย ใจดี"
                    autoComplete="name"
                  />
                </div>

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
                    placeholder="เช่น example@email.com"
                    autoComplete="email"
                  />
                </div>

                <div className="form-control">
                  <label className="label pb-1">
                    <span className="label-text text-slate-700 text-sm font-medium">
                      เบอร์โทรศัพท์ <span className="text-red-400">*</span>
                    </span>
                  </label>
                  <input
                    type="tel"
                    className={`input w-full ${inputClass}`}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="เช่น 0812345678"
                    autoComplete="tel"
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
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    autoComplete="new-password"
                  />
                </div>

                <div className="form-control">
                  <label className="label pb-1">
                    <span className="label-text text-slate-700 text-sm font-medium">
                      ยืนยันรหัสผ่าน <span className="text-red-400">*</span>
                    </span>
                  </label>
                  <input
                    type="password"
                    className={`input w-full ${inputClass}`}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านอีกครั้ง"
                    autoComplete="new-password"
                  />
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>มีบัญชีอยู่แล้ว?</span>
                  <Link
                    to="/user/login"
                    className="text-sky-600 hover:text-sky-700 font-medium"
                  >
                    เข้าสู่ระบบ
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
                        กำลังสมัครสมาชิก...
                      </>
                    ) : (
                      'สมัครสมาชิก'
                    )}
                  </button>
                </div>
              </form>
            </div>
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