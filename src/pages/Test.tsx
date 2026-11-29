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
import { recordSessionGamification } from '../lib/gamification';
import type { Language, TypingStats, TestResult } from '../types';
import {
  ArrowLeft,
  Clock,
  Hash,
  FileText,
  ShieldAlert,
  Globe,
  Ghost,
  Eye,
  EyeOff,
  Keyboard,
} from 'lucide-react';

type TestMode = 'timed' | 'words' | 'custom';

const DURATION_OPTIONS = [
  { label: '15 วิ', seconds: 15, wordsCount: 40 },
  { label: '30 วิ', seconds: 30, wordsCount: 60 },
  { label: '1 นาที', seconds: 60, wordsCount: 95 },
  { label: '3 นาที', seconds: 180, wordsCount: 240 },
  { label: '5 นาที', seconds: 300, wordsCount: 380 },
];

const WORD_COUNT_OPTIONS = [25, 50, 100];

export default function Test() {
  const { lang } = useParams<{ lang: string }>();
  const navigate = useNavigate();
  const { currentUser, settings, updateSettings } = useAuth();
  const language = (lang as Language) || 'th';
  const wordsPool = language === 'th' ? thaiWords : englishWords;

  const [testMode, setTestMode] = useState<TestMode>('timed');
  const [selectedDuration, setSelectedDuration] = useState<number>(60);
  const [selectedWordCount, setSelectedWordCount] = useState<number>(25);
  const [customDraft, setCustomDraft] = useState<string>(
    language === 'th'
      ? 'การฝึกพิมพ์สัมผัสอย่างสม่ำเสมอวันละสิบห้านาที จะช่วยให้กล้ามเนื้อนิ้วมือจดจำตำแหน่งแป้นพิมพ์ได้แม่นยำและรวดเร็วขึ้น'
      : 'Consistent daily typing practice builds lasting muscle memory, improves rhythm, and helps you express ideas effortlessly.'
  );
  const [showCustomInput, setShowCustomInput] = useState(false);

  const [testText, setTestText] = useState(() => generateRandomText(wordsPool, 95));

  const handleTestComplete = useCallback(
    async (stats: TypingStats) => {
      const result: TestResult = {
        lang: language,
        duration: testMode === 'timed' ? selectedDuration : stats.elapsedTime,
        wpm: stats.wpm,
        rawWpm: stats.rawWpm,
        accuracy: stats.accuracy,
        consistency: stats.consistency,
        maxCombo: stats.maxCombo,
        wpmHistory: stats.wpmHistory,
        mode: testMode,
        errorMap: stats.errorMap,
        createdAt: new Date(),
      };

      await saveTest(
        currentUser?.uid || null,
        currentUser?.displayName || null,
        result
      );

      const gamif = await recordSessionGamification(currentUser?.uid || null, {
        lang: language,
        wpm: stats.wpm,
        accuracy: stats.accuracy,
        charsTyped: stats.totalChars,
        maxCombo: stats.maxCombo || 0,
      });

      sessionStorage.setItem('typemaster_latest_result', JSON.stringify(result));
      sessionStorage.setItem(
        'typemaster_latest_gamif',
        JSON.stringify({
          xpGained: gamif.xpGained,
          newlyUnlockedBadges: gamif.newlyUnlockedBadges,
        })
      );
      navigate('/results');
    },
    [currentUser, language, navigate, selectedDuration, testMode]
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
    timeLeft,
    isCompleted,
    isActive,
    pressedKeys,
    combo,
    capsLockOn,
    wrongLayoutDetected,
    strictErrorFlash,
    ghostIndex,
    handleKeyDown,
    handleKeyUp,
    reset,
  } = useTypingEngine({
    targetText: testText,
    language,
    soundEnabled: settings.soundEnabled,
    soundProfile: settings.soundProfile || 'tactile',
    isTimed: testMode === 'timed',
    timeLimit: selectedDuration,
    strictMode: Boolean(settings.strictMode),
    virtualMapping: Boolean(settings.virtualMapping),
    ghostWpm: settings.ghostWpm || 0,
    onComplete: handleTestComplete,
  });

  const handleModeSwitch = (mode: TestMode) => {
    setTestMode(mode);
    if (mode === 'timed') {
      setShowCustomInput(false);
      const opt = DURATION_OPTIONS.find((d) => d.seconds === selectedDuration) || DURATION_OPTIONS[2];
      setTestText(generateRandomText(wordsPool, opt.wordsCount));
      reset(opt.seconds);
    } else if (mode === 'words') {
      setShowCustomInput(false);
      setTestText(generateRandomText(wordsPool, selectedWordCount));
      reset();
    } else {
      setShowCustomInput(true);
      const clean = customDraft.trim().replace(/\s+/g, ' ');
      if (clean) setTestText(clean);
      reset();
    }
  };

  const handleDurationChange = (seconds: number, wordsCount: number) => {
    setTestMode('timed');
    setSelectedDuration(seconds);
    setTestText(generateRandomText(wordsPool, wordsCount));
    reset(seconds);
  };

  const handleWordCountChange = (count: number) => {
    setTestMode('words');
    setSelectedWordCount(count);
    setTestText(generateRandomText(wordsPool, count));
    reset();
  };

  const handleApplyCustomText = () => {
    const clean = customDraft.trim().replace(/\s+/g, ' ');
    if (!clean) return;
    setTestText(clean);
    setShowCustomInput(false);
    reset();
  };

  const handleRestart = () => {
    if (testMode === 'timed') {
      const option = DURATION_OPTIONS.find((d) => d.seconds === selectedDuration) || DURATION_OPTIONS[2];
      setTestText(generateRandomText(wordsPool, option.wordsCount));
      reset(selectedDuration);
    } else if (testMode === 'words') {
      setTestText(generateRandomText(wordsPool, selectedWordCount));
      reset();
    } else {
      reset();
    }
  };

  const showKeyboard = settings.showKeyboard !== false;

  return (
    <div className="min-h-screen bg-warm-canvas text-stone-800 flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 py-6 flex flex-col gap-5">
        {/* Header navigation & Mode selector */}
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
                  แบบทดสอบความเร็ว — {language === 'th' ? 'ภาษาไทย 🇹🇭' : 'English 🇬🇧'}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-stone-900 mt-1">
                ทดสอบความเร็วการพิมพ์
              </h1>
            </div>
          </div>

          {/* Mode Tabs (only switchable before typing starts) */}
          {!isActive && (
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1 bg-[#fffefa] p-1 rounded-2xl border border-[#ded5c4] shadow-xs">
                <button
                  onClick={() => handleModeSwitch('timed')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                    testMode === 'timed'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  <Clock size={13} />
                  <span>จับเวลา</span>
                </button>
                <button
                  onClick={() => handleModeSwitch('words')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                    testMode === 'words'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  <Hash size={13} />
                  <span>จำนวนคำ</span>
                </button>
                <button
                  onClick={() => handleModeSwitch('custom')}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1 transition ${
                    testMode === 'custom'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:bg-stone-100'
                  }`}
                >
                  <FileText size={13} />
                  <span>ข้อความเอง</span>
                </button>
              </div>

              {testMode === 'timed' && (
                <div className="flex items-center gap-1 bg-[#fffefa] p-1 rounded-2xl border border-[#ded5c4] shadow-xs">
                  {DURATION_OPTIONS.map((opt) => (
                    <button
                      key={opt.seconds}
                      onClick={() => handleDurationChange(opt.seconds, opt.wordsCount)}
                      className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition ${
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

              {testMode === 'words' && (
                <div className="flex items-center gap-1 bg-[#fffefa] p-1 rounded-2xl border border-[#ded5c4] shadow-xs">
                  {WORD_COUNT_OPTIONS.map((count) => (
                    <button
                      key={count}
                      onClick={() => handleWordCountChange(count)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                        selectedWordCount === count
                          ? 'bg-amber-400 text-amber-950 shadow-sm font-black'
                          : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                      }`}
                    >
                      {count} คำ
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Custom Text Drawer */}
        {testMode === 'custom' && showCustomInput && !isActive && (
          <div className="bg-[#fffefa] border border-[#e2dbce] rounded-2xl p-4 shadow-warm-card space-y-3">
            <label className="text-xs font-bold text-stone-700 block">
              วางข้อความภาษาไทย ภาษาอังกฤษ หรือโค้ดที่ต้องการทดสอบพิมพ์:
            </label>
            <textarea
              rows={3}
              value={customDraft}
              onChange={(e) => setCustomDraft(e.target.value)}
              className="w-full bg-[#f8f6f0] text-stone-900 p-3 rounded-xl border border-[#ded5c4] text-sm focus:outline-none focus:ring-2 focus:ring-amber-500/40"
              placeholder="พิมพ์หรือวางข้อความที่นี่..."
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={handleApplyCustomText}
                className="bg-amber-500 hover:bg-amber-600 text-stone-950 font-black px-4 py-2 rounded-xl text-xs transition shadow-sm"
              >
                เริ่มพิมพ์ข้อความนี้
              </button>
            </div>
          </div>
        )}

        {/* Controls Bar */}
        <div className="flex flex-wrap items-center gap-2 bg-[#fffefa] border border-[#e2dbce] rounded-2xl px-4 py-2.5 shadow-xs">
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
              <option value={30}>30 WPM</option>
              <option value={45}>45 WPM</option>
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
          timeSeconds={testMode === 'timed' ? timeLeft : elapsedSec}
          isCountdown={testMode === 'timed'}
          progress={progress}
          combo={combo}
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
          ghostIndex={ghostIndex}
          capsLockOn={capsLockOn}
          wrongLayoutDetected={wrongLayoutDetected}
          language={language}
          strictErrorFlash={strictErrorFlash}
          onEnableVirtualMapping={() => updateSettings({ virtualMapping: true })}
        />

        {/* Virtual Keyboard */}
        {showKeyboard && (
          <VirtualKeyboard
            language={language}
            targetChar={currentTargetChar}
            pressedKeys={pressedKeys}
          />
        )}
      </main>
    </div>
  );
}
