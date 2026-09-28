import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { Mascot } from '../components/common/Mascot';
import type { TestResult } from '../types';
import { Trophy, RotateCcw, BarChart3, AlertCircle, Award, CheckCircle2 } from 'lucide-react';

export default function TestResultPage() {
  const navigate = useNavigate();

  const result: TestResult | null = useMemo(() => {
    try {
      const raw = sessionStorage.getItem('typemaster_latest_result');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const tier = useMemo(() => {
    if (!result) return null;
    const { wpm } = result;
    if (wpm >= 80) return { label: 'ระดับเซียน (Master)', color: 'text-amber-900', bg: 'bg-amber-100 border-amber-300', icon: '👑', speech: 'โอ้โห! เร็วระดับเซียนเลย! 👑' };
    if (wpm >= 60) return { label: 'เร็วมาก (Fast)', color: 'text-indigo-900', bg: 'bg-indigo-100 border-indigo-300', icon: '⚡', speech: 'เร็วสุดยอดมาก! ฝึกต่ออีกนิดนะ ⚡' };
    if (wpm >= 40) return { label: 'คล่องแคล่ว (Good)', color: 'text-emerald-900', bg: 'bg-emerald-100 border-emerald-300', icon: '👍', speech: 'เยี่ยมมากครับ พิมพ์คล่องแล้ว! 👍' };
    if (wpm >= 25) return { label: 'ระดับปานกลาง (Moderate)', color: 'text-amber-900', bg: 'bg-amber-100 border-amber-300', icon: '🌱', speech: 'ทำได้ดีแล้วนะ ค่อยๆ เพิ่มความเร็วนะ 🌱' };
    return { label: 'เริ่มต้นฝึกฝน (Beginner)', color: 'text-purple-900', bg: 'bg-purple-100 border-purple-300', icon: '🐣', speech: 'ก้าวแรกยอดเยี่ยมมาก สู้ต่อไปนะ! 🐣' };
  }, [result]);

  const sortedErrors = useMemo(() => {
    if (!result?.errorMap) return [];
    return Object.entries(result.errorMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [result]);

  if (!result) {
    return (
      <div className="min-h-screen bg-warm-canvas text-stone-800 flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-4">
          <Mascot size="lg" speech="ไม่พบผลการทดสอบล่าสุด มาลองพิมพ์กันเถอะ!" className="mb-4" />
          <Link
            to="/test/th"
            className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-black px-6 py-3.5 rounded-2xl transition shadow-md shadow-amber-500/25 active:translate-y-0.5"
          >
            เริ่มทดสอบพิมพ์
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 sm:py-10 flex flex-col gap-6">
        {/* Header Hero with Mascot */}
        <div className="text-center flex flex-col items-center">
          <Mascot
            size="lg"
            speech={tier?.speech}
            className="mb-2"
          />

          <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold border mb-2 shadow-xs ${tier?.bg} ${tier?.color}`}>
            <Award size={16} />
            <span>{tier?.icon} {tier?.label}</span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-black text-stone-900">
            ผลการทดสอบการพิมพ์
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            ภาษา: {result.lang === 'th' ? 'ภาษาไทย 🇹🇭' : 'English 🇬🇧'} | ระยะเวลา {result.duration} วินาที
          </p>
        </div>

        {/* Primary Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {/* WPM */}
          <div className="bg-[#fffefa] border-2 border-[#e2dbce] rounded-3xl p-6 text-center col-span-2 sm:col-span-1 shadow-warm-card">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">ความเร็ว (Speed)</span>
            <span className="text-5xl font-black text-indigo-700 block tracking-tight">
              {result.wpm}
            </span>
            <span className="text-xs font-bold text-indigo-500 mt-1 block">WPM (คำต่อนาที)</span>
          </div>

          {/* Accuracy */}
          <div className="bg-[#fffefa] border-2 border-[#e2dbce] rounded-3xl p-6 text-center shadow-warm-card">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">ความแม่นยำ</span>
            <span className="text-5xl font-black text-emerald-700 block tracking-tight">
              {result.accuracy}%
            </span>
            <span className="text-xs font-bold text-emerald-600 mt-1 block">
              {result.accuracy >= 95 ? 'แม่นยำยอดเยี่ยม!' : 'ฝึกความนิ่งเพิ่มขึ้น'}
            </span>
          </div>

          {/* Duration */}
          <div className="bg-[#fffefa] border-2 border-[#e2dbce] rounded-3xl p-6 text-center shadow-warm-card">
            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider block mb-1">ระยะเวลา</span>
            <span className="text-5xl font-black text-amber-600 block tracking-tight">
              {result.duration}
            </span>
            <span className="text-xs font-bold text-amber-700 mt-1 block">วินาที</span>
          </div>
        </div>

        {/* Error analysis / Weak keys */}
        {sortedErrors.length > 0 ? (
          <div className="bg-[#fffefa] border border-rose-200 rounded-3xl p-6 shadow-warm-card">
            <div className="flex items-center gap-2 mb-2 text-rose-700">
              <AlertCircle size={20} />
              <h3 className="font-bold text-base">ตัวอักษรที่พิมพ์ผิดบ่อย (ควรฝึกซ้ำ)</h3>
            </div>
            <p className="text-xs text-stone-500 mb-4">
              การเน้นฝึกแป้นพิมพ์เหล่านี้ซ้ำๆ จะช่วยให้คุณพิมพ์ได้คล่องและต่อเนื่องขึ้น:
            </p>
            <div className="flex flex-wrap gap-2.5">
              {sortedErrors.map(([char, count]) => (
                <div
                  key={char}
                  className="bg-rose-50 border border-rose-200 rounded-2xl px-3.5 py-2 flex items-center gap-2.5 shadow-xs"
                >
                  <span className="font-black text-rose-700 text-lg font-thai-reader">
                    {char === ' ' ? 'Space' : char}
                  </span>
                  <span className="text-xs text-rose-800 bg-white px-2 py-0.5 rounded-lg font-bold border border-rose-200">
                    ผิด {count} ครั้ง
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-emerald-50 border border-emerald-200 rounded-3xl p-5 flex items-center gap-3.5 text-emerald-900 shadow-warm-card">
            <CheckCircle2 size={28} className="text-emerald-700 flex-shrink-0" />
            <div>
              <p className="font-bold text-base">ไร้ที่ติ! ไม่พบการพิมพ์ผิดเลย</p>
              <p className="text-xs text-emerald-800">ความแม่นยำเต็ม 100% รักษาจังหวะและฟอร์มนี้ไว้ได้เลยครับ</p>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <button
            onClick={() => navigate(`/test/${result.lang}`)}
            className="flex-1 min-w-[180px] bg-amber-500 hover:bg-amber-600 text-stone-950 font-black py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition shadow-md shadow-amber-500/25 active:translate-y-0.5"
          >
            <RotateCcw size={18} />
            <span>ทดสอบอีกครั้ง</span>
          </button>

          <Link
            to="/leaderboard"
            className="flex-1 min-w-[180px] bg-indigo-600 hover:bg-indigo-700 text-white font-black py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition shadow-md shadow-indigo-600/25 active:translate-y-0.5"
          >
            <Trophy size={18} />
            <span>ดูอันดับ Leaderboard</span>
          </Link>

          <Link
            to="/progress"
            className="flex-1 min-w-[180px] bg-[#fffefa] hover:bg-stone-50 text-stone-700 font-bold py-3.5 px-6 rounded-2xl flex items-center justify-center gap-2 transition border border-[#ded5c4] shadow-warm-card"
          >
            <BarChart3 size={18} />
            <span>กราฟความคืบหน้า</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
