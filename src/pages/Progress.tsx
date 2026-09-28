import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import { getLocalProgress, getLocalTests } from '../lib/storage';
import { thaiLessons } from '../data/thaiLessons';
import { englishLessons } from '../data/englishLessons';
import type { Language, TestResult, ProgressRecord } from '../types';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  BarChart3,
  Trophy,
  Target,
  Zap,
  CheckCircle,
  AlertTriangle,
  Play,
  ArrowLeft,
} from 'lucide-react';

export default function ProgressPage() {
  const { isGuest } = useAuth();
  const [selectedLang, setSelectedLang] = useState<Language>('th');

  const allTests = useMemo<TestResult[]>(() => {
    return getLocalTests().filter((t) => t.lang === selectedLang);
  }, [selectedLang]);

  const allProgress = useMemo<ProgressRecord[]>(() => {
    return getLocalProgress().filter((p) => p.lang === selectedLang);
  }, [selectedLang]);

  const lessons = selectedLang === 'th' ? thaiLessons : englishLessons;

  // Aggregate stats
  const bestWpm = useMemo(() => {
    if (allTests.length === 0) return 0;
    return Math.max(...allTests.map((t) => t.wpm));
  }, [allTests]);

  const avgWpm = useMemo(() => {
    if (allTests.length === 0) return 0;
    const sum = allTests.reduce((acc, t) => acc + t.wpm, 0);
    return Math.round(sum / allTests.length);
  }, [allTests]);

  const avgAccuracy = useMemo(() => {
    if (allTests.length === 0) return 0;
    const sum = allTests.reduce((acc, t) => acc + t.accuracy, 0);
    return Math.round(sum / allTests.length);
  }, [allTests]);

  // Aggregate error keys across tests
  const aggregatedErrors = useMemo(() => {
    const errorMap: Record<string, number> = {};
    allTests.forEach((t) => {
      if (t.errorMap) {
        Object.entries(t.errorMap).forEach(([char, count]) => {
          errorMap[char] = (errorMap[char] || 0) + count;
        });
      }
    });

    return Object.entries(errorMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);
  }, [allTests]);

  // Prepare chart data (chronological order)
  const chartData = useMemo(() => {
    return [...allTests].reverse().map((t, idx) => ({
      attempt: `รอบที่ ${idx + 1}`,
      wpm: t.wpm,
      accuracy: t.accuracy,
    }));
  }, [allTests]);

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        {/* Header & Language Tab Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="p-2.5 bg-[#fffefa] hover:bg-stone-100 text-stone-700 rounded-xl border border-[#ded5c4] transition shadow-xs"
              title="กลับหน้าหลัก"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <BarChart3 className="text-amber-700" size={24} />
                <h1 className="text-2xl sm:text-3xl font-black text-stone-900">ความคืบหน้าการฝึกพิมพ์</h1>
              </div>
              <p className="text-stone-500 text-sm mt-0.5">
                สถิติการฝึกฝน กราฟความเร็ว และจุดที่ต้องพัฒนา
                {isGuest && <span className="text-amber-800 font-bold ml-2">(บันทึกในเครื่อง)</span>}
              </p>
            </div>
          </div>

          <div className="flex bg-[#fffefa] p-1.5 rounded-2xl border border-[#ded5c4] shadow-xs">
            <button
              onClick={() => setSelectedLang('th')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition ${
                selectedLang === 'th'
                  ? 'bg-amber-500 text-stone-950 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
              }`}
            >
              🇹🇭 ภาษาไทย
            </button>
            <button
              onClick={() => setSelectedLang('en')}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-black transition ${
                selectedLang === 'en'
                  ? 'bg-amber-500 text-stone-950 shadow-sm'
                  : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
              }`}
            >
              🇬🇧 English
            </button>
          </div>
        </div>

        {/* Top Summary Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#fffefa] border-2 border-[#e2dbce] rounded-3xl p-5 shadow-warm-card">
            <div className="flex items-center justify-between text-indigo-700 mb-2">
              <span className="text-xs font-bold text-stone-500">ความเร็วสูงสุด</span>
              <Trophy size={18} />
            </div>
            <span className="text-3xl font-black text-stone-900">{bestWpm}</span>
            <span className="text-xs font-bold text-indigo-700 ml-1">WPM</span>
          </div>

          <div className="bg-[#fffefa] border-2 border-[#e2dbce] rounded-3xl p-5 shadow-warm-card">
            <div className="flex items-center justify-between text-amber-600 mb-2">
              <span className="text-xs font-bold text-stone-500">ความเร็วเฉลี่ย</span>
              <Zap size={18} />
            </div>
            <span className="text-3xl font-black text-stone-900">{avgWpm}</span>
            <span className="text-xs font-bold text-amber-700 ml-1">WPM</span>
          </div>

          <div className="bg-[#fffefa] border-2 border-[#e2dbce] rounded-3xl p-5 shadow-warm-card">
            <div className="flex items-center justify-between text-emerald-700 mb-2">
              <span className="text-xs font-bold text-stone-500">ความแม่นยำเฉลี่ย</span>
              <Target size={18} />
            </div>
            <span className="text-3xl font-black text-stone-900">{avgAccuracy}</span>
            <span className="text-xs font-bold text-emerald-700 ml-1">%</span>
          </div>

          <div className="bg-[#fffefa] border-2 border-[#e2dbce] rounded-3xl p-5 shadow-warm-card">
            <div className="flex items-center justify-between text-purple-700 mb-2">
              <span className="text-xs font-bold text-stone-500">จำนวนการทดสอบ</span>
              <CheckCircle size={18} />
            </div>
            <span className="text-3xl font-black text-stone-900">{allTests.length}</span>
            <span className="text-xs font-bold text-purple-700 ml-1">รอบ</span>
          </div>
        </div>

        {/* Charts Section */}
        {chartData.length > 0 ? (
          <div className="bg-[#fffefa] border border-[#ded5c4] rounded-3xl p-6 shadow-warm-card">
            <h2 className="text-lg font-bold text-stone-900 mb-4 flex items-center gap-2">
              <span>กราฟพัฒนาการความเร็ว (WPM & Accuracy Progression)</span>
            </h2>
            <div className="w-full h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e7e0d3" />
                  <XAxis dataKey="attempt" stroke="#78716c" tick={{ fontSize: 12, fill: '#78716c' }} />
                  <YAxis stroke="#78716c" tick={{ fontSize: 12, fill: '#78716c' }} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#fffdf9',
                      borderColor: '#e2dbce',
                      borderRadius: '1rem',
                      color: '#292524',
                      boxShadow: '0 10px 25px -4px rgba(60, 40, 20, 0.1)',
                      fontWeight: 600,
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="wpm"
                    name="ความเร็ว (WPM)"
                    stroke="#4338ca"
                    strokeWidth={3}
                    dot={{ fill: '#4338ca', r: 5 }}
                    activeDot={{ r: 7 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="accuracy"
                    name="ความแม่นยำ (%)"
                    stroke="#059669"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                    dot={{ fill: '#059669', r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="bg-[#fffefa] border-2 border-dashed border-[#ded5c4] rounded-3xl p-10 text-center flex flex-col items-center">
            <p className="text-stone-500 text-sm mb-4">
              ยังไม่มีประวัติการทดสอบในภาษานี้ ลองเริ่มทำแบบทดสอบเพื่อเริ่มสร้างกราฟพัฒนาการ
            </p>
            <Link
              to={`/test/${selectedLang}`}
              className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-black px-6 py-3 rounded-2xl flex items-center gap-2 transition shadow-md shadow-amber-500/25 active:translate-y-0.5"
            >
              <Play size={16} />
              <span>เริ่มทดสอบความเร็ว</span>
            </Link>
          </div>
        )}

        {/* Aggregated Weak Keys */}
        {aggregatedErrors.length > 0 && (
          <div className="bg-[#fffefa] border border-[#ded5c4] rounded-3xl p-6 shadow-warm-card">
            <div className="flex items-center gap-2 text-rose-700 mb-2">
              <AlertTriangle size={18} />
              <h2 className="font-bold text-base">แป้นที่มักพิมพ์ผิดสะสม (Error Frequency)</h2>
            </div>
            <p className="text-xs text-stone-500 mb-4">
              รวมตัวอักษรที่กดผิดมากที่สุดจากการฝึกและแบบทดสอบทั้งหมด:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {aggregatedErrors.map(([char, count]) => (
                <div
                  key={char}
                  className="bg-rose-50 border border-rose-200 rounded-2xl p-3 text-center"
                >
                  <span className="text-2xl font-black text-rose-700 block font-thai-reader">
                    {char === ' ' ? 'Space' : char}
                  </span>
                  <span className="text-xs font-semibold text-rose-800 block mt-1">ผิดสะสม {count} ครั้ง</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Completed Lessons overview */}
        <div className="bg-[#fffefa] border border-[#ded5c4] rounded-3xl p-6 shadow-warm-card">
          <h2 className="text-lg font-bold text-stone-900 mb-4">สถานะบทเรียน (Lesson Completion)</h2>
          <div className="space-y-3">
            {lessons.map((lesson) => {
              const record = allProgress.find((p) => p.lessonId === lesson.id);
              return (
                <div
                  key={lesson.id}
                  className="bg-[#f6f3ea] border border-[#e5decfa0] rounded-2xl p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-black ${
                        record ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-[#e7e1d4] text-stone-500'
                      }`}
                    >
                      {record ? '✓' : lesson.level}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm text-stone-900">{lesson.titleTh}</h3>
                      <p className="text-xs text-stone-500">{lesson.description}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    {record ? (
                      <div className="text-right">
                        <span className="text-[11px] font-semibold text-stone-400 block">สถิติดีที่สุด</span>
                        <span className="text-sm font-black text-indigo-700">
                          {record.bestWpm} WPM ({record.bestAccuracy}%)
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-stone-400 font-medium">ยังไม่ได้เริ่ม</span>
                    )}

                    <Link
                      to={`/practice/${selectedLang}/${lesson.id}`}
                      className="bg-[#fffefa] hover:bg-stone-50 text-stone-800 font-bold text-xs px-3.5 py-2 rounded-xl border border-[#ded5c4] transition shadow-xs active:translate-y-0.5"
                    >
                      {record ? 'ฝึกซ้ำ' : 'เริ่มฝึก'}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
