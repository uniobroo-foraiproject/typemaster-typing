import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { fetchLeaderboard } from '../lib/storage';
import { Mascot } from '../components/common/Mascot';
import type { Language, LeaderboardEntry } from '../types';
import { Trophy, Medal, Play, ArrowLeft } from 'lucide-react';

export default function LeaderboardPage() {
  const [selectedLang, setSelectedLang] = useState<Language>('th');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    fetchLeaderboard(selectedLang).then((data) => {
      if (isMounted) {
        setEntries(data);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [selectedLang]);

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="w-9 h-9 rounded-2xl bg-amber-400 text-amber-950 font-black flex items-center justify-center shadow-md shadow-amber-400/30 text-base border border-amber-300">
          🥇
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="w-9 h-9 rounded-2xl bg-slate-200 text-slate-900 font-black flex items-center justify-center shadow-md shadow-slate-300/30 text-base border border-slate-300">
          🥈
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="w-9 h-9 rounded-2xl bg-amber-600 text-white font-black flex items-center justify-center shadow-md shadow-amber-600/30 text-base border border-amber-500">
          🥉
        </span>
      );
    }
    return (
      <span className="w-9 h-9 rounded-2xl bg-[#f5f1e8] text-stone-600 font-bold flex items-center justify-center text-sm border border-[#ded5c4]">
        {rank}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 flex flex-col gap-6">
        {/* Header & Tabs */}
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
                <Trophy className="text-amber-600" size={24} />
                <h1 className="text-2xl sm:text-3xl font-black text-stone-900">กระดานผู้นำ (Leaderboard)</h1>
              </div>
              <p className="text-stone-500 text-sm mt-0.5">
                อันดับความเร็วการพิมพ์สัมผัสสูงสุด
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

        {/* Challenge Callout with Mascot */}
        <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-indigo-700 rounded-3xl p-6 sm:p-7 text-white flex flex-wrap items-center justify-between gap-5 shadow-warm-card relative overflow-hidden">
          <div className="flex items-center gap-4 relative z-10">
            <Mascot size="sm" className="hidden sm:inline-flex" />
            <div>
              <h3 className="font-black text-xl sm:text-2xl">อยากท้าทายติดอันดับท็อป?</h3>
              <p className="text-amber-100 text-xs sm:text-sm mt-1">
                ทำแบบทดสอบจับเวลา แล้วบันทึกสถิติเพื่อขึ้นสู่อันดับท็อปบนตารางผู้นำ
              </p>
            </div>
          </div>

          <Link
            to={`/test/${selectedLang}`}
            className="bg-[#fffdf9] hover:bg-amber-50 text-amber-950 text-sm font-black px-5 py-3 rounded-2xl flex items-center gap-2 transition shadow-md hover:scale-105 relative z-10 active:translate-y-0.5"
          >
            <Play size={17} />
            <span>เริ่มทดสอบความเร็ว</span>
          </Link>
        </div>

        {/* Leaderboard Table / Cards */}
        <div className="bg-[#fffefa] border border-[#ded5c4] rounded-3xl overflow-hidden shadow-warm-card">
          {loading ? (
            <div className="p-12 text-center text-stone-400 font-medium">กำลังโหลดอันดับ...</div>
          ) : entries.length === 0 ? (
            <div className="p-12 text-center text-stone-400 font-medium">ยังไม่มีข้อมูลอันดับ</div>
          ) : (
            <div className="divide-y divide-[#eee7da]">
              {entries.map((entry, index) => {
                const rank = index + 1;
                const isTop3 = rank <= 3;

                return (
                  <div
                    key={`${entry.uid}-${index}`}
                    className={`flex items-center justify-between p-4 sm:px-6 transition ${
                      isTop3 ? 'bg-amber-50/30 hover:bg-amber-50/50' : 'hover:bg-stone-50/80'
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      {getRankBadge(rank)}
                      <div>
                        <h4 className="font-bold text-sm sm:text-base text-stone-900 flex items-center gap-2">
                          {entry.displayName}
                          {isTop3 && <Medal size={16} className="text-amber-500" />}
                        </h4>
                        <span className="text-xs font-semibold text-stone-400">
                          ความแม่นยำ {entry.accuracy}%
                        </span>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="text-2xl sm:text-3xl font-black text-indigo-700">
                        {entry.wpm}
                      </span>
                      <span className="text-xs font-bold text-stone-400 ml-1.5">WPM</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
