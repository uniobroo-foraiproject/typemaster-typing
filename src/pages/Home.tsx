import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/layout/Navbar';
import { Mascot } from '../components/common/Mascot';
import { BADGES, getLevelInfo, getLocalGamification } from '../lib/gamification';
import { Keyboard, Trophy, Clock, Sparkles, Target, Flame, Award } from 'lucide-react';

export default function Home() {
  const { isGuest } = useAuth();
  const gamification = getLocalGamification();
  const levelInfo = getLevelInfo(gamification.xp);

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 relative overflow-hidden flex flex-col">
      {/* Decorative ambient blurred blobs adding depth */}
      <div className="absolute top-10 left-10 w-72 h-72 bg-amber-200/25 rounded-full blur-3xl pointer-events-none -z-0"></div>
      <div className="absolute top-40 right-10 w-80 h-80 bg-purple-200/20 rounded-full blur-3xl pointer-events-none -z-0"></div>
      <div className="absolute bottom-10 left-1/3 w-96 h-96 bg-rose-200/20 rounded-full blur-3xl pointer-events-none -z-0"></div>

      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 sm:py-12 relative z-10">
        {/* Hero Section with Mascot */}
        <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-12 mb-10 text-center md:text-left max-w-4xl mx-auto">
          {/* Mascot */}
          <div className="relative group flex-shrink-0">
            <div className="absolute -inset-4 bg-gradient-to-r from-amber-300/40 via-purple-300/40 to-pink-300/40 rounded-full blur-2xl opacity-60 group-hover:opacity-90 transition duration-500"></div>
            <Mascot
              size="xl"
              mood="happy"
              speech="สวัสดี! มาฝึกพิมพ์สัมผัสด้วยกันนะ 🎉"
              className="relative z-10"
            />
          </div>

          {/* Hero text */}
          <div className="flex-1">
            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-amber-100/90 text-amber-900 border border-amber-300/80 mb-3.5 shadow-sm">
              <Sparkles size={14} className="text-amber-600 animate-spin" />
              <span>พิมพ์สัมผัสสนุก อบอุ่น สบายตา ไม่ต้องมองแป้น</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-stone-900 tracking-tight leading-tight mb-3">
              เก่งพิมพ์สัมผัสกับ{' '}
              <span className="bg-gradient-to-r from-indigo-700 via-purple-700 to-pink-600 bg-clip-text text-transparent">
                TypeMaster
              </span>
            </h1>
            <p className="text-stone-600 text-base sm:text-lg max-w-xl leading-relaxed">
              ฝึกพิมพ์ดีดภาษาไทยและภาษาอังกฤษ ด้วยคีย์บอร์ดจำลองไฮไลท์นิ้วแบบ Real-time พร้อมเสียงสวิตช์กลไก 4 สไตล์ และโหมดซ่อมจุดอ่อนอัตโนมัติ
            </p>
            {isGuest && (
              <p className="text-amber-900 text-xs font-bold bg-amber-100/80 border border-amber-300/70 inline-block px-3.5 py-1.5 rounded-xl mt-3.5 shadow-xs">
                🎮 โหมดทดลองเล่น — ข้อมูลสถิติจะถูกบันทึกไว้ในเครื่องของคุณ
              </p>
            )}
          </div>
        </div>

        {/* Player Level & Streak Status Strip */}
        {gamification.totalSessions > 0 && (
          <Link
            to="/progress"
            className="max-w-3xl mx-auto mb-10 bg-[#fffefa] hover:border-amber-400 border border-[#e2dbce] rounded-2xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 shadow-warm-card transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-400 text-stone-950 font-black flex items-center justify-center text-sm shadow-xs">
                Lv.{levelInfo.level}
              </div>
              <div>
                <span className="font-bold text-sm text-stone-900 block">{levelInfo.title}</span>
                <span className="text-xs text-stone-500">{gamification.xp} XP สะสม</span>
              </div>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="inline-flex items-center gap-1 text-orange-600 bg-orange-50 px-2.5 py-1 rounded-lg border border-orange-200">
                <Flame size={14} /> {gamification.streak} วันติด
              </span>
              <span className="inline-flex items-center gap-1 text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
                <Award size={14} /> {gamification.unlockedBadges.length}/{BADGES.length} เหรียญ
              </span>
            </div>
          </Link>
        )}

        {/* Language Selection */}
        <div className="mb-12">
          <h2 className="text-stone-800 text-xl font-bold mb-6 text-center flex items-center justify-center gap-2">
            <span>เลือกภาษาที่ต้องการฝึกพิมพ์</span>
          </h2>

          <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
            {/* Thai Card */}
            <Link
              to="/lessons/th"
              className="group bg-[#fffefa] hover:bg-gradient-to-br hover:from-[#fffefa] hover:to-amber-50/40 border-2 border-[#e6dfd1] hover:border-amber-400 rounded-3xl p-8 transition-all duration-300 shadow-warm-card hover:shadow-xl hover:-translate-y-1 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-28 h-28 bg-amber-100/40 rounded-bl-full -z-0 opacity-70"></div>
              <div className="relative z-10 text-center">
                <span className="text-6xl mb-4 block transform group-hover:scale-110 transition-transform duration-200">
                  🇹🇭
                </span>
                <h3 className="text-2xl font-black text-stone-900 mb-2">แป้นภาษาไทย</h3>
                <p className="text-stone-500 text-sm mb-6">
                  15 บทเรียน: แถวนิ้ว, N-Grams, ปุ่ม Shift, สัญลักษณ์ และแพนแกรม
                </p>
                <div className="inline-flex items-center justify-center gap-2 bg-amber-500 hover:bg-amber-600 text-stone-950 font-black px-6 py-3 rounded-2xl text-sm transition shadow-md shadow-amber-500/25 active:translate-y-0.5">
                  <Keyboard size={18} />
                  <span>เริ่มฝึกพิมพ์ไทย</span>
                </div>
              </div>
            </Link>

            {/* English Card */}
            <Link
              to="/lessons/en"
              className="group bg-[#fffefa] hover:bg-gradient-to-br hover:from-[#fffefa] hover:to-indigo-50/40 border-2 border-[#e6dfd1] hover:border-indigo-400 rounded-3xl p-8 transition-all duration-300 shadow-warm-card hover:shadow-xl hover:-translate-y-1 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-28 h-28 bg-indigo-100/40 rounded-bl-full -z-0 opacity-70"></div>
              <div className="relative z-10 text-center">
                <span className="text-6xl mb-4 block transform group-hover:scale-110 transition-transform duration-200">
                  🇬🇧
                </span>
                <h3 className="text-2xl font-black text-stone-900 mb-2">English Keyboard</h3>
                <p className="text-stone-500 text-sm mb-6">
                  15 Lessons: Row Drills, N-Grams, Shift Keys, Symbols & Pangrams
                </p>
                <div className="inline-flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-black px-6 py-3 rounded-2xl text-sm transition shadow-md shadow-indigo-600/25 active:translate-y-0.5">
                  <Keyboard size={18} />
                  <span>Start English</span>
                </div>
              </div>
            </Link>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <Link
            to="/test/th"
            className="bg-[#fffefa] hover:bg-amber-50/60 border border-[#e2dbce] hover:border-amber-300 rounded-2xl p-5 flex items-center gap-3.5 transition shadow-warm-card hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="w-11 h-11 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold shrink-0">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-stone-900 font-bold text-sm">ทดสอบพิมพ์ไทย</p>
              <p className="text-stone-500 text-xs">จับเวลา / คำ / ข้อความเอง</p>
            </div>
          </Link>

          <Link
            to="/test/en"
            className="bg-[#fffefa] hover:bg-emerald-50/60 border border-[#e2dbce] hover:border-emerald-300 rounded-2xl p-5 flex items-center gap-3.5 transition shadow-warm-card hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold shrink-0">
              <Clock size={22} />
            </div>
            <div>
              <p className="text-stone-900 font-bold text-sm">English Test</p>
              <p className="text-stone-500 text-xs">Timed / Words / Custom</p>
            </div>
          </Link>

          <Link
            to="/smart-drill/th"
            className="bg-[#fffefa] hover:bg-rose-50/60 border border-[#e2dbce] hover:border-rose-300 rounded-2xl p-5 flex items-center gap-3.5 transition shadow-warm-card hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="w-11 h-11 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold shrink-0">
              <Target size={22} />
            </div>
            <div>
              <p className="text-stone-900 font-bold text-sm">ซ่อมจุดอ่อน (Smart)</p>
              <p className="text-stone-500 text-xs">ฝึกปุ่มที่พิมพ์ผิดบ่อย</p>
            </div>
          </Link>

          <Link
            to="/leaderboard"
            className="bg-[#fffefa] hover:bg-purple-50/60 border border-[#e2dbce] hover:border-purple-300 rounded-2xl p-5 flex items-center gap-3.5 transition shadow-warm-card hover:shadow-md hover:-translate-y-0.5"
          >
            <div className="w-11 h-11 rounded-xl bg-purple-100 text-purple-800 flex items-center justify-center font-bold shrink-0">
              <Trophy size={22} />
            </div>
            <div>
              <p className="text-stone-900 font-bold text-sm">อันดับผู้นำ</p>
              <p className="text-stone-500 text-xs">ดูสถิติ WPM สูงสุด</p>
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
