import { useState, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import { thaiLessons } from '../data/thaiLessons';
import { englishLessons } from '../data/englishLessons';
import { VirtualKeyboard } from '../components/keyboard/VirtualKeyboard';
import { TextDisplay } from '../components/typing/TextDisplay';
import { TypingStatsBar } from '../components/typing/TypingStatsBar';
import { Mascot } from '../components/common/Mascot';
import { useTypingEngine } from '../hooks/useTypingEngine';
import { saveProgress, recordPracticeErrors } from '../lib/storage';
import { BADGES, getLessonStars, recordSessionGamification } from '../lib/gamification';
import type { BadgeId, Language, TypingStats } from '../types';
import {
  ArrowLeft,
  ChevronRight,
  RotateCcw,
  ShieldAlert,
  Globe,
  Ghost,
  Eye,
  EyeOff,
  Keyboard,
  Sparkles,
} from 'lucide-react';

export default function Practice() {
  const { lang, lessonId } = useParams<{ lang: string; lessonId: string }>();
  const navigate = useNavigate();
  const { currentUser, settings, updateSettings } = useAuth();
  const language = (lang as Language) || 'th';

  const lessons = language === 'th' ? thaiLessons : englishLessons;
  const currentLesson = useMemo(() => {
    return lessons.find((l) => l.id === lessonId) || lessons[0];
  }, [lessons, lessonId]);

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [completedStats, setCompletedStats] = useState<TypingStats | null>(null);
  const [xpGained, setXpGained] = useState(0);
  const [newBadges, setNewBadges] = useState<BadgeId[]>([]);

  const currentExercise = currentLesson?.exercises[currentExerciseIndex] || {
    id: 'default',
    text: 'asdf jkl;',
  };

  const handleExerciseComplete = async (stats: TypingStats) => {
    setCompletedStats(stats);
    setShowResultModal(true);

    recordPracticeErrors(language, stats.errorMap);

    if (currentLesson) {
      saveProgress(currentUser?.uid || null, {
        lessonId: currentLesson.id,
        lang: language,
        level: currentLesson.level,
        bestWpm: stats.wpm,
        bestAccuracy: stats.accuracy,
        stars: getLessonStars(stats.wpm, stats.accuracy),
        completedAt: new Date(),
        attempts: 1,
      });
    }

    const gamif = await recordSessionGamification(currentUser?.uid || null, {
      lang: language,
      wpm: stats.wpm,
      accuracy: stats.accuracy,
      charsTyped: stats.totalChars,
      maxCombo: stats.maxCombo || 0,
    });
    setXpGained(gamif.xpGained);
    setNewBadges(gamif.newlyUnlockedBadges);
  };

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
    ghostIndex,
    lastKeyCorrect,
    handleKeyDown,
    handleKeyUp,
    reset,
  } = useTypingEngine({
    targetText: currentExercise.text,
    language,
    soundEnabled: settings.soundEnabled,
    soundProfile: settings.soundProfile || 'tactile',
    isTimed: false,
    strictMode: Boolean(settings.strictMode),
    virtualMapping: Boolean(settings.virtualMapping),
    ghostWpm: settings.ghostWpm || 0,
    onComplete: handleExerciseComplete,
  });

  const handleNextExercise = () => {
    if (currentExerciseIndex < currentLesson.exercises.length - 1) {
      setCurrentExerciseIndex((prev) => prev + 1);
      setShowResultModal(false);
      reset();
    } else {
      navigate(`/lessons/${language}`);
    }
  };

  const handleRetry = () => {
    setShowResultModal(false);
    reset();
  };

  const showKeyboard = settings.showKeyboard !== false;
  const earnedStars = completedStats
    ? getLessonStars(completedStats.wpm, completedStats.accuracy)
    : 0;

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col gap-5">
        {/* Header navigation & lesson title */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to={`/lessons/${language}`}
              className="p-2.5 bg-[#fffefa] hover:bg-stone-100 text-stone-700 rounded-xl border border-[#ded5c4] transition shadow-xs"
              title="กลับไปหน้ารวมบทเรียน"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-wider font-bold text-amber-900 bg-amber-100/90 px-2.5 py-0.5 rounded-md border border-amber-300/80">
                  ระดับ {currentLesson?.level}: {language === 'th' ? 'ภาษาไทย' : 'English'}
                </span>
                <span className="text-xs font-semibold text-stone-600 bg-[#fffefa] border border-[#ded5c4] px-2.5 py-0.5 rounded-full shadow-xs">
                  แบบฝึกหัด {currentExerciseIndex + 1}/{currentLesson?.exercises.length}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
                {currentLesson?.titleTh}
              </h1>
            </div>
          </div>

          {/* Exercise step pills */}
          <div className="flex items-center gap-1.5 bg-[#fffefa] p-1.5 rounded-2xl border border-[#ded5c4] shadow-xs">
            {currentLesson?.exercises.map((_, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setCurrentExerciseIndex(idx);
                  setShowResultModal(false);
                  reset();
                }}
                className={`w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center transition ${
                  idx === currentExerciseIndex
                    ? 'bg-amber-500 text-stone-950 shadow-sm font-black'
                    : idx < currentExerciseIndex
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'text-stone-400 hover:bg-stone-100'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>
        </div>

        {/* Practice Mode Controls Toolbar */}
        <div className="flex flex-wrap items-center gap-2 bg-[#fffefa] border border-[#e2dbce] rounded-2xl px-4 py-2.5 shadow-xs">
          <button
            onClick={() => updateSettings({ strictMode: !settings.strictMode })}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition flex items-center gap-1.5 ${
              settings.strictMode
                ? 'bg-rose-100 text-rose-900 border-rose-300'
                : 'bg-[#f5f1e8] text-stone-600 border-[#ded5c4] hover:text-stone-900'
            }`}
            title="บังคับให้พิมพ์ถูกก่อนจึงจะเลื่อนเคอร์เซอร์ไปตัวถัดไป"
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
            title="พิมพ์ได้ทันทีโดยไม่ต้องเปลี่ยนภาษาคีย์บอร์ดใน Windows/Mac"
          >
            <Globe size={14} />
            <span>ไม่ต้องสลับภาษา {settings.virtualMapping ? '(เปิด)' : '(ปิด)'}</span>
          </button>

          <div className="inline-flex items-center gap-1.5 bg-[#f5f1e8] border border-[#ded5c4] rounded-xl px-2.5 py-1 text-xs font-bold text-stone-700">
            <Ghost size={14} className="text-amber-600" />
            <span>ตัวนำจังหวะ:</span>
            <select
              value={settings.ghostWpm || 0}
              onChange={(e) => updateSettings({ ghostWpm: Number(e.target.value) })}
              className="bg-transparent focus:outline-none text-amber-800 font-black cursor-pointer"
            >
              <option value={0}>ปิด</option>
              <option value={25}>25 WPM</option>
              <option value={40}>40 WPM</option>
              <option value={60}>60 WPM</option>
              <option value={80}>80 WPM</option>
            </select>
          </div>

          <button
            onClick={() => updateSettings({ showKeyboard: !showKeyboard })}
            className="px-3 py-1.5 rounded-xl text-xs font-bold border bg-[#f5f1e8] text-stone-600 border-[#ded5c4] hover:text-stone-900 transition flex items-center gap-1.5 ml-auto"
          >
            {showKeyboard ? <EyeOff size={14} /> : <Eye size={14} />}
            <Keyboard size={14} />
            <span className="hidden sm:inline">{showKeyboard ? 'ซ่อนแป้นพิมพ์' : 'แสดงแป้นพิมพ์'}</span>
          </button>
        </div>

        {/* Live typing stats */}
        <TypingStatsBar
          wpm={wpm}
          rawWpm={rawWpm}
          accuracy={accuracy}
          timeSeconds={elapsedSec}
          progress={progress}
          combo={combo}
          onReset={handleRetry}
        />

        {/* Text typing area */}
        <TextDisplay
          targetChars={targetChars}
          inputChars={inputChars}
          currentIndex={currentIndex}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          isActive={isActive}
          disabled={isCompleted || showResultModal}
          ghostIndex={ghostIndex}
          capsLockOn={capsLockOn}
          wrongLayoutDetected={wrongLayoutDetected}
          language={language}
          strictErrorFlash={strictErrorFlash}
          onEnableVirtualMapping={() => updateSettings({ virtualMapping: true })}
        />

        {/* Live mini Mascot reaction strip */}
        {isActive && !showResultModal && (
          <div className="w-full max-w-4xl mx-auto flex items-center justify-end gap-2 text-xs text-stone-500 px-2">
            <Mascot
              size="sm"
              mood={
                lastKeyCorrect === false
                  ? 'oops'
                  : combo >= 20
                  ? 'cheer'
                  : 'typing'
              }
            />
            <span className="font-semibold">
              {lastKeyCorrect === false
                ? 'ใจเย็นๆ ค่อยๆ ดูนิ้วที่ไฮไลต์นะ!'
                : combo >= 20
                ? `ว้าว! ต่อเนื่อง ${combo} ตัวแล้ว รักษาจังหวะไว้!`
                : 'จังหวะกำลังดีเลย พิมพ์ต่อไป!'}
            </span>
          </div>
        )}

        {/* Virtual Keyboard */}
        {showKeyboard && (
          <VirtualKeyboard
            language={language}
            targetChar={currentTargetChar}
            pressedKeys={pressedKeys}
          />
        )}
      </main>

      {/* Exercise Complete Modal */}
      {showResultModal && completedStats && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#fffdf9] border-2 border-[#ded5c4] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 text-center">
            <div className="flex justify-center mb-2">
              <Mascot size="md" mood="celebrate" speech="สุดยอดไปเลย! 🌟" />
            </div>

            {/* 3-Star Rating */}
            <div className="flex items-center justify-center gap-1.5 text-2xl mb-2">
              {[1, 2, 3].map((star) => (
                <span
                  key={star}
                  className={star <= earnedStars ? 'text-amber-400 drop-shadow-sm' : 'text-stone-300'}
                >
                  ★
                </span>
              ))}
            </div>

            <h2 className="text-2xl font-black text-stone-900">ฝึกพิมพ์สำเร็จ!</h2>
            <p className="text-stone-500 text-xs sm:text-sm mt-0.5 mb-4">
              แบบฝึกหัดที่ {currentExerciseIndex + 1} จาก {currentLesson?.exercises.length} •{' '}
              <span className="font-bold text-amber-600">+{xpGained} XP</span>
              {completedStats.maxCombo ? ` • คอมโบสูงสุด ${completedStats.maxCombo}x` : ''}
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

            {/* Score Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 text-center">
                <span className="text-xs font-semibold text-stone-500 block mb-1">ความเร็ว (Speed)</span>
                <span className="text-3xl font-black text-amber-600">{completedStats.wpm}</span>
                <span className="text-xs font-bold text-amber-700 block mt-0.5">
                  WPM {completedStats.rawWpm ? `(ดิบ ${completedStats.rawWpm})` : ''}
                </span>
              </div>
              <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl p-4 text-center">
                <span className="text-xs font-semibold text-stone-500 block mb-1">ความแม่นยำ</span>
                <span className="text-3xl font-black text-emerald-600">
                  {completedStats.accuracy}%
                </span>
                <span className="text-xs font-semibold text-emerald-700 block mt-0.5">
                  {completedStats.incorrectChars === 0
                    ? 'สมบูรณ์แบบ!'
                    : `ผิด ${completedStats.incorrectChars} ตัว`}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-2.5">
              <button
                onClick={handleNextExercise}
                className="w-full bg-amber-500 hover:bg-amber-600 text-stone-950 font-black py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 transition shadow-md shadow-amber-500/25 active:translate-y-0.5"
              >
                <span>
                  {currentExerciseIndex < currentLesson.exercises.length - 1
                    ? 'ทำแบบฝึกหัดถัดไป'
                    : 'จบบทเรียนนี้ 🎉'}
                </span>
                <ChevronRight size={18} />
              </button>

              <button
                onClick={handleRetry}
                className="w-full bg-[#f5f1e8] hover:bg-[#ede7da] text-stone-700 font-bold py-3 px-4 rounded-2xl flex items-center justify-center gap-2 transition border border-[#ded5c4]"
              >
                <RotateCcw size={16} />
                <span>ฝึกซ้ำอีกครั้ง</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
