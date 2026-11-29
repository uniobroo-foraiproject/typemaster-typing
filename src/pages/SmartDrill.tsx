import { useState, useMemo, useCallback } from 'react';
import { useParams, useSearchParams, Link } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import { VirtualKeyboard } from '../components/keyboard/VirtualKeyboard';
import { TextDisplay } from '../components/typing/TextDisplay';
import { TypingStatsBar } from '../components/typing/TypingStatsBar';
import { Mascot } from '../components/common/Mascot';
import { useTypingEngine } from '../hooks/useTypingEngine';
import { getAggregatedWeakKeys, recordPracticeErrors } from '../lib/storage';
import { generateWeakKeyText } from '../data/wordPools';
import { BADGES, recordSessionGamification } from '../lib/gamification';
import type { BadgeId, Language, TypingStats } from '../types';
import {
  ArrowLeft,
  Target,
  Shuffle,
  ShieldAlert,
  Keyboard,
  Globe,
  Eye,
  EyeOff,
  Sparkles,
  Plus,
} from 'lucide-react';

const DEFAULT_TRICKY_KEYS: Record<Language, string[]> = {
  th: ['ศ', 'ษ', 'ญ', 'ณ', '่', '้', 'ใ', 'ฤ'],
  en: ['q', 'z', 'x', 'p', 'b', 'v', 'k', 'j'],
};

