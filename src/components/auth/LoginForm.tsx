import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mascot } from '../common/Mascot';
import { User, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';

export default function LoginForm() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login, loginWithGoogle, enterGuestMode } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username.trim(), password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await loginWithGoogle();
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'ไม่สามารถเข้าสู่ระบบด้วย Google ได้');
    }
  };

  const handleGuestMode = () => {
    enterGuestMode();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex items-center justify-center px-4 py-12">
      <div className="bg-[#fffefa] border border-[#e2dbce] rounded-3xl shadow-warm-card p-8 w-full max-w-md">
        <div className="text-center mb-6 flex flex-col items-center">
          <Mascot size="md" speech="ยินดีต้อนรับกลับมานะ!" className="mb-2" />
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900">เข้าสู่ระบบ TypeMaster</h1>
          <p className="text-stone-500 text-sm mt-1">ใช้ชื่อผู้ใช้งานและรหัสผ่านเพื่อเข้าใช้งาน</p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-2xl mb-4 text-xs sm:text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1">
              ชื่อผู้ใช้งาน (Username)
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="เช่น somchai99"
                autoCapitalize="none"
                autoCorrect="off"
                className="w-full bg-[#f8f6f0] text-stone-900 pl-11 pr-4 py-3 rounded-2xl border border-[#ded5c4] focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 focus:bg-white text-sm transition"
                required
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-stone-600">
                รหัสผ่าน (Password)
              </label>
              <Link
                to="/forgot-password"
                className="text-xs font-bold text-amber-700 hover:text-amber-800 hover:underline"
              >
                ลืมรหัสผ่าน?
              </Link>
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="กรอกรหัสผ่าน"
                className="w-full bg-[#f8f6f0] text-stone-900 pl-11 pr-11 py-3 rounded-2xl border border-[#ded5c4] focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 focus:bg-white text-sm transition"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-stone-950 py-3.5 rounded-2xl font-bold transition shadow-md shadow-amber-500/25 flex items-center justify-center gap-2 text-sm mt-2"
          >
            <span>{loading ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}</span>
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>

        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-[#ded5c4]"></div>
          <span className="px-4 text-stone-400 text-xs font-semibold">หรือ</span>
          <div className="flex-1 border-t border-[#ded5c4]"></div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleGoogleLogin}
            className="w-full bg-[#fcfbfa] hover:bg-stone-50 border border-[#ded5c4] text-stone-700 py-3 rounded-2xl font-bold transition flex items-center justify-center gap-2.5 text-sm shadow-xs"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            เข้าสู่ระบบด้วย Google
          </button>

          <button
            onClick={handleGuestMode}
            className="w-full bg-[#f4f0e6] hover:bg-[#eae4d5] text-stone-700 py-3 rounded-2xl font-bold transition text-sm shadow-xs"
          >
            🎮 ทดลองเล่นทันที (Guest Mode)
          </button>
        </div>

        <p className="text-center text-stone-500 mt-6 text-xs sm:text-sm">
          ยังไม่มีบัญชี?{' '}
          <Link to="/register" className="text-amber-800 font-bold hover:underline">
            สมัครสมาชิกใหม่
          </Link>
        </p>
      </div>
    </div>
  );
}
