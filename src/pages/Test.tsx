import { useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import { useAuth } from '../context/AuthContext';
import { thaiWords, englishWords, generateRandomText } from '../data/wordPools';
import { VirtualKeyboard } from '../components/keyboard/VirtualKeyboard';
import { TextDisplay } from '../components/typing/TextDisplay';
import { TypingStatsBar } from '../components/typing/TypingStatsBar';
import { useTypingEngine } from '../hooks/useTypingEngine';
import { saveTest } from '../lib/storage';
import type { Language, TypingStats, TestResult } from '../types';
import { ArrowLeft, Clock } from 'lucide-react';

const DURATION_OPTIONS = [
  { label: '1 นาที', seconds: 60, wordsCount: 80 },
  { label: '3 นาที', seconds: 180, wordsCount: 220 },
  { label: '5 นาที', seconds: 300, wordsCount: 350 },
];

export default function Test() {
  const { lang } = useParams<{ lang: string }>();
  const navigate = useNavigate();
  const { currentUser, settings } = useAuth();
  const language = (lang as Language) || 'th';

  const [selectedDuration, setSelectedDuration] = useState<number>(60);
  const wordsPool = language === 'th' ? thaiWords : englishWords;

  const [testText, setTestText] = useState(() => {
    return generateRandomText(wordsPool, 80);
  });

  const handleTestComplete = useCallback(
    async (stats: TypingStats) => {
      const result: TestResult = {
        lang: language,
        duration: selectedDuration,
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        errorMap: stats.errorMap,
        createdAt: new Date(),
      };

      await saveTest(
        currentUser?.uid || null,
        currentUser?.displayName || null,
        result
      );

      sessionStorage.setItem('typemaster_latest_result', JSON.stringify(result));
      navigate('/results');
    },
    [currentUser, language, navigate, selectedDuration]
  );

  const {
    targetChars,
    inputChars,
    currentIndex,
    currentTargetChar,
    wpm,
    accuracy,
    progress,
    timeLeft,
    isCompleted,
    isActive,
    pressedKeys,
    handleKeyDown,
    handleKeyUp,
    reset,
  } = useTypingEngine({
    targetText: testText,
    soundEnabled: settings.soundEnabled,
    isTimed: true,
    timeLimit: selectedDuration,
    onComplete: handleTestComplete,
  });

  const handleDurationChange = (seconds: number, wordsCount: number) => {
    setSelectedDuration(seconds);
    const newText = generateRandomText(wordsPool, wordsCount);
    setTestText(newText);
    reset(seconds);
  };

  const handleRestart = () => {
    const option = DURATION_OPTIONS.find((d) => d.seconds === selectedDuration) || DURATION_OPTIONS[0];
    const newText = generateRandomText(wordsPool, option.wordsCount);
    setTestText(newText);
    reset(selectedDuration);
  };

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col gap-6">
        {/* Header navigation & duration selector */}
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
                <Clock className="text-amber-600" size={16} />
                <span className="text-xs uppercase tracking-wider font-bold text-amber-900 bg-amber-100/90 px-2.5 py-0.5 rounded-md border border-amber-300/80">
                  แบบทดสอบจับเวลา — {language === 'th' ? 'ภาษาไทย 🇹🇭' : 'English 🇬🇧'}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-stone-900 mt-1">ทดสอบความเร็วการพิมพ์</h1>
            </div>
          </div>

          {/* Duration selection pills */}
          {!isActive && (
            <div className="flex items-center gap-1.5 bg-[#fffefa] p-1.5 rounded-2xl border border-[#ded5c4] shadow-xs">
              {DURATION_OPTIONS.map((opt) => (
                <button
                  key={opt.seconds}
                  onClick={() => handleDurationChange(opt.seconds, opt.wordsCount)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                    selectedDuration === opt.seconds
                      ? 'bg-amber-400 text-amber-950 shadow-sm font-black'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Live typing stats */}
        <TypingStatsBar
          wpm={wpm}
          accuracy={accuracy}
          timeSeconds={timeLeft}
          isCountdown={true}
          progress={progress}
          onReset={handleRestart}
        />

        {/* Text typing area */}
        <TextDisplay
          targetChars={targetChars}
          inputChars={inputChars}
          currentIndex={currentIndex}
          onKeyDown={handleKeyDown}
          onKeyUp={handleKeyUp}
          isActive={isActive}
          disabled={isCompleted}
        />

        {/* Virtual Keyboard */}
        <VirtualKeyboard
          language={language}
          targetChar={currentTargetChar}
          pressedKeys={pressedKeys}
        />
      </main>
    </div>
  );
}