export default function SmartDrill() {
  const { lang } = useParams<{ lang: string }>();
  const [searchParams] = useSearchParams();
  const language: Language = lang === 'en' ? 'en' : 'th';
  const { currentUser, settings, updateSettings } = useAuth();

  // Initialize target weak keys from query param, stored error history, or smart defaults
  const initialKeys = useMemo(() => {
    const queryKeys = searchParams.get('keys');
    if (queryKeys) {
      const parsed = queryKeys
        .split(',')
        .map((k) => k.trim())
        .filter((k) => k && k !== ' ');
      if (parsed.length > 0) return Array.from(new Set(parsed)).slice(0, 10);
    }
    const stored = getAggregatedWeakKeys(language, 8).map(([char]) => char).filter((c) => c !== ' ');
    if (stored.length > 0) return stored;
    return DEFAULT_TRICKY_KEYS[language];
  }, [language, searchParams]);

  const [activeKeys, setActiveKeys] = useState<string[]>(initialKeys);
  const [customKeyInput, setCustomKeyInput] = useState('');
  const [drillText, setDrillText] = useState(() => generateWeakKeyText(language, initialKeys, 28));
  const [showResultModal, setShowResultModal] = useState(false);
  const [completedStats, setCompletedStats] = useState<TypingStats | null>(null);
  const [xpGained, setXpGained] = useState(0);
  const [newBadges, setNewBadges] = useState<BadgeId[]>([]);

  const handleComplete = useCallback(
    async (stats: TypingStats) => {
      recordPracticeErrors(language, stats.errorMap);
      const gamif = await recordSessionGamification(currentUser?.uid || null, {
        lang: language,
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        charsTyped: stats.totalChars,
        maxCombo: stats.maxCombo || 0,
        isSmartDrill: true,
      });
      setXpGained(gamif.xpGained);
      setNewBadges(gamif.newlyUnlockedBadges);
      setCompletedStats(stats);
      setShowResultModal(true);
    },
    [currentUser?.uid, language]
  );

  const {
    targetChars,
    inputChars,
    currentIndex,
    currentTargetChar,
    wpm,
    rawWpm,
    accuracy,
    progress,
    elapsedSec,
    isCompleted,
    isActive,
    pressedKeys,
    combo,
    capsLockOn,
    wrongLayoutDetected,
    strictErrorFlash,
    handleKeyDown,
    handleKeyUp,
    reset,
  } = useTypingEngine({
    targetText: drillText,
    language,
    soundEnabled: settings.soundEnabled,
    soundProfile: settings.soundProfile || 'tactile',
    isTimed: false,
    strictMode: Boolean(settings.strictMode),
    virtualMapping: Boolean(settings.virtualMapping),
    onComplete: handleComplete,
  });

  const regenerateDrill = (keysList = activeKeys) => {
    setDrillText(generateWeakKeyText(language, keysList, 28));
    setShowResultModal(false);
    reset();
  };

  const toggleKey = (key: string) => {
    const next = activeKeys.includes(key)
      ? activeKeys.filter((k) => k !== key)
      : [...activeKeys, key];
    const safeNext = next.length > 0 ? next : [key];
    setActiveKeys(safeNext);
    regenerateDrill(safeNext);
  };

  const addCustomKey = (e: React.FormEvent) => {
    e.preventDefault();
    const ch = Array.from(customKeyInput.trim())[0];
    if (!ch) return;
    if (!activeKeys.includes(ch)) {
      const next = [...activeKeys, ch];
      setActiveKeys(next);
      regenerateDrill(next);
    }
    setCustomKeyInput('');
  };

  const showKeyboard = settings.showKeyboard !== false;

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col gap-5">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to={`/lessons/${language}`}
              className="p-2.5 bg-[#fffefa] hover:bg-stone-100 text-stone-700 rounded-xl border border-[#ded5c4] transition shadow-xs"
              title="กลับไปหน้าบทเรียน"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-900 bg-rose-100 px-2.5 py-0.5 rounded-md border border-rose-300">
                  <Target size={13} />
                  <span>Adaptive Smart Drill ({language === 'th' ? 'ภาษาไทย 🇹🇭' : 'English 🇬🇧'})</span>
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
                ซ่อมจุดอ่อนเฉพาะตัวอัตโนมัติ
              </h1>
            </div>
          </div>

          <button
            onClick={() => regenerateDrill()}
            className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-black px-4 py-2.5 rounded-2xl flex items-center gap-2 transition shadow-md shadow-amber-500/20 text-xs sm:text-sm"
          >
            <Shuffle size={16} />
            <span>สุ่มคำชุดใหม่</span>
          </button>
        </div>

        {/* Target Weak Keys Selector + Mode Controls */}
        <div className="bg-[#fffefa] border border-[#e2dbce] rounded-2xl p-4 shadow-warm-card flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold text-stone-600">ปุ่มเป้าหมายที่กำลังฝึกซ่อม:</span>
              {activeKeys.map((k) => (
                <button
                  key={k}
                  onClick={() => toggleKey(k)}
                  className="bg-rose-100 hover:bg-rose-200 text-rose-900 font-thai-reader font-black text-sm px-2.5 py-1 rounded-xl border border-rose-300 transition flex items-center gap-1"
                  title="คลิกเพื่อเอาปุ่มนี้ออก"
                >
                  <span>{k}</span>
                  <span className="text-[10px] opacity-60">×</span>
                </button>
              ))}
              <form onSubmit={addCustomKey} className="inline-flex items-center gap-1">
                <input
                  type="text"
                  maxLength={2}
                  value={customKeyInput}
                  onChange={(e) => setCustomKeyInput(e.target.value)}
                  placeholder="+ เพิ่มตัวอักษร"
                  className="w-28 bg-[#f8f6f0] text-stone-800 px-2.5 py-1 rounded-xl border border-[#ded5c4] text-xs focus:outline-none focus:border-amber-500"
                />
                {customKeyInput && (
                  <button
                    type="submit"
                    className="p-1 bg-stone-800 text-white rounded-lg"
                    title="เพิ่มปุ่ม"
                  >
                    <Plus size={14} />
                  </button>
                )}
              </form>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#eee7da]">
            <button
              onClick={() => updateSettings({ strictMode: !settings.strictMode })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                settings.strictMode
                  ? 'bg-rose-100 text-rose-900 border-rose-300'
                  : 'bg-[#f5f1e8] text-stone-600 border-[#ded5c4] hover:text-stone-900'
              }`}
            >
              <ShieldAlert size={14} />
              <span>Strict Mode {settings.strictMode ? '(เปิด)' : '(ปิด)'}</span>
            </button>

            <button
              onClick={() => updateSettings({ virtualMapping: !settings.virtualMapping })}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
                settings.virtualMapping
                  ? 'bg-indigo-100 text-indigo-900 border-indigo-300'
                  : 'bg-[#f5f1e8] text-stone-600 border-[#ded5c4] hover:text-stone-900'
              }`}
              title="พิมพ์ได้ทันทีโดยไม่ต้องสลับภาษาคีย์บอร์ดใน Windows/Mac"
            >
              <Globe size={14} />
              <span>ไม่ต้องสลับภาษา {settings.virtualMapping ? '(เปิด)' : '(ปิด)'}</span>
            </button>

            <button
              onClick={() => updateSettings({ showKeyboard: !showKeyboard })}
              className="px-3 py-1.5 rounded-xl text-xs font-bold border bg-[#f5f1e8] text-stone-600 border-[#ded5c4] hover:text-stone-900 transition flex items-center gap-1.5 ml-auto"
            >
              {showKeyboard ? <EyeOff size={14} /> : <Eye size={14} />}
              <Keyboard size={14} />
              <span>{showKeyboard ? 'ซ่อนแป้นพิมพ์' : 'แสดงแป้นพิมพ์'}</span>
            </button>
          </div>
        </div>

        {/* Live stats */}
        <TypingStatsBar
          wpm={wpm}
          rawWpm={rawWpm}
          accuracy={accuracy}
          timeSeconds={elapsedSec}
          progress={progress}
          combo={combo}
          onReset={() => regenerateDrill()}
        />

        {/* Text Display */}
        <TextDisplay
          targetChars={targetChars}
          inputChars={inputChars}
          currentIndex={currentIndex}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          isActive={isActive}
          disabled={isCompleted || showResultModal}
          capsLockOn={capsLockOn}
          wrongLayoutDetected={wrongLayoutDetected}
          language={language}
          strictErrorFlash={strictErrorFlash}
          onEnableVirtualMapping={() => updateSettings({ virtualMapping: true })}
        />

        {showKeyboard && (
          <VirtualKeyboard
            language={language}
            targetChar={currentTargetChar}
            pressedKeys={pressedKeys}
          />
        )}
      </main>

      {/* Completion Modal */}
      {showResultModal && completedStats && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#fffdf9] border-2 border-[#ded5c4] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl text-center">
            <div className="flex justify-center mb-3">
              <Mascot size="md" mood="celebrate" speech="ซ่อมจุดอ่อนสำเร็จแล้ว! 🎯" />
            </div>

            <h2 className="text-2xl font-black text-stone-900">ฝึกซ่อมจุดอ่อนสำเร็จ!</h2>
            <p className="text-stone-500 text-xs sm:text-sm mt-1 mb-4">
              ได้รับ <span className="font-black text-amber-600">+{xpGained} XP</span>
              {completedStats.maxCombo ? ` • คอมโบสูงสุด ${completedStats.maxCombo}x 🔥` : ''}
            </p>

            {newBadges.length > 0 && (
              <div className="bg-amber-50 border border-amber-300 rounded-2xl p-3 mb-4 text-left">
                <div className="flex items-center gap-1.5 text-xs font-black text-amber-900 mb-1.5">
                  <Sparkles size={14} className="text-amber-600" />
                  <span>ปลดล็อกเหรียญรางวัลใหม่!</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {newBadges.map((bid) => {
                    const info = BADGES.find((b) => b.id === bid);
                    return info ? (
                      <span
                        key={bid}
                        className="inline-flex items-center gap-1 bg-white border border-amber-200 px-2.5 py-1 rounded-xl text-xs font-bold text-stone-800"
                      >
                        <span>{info.icon}</span>
                        <span>{info.title}</span>
                      </span>
                    ) : null;
                  })}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 text-center">
                <span className="text-xs font-semibold text-stone-500 block mb-1">ความเร็ว (Speed)</span>
                <span className="text-3xl font-black text-amber-600">{completedStats.wpm}</span>
                <span className="text-xs font-bold text-amber-700 block mt-0.5">WPM</span>
              </div>
              <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl p-4 text-center">
                <span className="text-xs font-semibold text-stone-500 block mb-1">ความแม่นยำ</span>
                <span className="text-3xl font-black text-emerald-600">{completedStats.accuracy}%</span>
                <span className="text-xs font-semibold text-emerald-700 block mt-0.5">
                  ความสม่ำเสมอ {completedStats.consistency ?? 100}%
                </span>
              </div>
            </div>

            <div className="flex flex-col gap-2.5">
              <button
                onClick={() => regenerateDrill()}
                className="w-full bg-amber-500 hover:bg-amber-600 text-stone-950 font-black py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 transition shadow-md shadow-amber-500/25"
              >
                <Shuffle size={18} />
                <span>สุ่มชุดคำซ่อมใหม่</span>
              </button>
              <Link
                to="/progress"
                className="w-full bg-[#f5f1e8] hover:bg-[#ede7da] text-stone-700 font-bold py-3 px-4 rounded-2xl transition border border-[#ded5c4]"
              >
                ดู Heatmap & ความคืบหน้า
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
