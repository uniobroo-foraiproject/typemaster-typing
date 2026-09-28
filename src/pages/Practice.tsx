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
import { saveProgress } from '../lib/storage';
import type { Language, TypingStats } from '../types';
import { ArrowLeft, ChevronRight, RotateCcw } from 'lucide-react';

export default function Practice() {
  const { lang, lessonId } = useParams<{ lang: string; lessonId: string }>();
  const navigate = useNavigate();
  const { currentUser, settings } = useAuth();

  const lessons = lang === 'th' ? thaiLessons : englishLessons;
  const currentLesson = useMemo(() => {
    return lessons.find((l) => l.id === lessonId) || lessons[0];
  }, [lessons, lessonId]);

  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [showResultModal, setShowResultModal] = useState(false);
  const [completedStats, setCompletedStats] = useState<TypingStats | null>(null);

  const currentExercise = currentLesson?.exercises[currentExerciseIndex] || {
    id: 'default',
    text: 'asdf jkl;',
  };

  const handleExerciseComplete = (stats: TypingStats) => {
    setCompletedStats(stats);
    setShowResultModal(true);

    if (currentLesson) {
      saveProgress(currentUser?.uid || null, {
        lessonId: currentLesson.id,
        lang: (lang as Language) || 'th',
        level: currentLesson.level,
        bestWpm: stats.wpm,
        bestAccuracy: stats.accuracy,
        completedAt: new Date(),
        attempts: 1,
      });
    }
  };

  const {
    targetChars,
    inputChars,
    currentIndex,
    currentTargetChar,
    wpm,
    accuracy,
    progress,
    elapsedSec,
    isCompleted,
    isActive,
    pressedKeys,
    handleKeyDown,
    handleKeyUp,
    reset,
  } = useTypingEngine({
    targetText: currentExercise.text,
    soundEnabled: settings.soundEnabled,
    isTimed: false,
    onComplete: handleExerciseComplete,
  });

  const handleNextExercise = () => {
    if (currentExerciseIndex < currentLesson.exercises.length - 1) {
      setCurrentExerciseIndex((prev) => prev + 1);
      setShowResultModal(false);
      reset();
    } else {
      navigate(`/lessons/${lang}`);
    }
  };

  const handleRetry = () => {
    setShowResultModal(false);
    reset();
  };

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Header navigation & lesson title */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              to={`/lessons/${lang}`}
              className="p-2.5 bg-[#fffefa] hover:bg-stone-100 text-stone-700 rounded-xl border border-[#ded5c4] transition shadow-xs"
              title="กลับไปหน้ารวมบทเรียน"
            >
              <ArrowLeft size={20} />
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-wider font-bold text-amber-900 bg-amber-100/90 px-2.5 py-0.5 rounded-md border border-amber-300/80">
                  ระดับ {currentLesson?.level}: {lang === 'th' ? 'ภาษาไทย' : 'English'}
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

        {/* Live typing stats */}
        <TypingStatsBar
          wpm={wpm}
          accuracy={accuracy}
          timeSeconds={elapsedSec}
          progress={progress}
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
        />

        {/* Virtual Keyboard */}
        <VirtualKeyboard
          language={(lang as Language) || 'th'}
          targetChar={currentTargetChar}
          pressedKeys={pressedKeys}
        />
      </main>

      {/* Exercise Complete Modal */}
      {showResultModal && completedStats && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#fffdf9] border-2 border-[#ded5c4] rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200 text-center">
            {/* Mascot celebration */}
            <div className="flex justify-center mb-3">
              <Mascot size="md" speech="สุดยอดไปเลย! 🌟" />
            </div>

            <h2 className="text-2xl font-black text-stone-900">ฝึกพิมพ์สำเร็จ!</h2>
            <p className="text-stone-500 text-sm mt-0.5 mb-5">
              แบบฝึกหัดที่ {currentExerciseIndex + 1} จาก {currentLesson?.exercises.length}
            </p>

            {/* Score Grid */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-amber-50/80 border border-amber-200/90 rounded-2xl p-4 text-center">
                <span className="text-xs font-semibold text-stone-500 block mb-1">ความเร็ว (Speed)</span>
                <span className="text-3xl font-black text-amber-600">
                  {completedStats.wpm}
                </span>
                <span className="text-xs font-bold text-amber-700 block mt-0.5">WPM</span>
              </div>
              <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl p-4 text-center">
                <span className="text-xs font-semibold text-stone-500 block mb-1">ความแม่นยำ</span>
                <span className="text-3xl font-black text-emerald-600">
                  {completedStats.accuracy}%
                </span>
                <span className="text-xs font-semibold text-emerald-700 block mt-0.5">
                  {completedStats.incorrectChars === 0 ? 'สมบูรณ์แบบ!' : `ผิด ${completedStats.incorrectChars} ตัว`}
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
