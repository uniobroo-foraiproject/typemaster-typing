import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Mascot } from '../common/Mascot';
import {
  SECURITY_QUESTIONS,
  checkUsernameAvailability,
  validateUsernameFormat,
} from '../../lib/authService';
import {
  User,
  Lock,
  Eye,
  EyeOff,
  HelpCircle,
  KeyRound,
  Check,
  AlertCircle,
  Loader2,
} from 'lucide-react';

export default function RegisterForm() {
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState<string>(SECURITY_QUESTIONS[0]);
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Username validation state
  const [usernameStatus, setUsernameStatus] = useState<{
    checking: boolean;
    available?: boolean;
    message?: string;
  }>({ checking: false });

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Validate username when user finishes typing / leaves input
  const handleUsernameBlur = async () => {
    const trimmed = username.trim();
    if (!trimmed) {
      setUsernameStatus({ checking: false });
      return;
    }

    const format = validateUsernameFormat(trimmed);
    if (!format.valid) {
      setUsernameStatus({ checking: false, available: false, message: format.message });
      return;
    }

    setUsernameStatus({ checking: true });
    try {
      const result = await checkUsernameAvailability(trimmed);
      setUsernameStatus({
        checking: false,
        available: result.available,
        message: result.available ? 'ชื่อนี้สามารถใช้งานได้' : result.message,
      });
    } catch {
      setUsernameStatus({ checking: false });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedUsername = username.trim();
    const format = validateUsernameFormat(trimmedUsername);
    if (!format.valid) {
      setError(format.message || 'ชื่อผู้ใช้ไม่ถูกต้อง');
      return;
    }

    if (password.length < 6) {
      setError('รหัสผ่านต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }

    if (password !== confirmPassword) {
      setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }

    if (!securityAnswer.trim()) {
      setError('กรุณาระบุคำตอบเพื่อความปลอดภัย (สำหรับกู้คืนรหัสผ่าน)');
      return;
    }

    setLoading(true);
    try {
      await register({
        username: trimmedUsername,
        displayName: displayName.trim() || trimmedUsername,
        password,
        securityQuestion,
        securityAnswer: securityAnswer.trim(),
      });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการสมัครสมาชิก กรุณาลองใหม่');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex items-center justify-center px-4 py-12">
      <div className="bg-[#fffefa] border border-[#e2dbce] rounded-3xl shadow-warm-card p-8 w-full max-w-lg">
        <div className="text-center mb-6 flex flex-col items-center">
          <Mascot size="md" speech="มาสร้างบัญชีกันเลย!" className="mb-2" />
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900">สมัครสมาชิก TypeMaster</h1>
          <p className="text-stone-500 text-sm mt-1">ใช้ชื่อและรหัสผ่าน ไม่จำเป็นต้องใช้อีเมล</p>
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-2xl mb-4 text-xs sm:text-sm font-medium">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username with uniqueness check */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-bold text-stone-600">
                ชื่อผู้ใช้งาน (Username) <span className="text-rose-500">*</span>
              </label>
              {usernameStatus.checking && (
                <span className="text-[11px] text-stone-400 flex items-center gap-1">
                  <Loader2 size={12} className="animate-spin" /> กำลังตรวจสอบชื่อ...
                </span>
              )}
              {!usernameStatus.checking && usernameStatus.available === true && (
                <span className="text-[11px] text-emerald-600 font-bold flex items-center gap-1">
                  <Check size={12} /> {usernameStatus.message}
                </span>
              )}
              {!usernameStatus.checking && usernameStatus.available === false && (
                <span className="text-[11px] text-rose-600 font-bold flex items-center gap-1">
                  <AlertCircle size={12} /> {usernameStatus.message}
                </span>
              )}
            </div>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
              <input
                type="text"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setUsernameStatus({ checking: false });
                }}
                onBlur={handleUsernameBlur}
                placeholder="เช่น supertyper99 (อังกฤษ, ตัวเลข, _)"
                autoCapitalize="none"
                autoCorrect="off"
                className={`w-full bg-[#f8f6f0] text-stone-900 pl-11 pr-4 py-3 rounded-2xl border text-sm transition focus:outline-none focus:ring-2 ${
                  usernameStatus.available === true
                    ? 'border-emerald-400 focus:ring-emerald-400/40 focus:bg-white'
                    : usernameStatus.available === false
                    ? 'border-rose-400 focus:ring-rose-400/40 focus:bg-white'
                    : 'border-[#ded5c4] focus:ring-amber-500/40 focus:border-amber-500 focus:bg-white'
                }`}
                required
              />
            </div>
            <p className="text-[11px] text-stone-400 mt-1">ความยาว 3-20 ตัวอักษร สำหรับเข้าสู่ระบบ</p>
          </div>

          {/* Display Name (Optional) */}
          <div>
            <label className="block text-xs font-bold text-stone-600 mb-1">
              ชื่อที่ต้องการให้แสดง (Display Name) <span className="text-stone-400 font-normal">(ไม่บังคับ)</span>
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="จะแสดงบน Leaderboard (หากเว้นว่างจะใช้ Username)"
                className="w-full bg-[#f8f6f0] text-stone-900 pl-11 pr-4 py-3 rounded-2xl border border-[#ded5c4] focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 focus:bg-white text-sm transition"
              />
            </div>
          </div>

          {/* Password & Confirm Password */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">
                รหัสผ่าน <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="อย่างน้อย 6 ตัวอักษร"
                  className="w-full bg-[#f8f6f0] text-stone-900 pl-11 pr-10 py-3 rounded-2xl border border-[#ded5c4] focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 focus:bg-white text-sm transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-600 mb-1">
                ยืนยันรหัสผ่าน <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="กรอกรหัสผ่านซ้ำ"
                  className="w-full bg-[#f8f6f0] text-stone-900 pl-11 pr-4 py-3 rounded-2xl border border-[#ded5c4] focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 focus:bg-white text-sm transition"
                  required
                />
              </div>
            </div>
          </div>

          {/* Security Question & Answer (For Password Recovery) */}
          <div className="bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 space-y-3 mt-4">
            <div className="flex items-center gap-1.5 text-amber-950 font-bold text-xs">
              <KeyRound size={15} className="text-amber-700" />
              <span>ระบบกู้คืนรหัสผ่าน (ใช้เมื่อลืมรหัสผ่าน)</span>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">
                เลือกคำถามเพื่อความปลอดภัย <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <HelpCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 text-amber-700" size={16} />
                <select
                  value={securityQuestion}
                  onChange={(e) => setSecurityQuestion(e.target.value)}
                  className="w-full bg-white text-stone-800 pl-10 pr-4 py-2.5 rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 text-xs font-medium transition cursor-pointer"
                >
                  {SECURITY_QUESTIONS.map((q) => (
                    <option key={q} value={q}>
                      {q}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-stone-600 mb-1">
                คำตอบของคุณ <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={securityAnswer}
                onChange={(e) => setSecurityAnswer(e.target.value)}
                placeholder="กรอกคำตอบที่คุณจะจำได้แม่นยำ"
                className="w-full bg-white text-stone-900 px-3.5 py-2.5 rounded-xl border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 text-xs transition"
                required
              />
              <p className="text-[10px] text-stone-500 mt-1">
                ⚠️ คำตอบนี้จะใช้ยืนยันตัวตนหากคุณลืมรหัสผ่านในอนาคต (โปรดจำคำตอบของคุณไว้ให้ดี)
              </p>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || usernameStatus.available === false}
            className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-stone-950 py-3.5 rounded-2xl font-bold transition shadow-md shadow-amber-500/25 flex items-center justify-center gap-2 text-sm mt-4"
          >
            {loading ? 'กำลังลงทะเบียน...' : 'สมัครสมาชิก'}
          </button>
        </form>

        <p className="text-center text-stone-500 mt-6 text-xs sm:text-sm">
          มีบัญชีอยู่แล้ว?{' '}
          <Link to="/login" className="text-amber-800 font-bold hover:underline">
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </div>
  );
}
