import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mascot } from '../components/common/Mascot';
import {
  getSecurityQuestionForUsername,
  resetPasswordWithSecurityAnswer,
} from '../lib/authService';
import {
  User,
  KeyRound,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  HelpCircle,
} from 'lucide-react';

export default function ForgotPassword() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [username, setUsername] = useState('');
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Step 1: Look up username and fetch security question
  const handleLookupUsername = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const trimmed = username.trim();
    if (!trimmed) {
      setError('กรุณากรอกชื่อผู้ใช้งาน');
      return;
    }

    setLoading(true);
    try {
      const result = await getSecurityQuestionForUsername(trimmed);
      setUsername(result.username);
      setSecurityQuestion(result.question);
      setStep(2);
    } catch (err: any) {
      setError(err.message || 'ไม่พบชื่อผู้ใช้งานนี้ในระบบ');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Verify answer and set new password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!securityAnswer.trim()) {
      setError('กรุณาระบุคำตอบเพื่อความปลอดภัย');
      return;
    }

    if (newPassword.length < 6) {
      setError('รหัสผ่านใหม่ต้องมีความยาวอย่างน้อย 6 ตัวอักษร');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('รหัสผ่านทั้งสองช่องไม่ตรงกัน');
      return;
    }

    setLoading(true);
    try {
      await resetPasswordWithSecurityAnswer({
        username,
        securityAnswer: securityAnswer.trim(),
        newPassword,
      });
      setStep(3);
    } catch (err: any) {
      setError(err.message || 'เกิดข้อผิดพลาดในการเปลี่ยนรหัสผ่าน');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex items-center justify-center px-4 py-12">
      <div className="bg-[#fffefa] border border-[#e2dbce] rounded-3xl shadow-warm-card p-8 w-full max-w-md">
        {/* Step 1: Enter Username */}
        {step === 1 && (
          <div>
            <div className="text-center mb-6 flex flex-col items-center">
              <Mascot size="md" speech="ไม่ต้องกังวลนะ! เดี๋ยวช่วยกู้คืนรหัสผ่านให้" className="mb-2" />
              <h1 className="text-2xl font-black text-stone-900">ลืมรหัสผ่าน</h1>
              <p className="text-stone-500 text-sm mt-1">
                กรอกชื่อผู้ใช้งานของคุณเพื่อเริ่มกระบวนการกู้คืนรหัสผ่าน
              </p>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-2xl mb-4 text-xs sm:text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleLookupUsername} className="space-y-4">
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
                    placeholder="กรอกชื่อผู้ใช้ที่ลงทะเบียนไว้"
                    autoCapitalize="none"
                    autoCorrect="off"
                    className="w-full bg-[#f8f6f0] text-stone-900 pl-11 pr-4 py-3 rounded-2xl border border-[#ded5c4] focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 focus:bg-white text-sm transition"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-stone-950 py-3.5 rounded-2xl font-bold transition shadow-md shadow-amber-500/25 flex items-center justify-center gap-2 text-sm mt-2"
              >
                <span>{loading ? 'กำลังค้นหาบัญชี...' : 'ถัดไป'}</span>
                {!loading && <ArrowRight size={16} />}
              </button>
            </form>

            <div className="text-center mt-6">
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-stone-500 hover:text-stone-800 transition"
              >
                <ArrowLeft size={14} />
                <span>กลับไปหน้าเข้าสู่ระบบ</span>
              </Link>
            </div>
          </div>
        )}

        {/* Step 2: Answer Security Question & Enter New Password */}
        {step === 2 && (
          <div>
            <div className="text-center mb-6 flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-900 flex items-center justify-center mb-2 border border-amber-300">
                <KeyRound size={22} />
              </div>
              <h1 className="text-2xl font-black text-stone-900">ยืนยันตัวตน</h1>
              <p className="text-stone-500 text-xs sm:text-sm mt-1">
                บัญชีผู้ใช้: <span className="font-bold text-stone-800">@{username}</span>
              </p>
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-2.5 rounded-2xl mb-4 text-xs sm:text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="bg-amber-50/70 border border-amber-200 rounded-2xl p-4">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-900 mb-1">
                  <HelpCircle size={14} className="text-amber-700" />
                  <span>คำถามความปลอดภัยของคุณ:</span>
                </div>
                <p className="text-stone-900 font-bold text-sm">{securityQuestion}</p>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1">
                  คำตอบของคุณ <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={securityAnswer}
                  onChange={(e) => setSecurityAnswer(e.target.value)}
                  placeholder="กรอกคำตอบที่ระบุไว้ตอนสมัคร"
                  className="w-full bg-[#f8f6f0] text-stone-900 px-4 py-3 rounded-2xl border border-[#ded5c4] focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 focus:bg-white text-sm transition"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1">
                  รหัสผ่านใหม่ <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="อย่างน้อย 6 ตัวอักษร"
                    className="w-full bg-[#f8f6f0] text-stone-900 pl-11 pr-10 py-3 rounded-2xl border border-[#ded5c4] focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 focus:bg-white text-sm transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-600 mb-1">
                  ยืนยันรหัสผ่านใหม่ <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={18} />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="กรอกรหัสผ่านใหม่อีกครั้ง"
                    className="w-full bg-[#f8f6f0] text-stone-900 pl-11 pr-4 py-3 rounded-2xl border border-[#ded5c4] focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-500 focus:bg-white text-sm transition"
                    required
                  />
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep(1);
                    setError('');
                  }}
                  className="w-1/3 bg-stone-100 hover:bg-stone-200 text-stone-700 py-3 rounded-2xl font-bold transition text-xs sm:text-sm"
                >
                  ย้อนกลับ
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-stone-950 py-3 rounded-2xl font-bold transition shadow-md shadow-amber-500/25 text-xs sm:text-sm"
                >
                  {loading ? 'กำลังบันทึก...' : 'ตั้งรหัสผ่านใหม่'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Step 3: Success */}
        {step === 3 && (
          <div className="text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto mb-4 border border-emerald-200">
              <CheckCircle2 size={36} />
            </div>
            <h2 className="text-2xl font-black text-stone-900 mb-2">เปลี่ยนรหัสผ่านสำเร็จ!</h2>
            <p className="text-stone-500 text-sm mb-6 max-w-xs mx-auto">
              รหัสผ่านสำหรับบัญชี <span className="font-bold text-stone-800">@{username}</span> ได้รับการอัปเดตเรียบร้อยแล้ว
            </p>

            <button
              onClick={() => navigate('/login')}
              className="w-full bg-amber-500 hover:bg-amber-600 text-stone-950 py-3.5 rounded-2xl font-bold transition shadow-md shadow-amber-500/25 flex items-center justify-center gap-2 text-sm"
            >
              <span>ไปที่หน้าเข้าสู่ระบบ</span>
              <ArrowRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
