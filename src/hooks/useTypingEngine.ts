import { useState, useEffect, useRef, useCallback } from 'react';
import type { Language, SoundProfile, TypingStats, WpmDataPoint } from '../types';
import {
  calculateWPM,
  calculateRawWPM,
  calculateAccuracy,
  calculateConsistency,
} from '../lib/utils';
import { soundManager } from '../lib/sound';
import { mapPhysicalCodeToChar } from '../data/keyboardLayouts';

interface UseTypingEngineProps {
  targetText: string;
  language?: Language;
  soundEnabled?: boolean;
  soundProfile?: SoundProfile;
  isTimed?: boolean;
  timeLimit?: number; // in seconds
  strictMode?: boolean;
  virtualMapping?: boolean;
  ghostWpm?: number;
  onComplete?: (stats: TypingStats) => void;
}

export function useTypingEngine({
  targetText,
  language = 'th',
  soundEnabled = true,
  soundProfile = 'tactile',
  isTimed = false,
  timeLimit = 60,
  strictMode = false,
  virtualMapping = false,
  ghostWpm = 0,
  onComplete,
}: UseTypingEngineProps) {
  const [input, setInput] = useState<string>('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(timeLimit);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [errorMap, setErrorMap] = useState<Record<string, number>>({});
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());

  const [combo, setCombo] = useState<number>(0);
  const [maxCombo, setMaxCombo] = useState<number>(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState<number>(0);
  const [capsLockOn, setCapsLockOn] = useState<boolean>(false);
  const [wrongLayoutDetected, setWrongLayoutDetected] = useState<boolean>(false);
  const [strictErrorFlash, setStrictErrorFlash] = useState<boolean>(false);
  const [lastKeyCorrect, setLastKeyCorrect] = useState<boolean | null>(null);

  const timerRef = useRef<number | null>(null);
  const flashTimeoutRef = useRef<number | null>(null);
  const isCompletedRef = useRef<boolean>(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  // Refs for accurate stats inside timers and immediate final-keystroke completion
  const wpmHistoryRef = useRef<WpmDataPoint[]>([]);
  const lastRecordedSecRef = useRef<number>(0);
  const secondErrorsRef = useRef<number>(0);

  const targetChars = Array.from(targetText);
  const inputChars = Array.from(input);
  const currentIndex = inputChars.length;
  const currentTargetChar = targetChars[currentIndex] || '';

  // Live characters count
  let correctChars = 0;
  let incorrectChars = 0;
  for (let i = 0; i < inputChars.length; i++) {
    if (i < targetChars.length && inputChars[i] === targetChars[i]) {
      correctChars++;
    } else {
      incorrectChars++;
    }
  }

  // Elapsed time in ms
  const elapsedMs = startTime && currentTime ? Math.max(0, currentTime - startTime) : 0;
  const elapsedSec = Math.floor(elapsedMs / 1000);

  // Live WPM, Raw WPM and Accuracy
  const wpm = calculateWPM(correctChars, elapsedMs);
  const effectiveTotalKeys = Math.max(inputChars.length, totalKeystrokes);
  const rawWpm = calculateRawWPM(effectiveTotalKeys, elapsedMs);
  const strictAdjustedCorrect = strictMode
    ? Math.max(0, effectiveTotalKeys - Object.values(errorMap).reduce((a, b) => a + b, 0))
    : correctChars;
  const accuracy = strictMode
    ? calculateAccuracy(strictAdjustedCorrect, effectiveTotalKeys)
    : calculateAccuracy(correctChars, inputChars.length);
  const progress =
    targetChars.length > 0
      ? Math.min(100, Math.round((currentIndex / targetChars.length) * 100))
      : 0;

  // Ghost pacemaker character position
  const ghostIndex =
    ghostWpm > 0 && startTime
      ? Math.min(targetChars.length, Math.floor((elapsedMs / 60000) * ghostWpm * 5))
      : -1;

  // Keep latest live snapshot in ref so timed countdown can finish cleanly
  const liveSnapshotRef = useRef({
    correctChars,
    incorrectChars,
    totalInputLen: inputChars.length,
    effectiveTotalKeys,
    errorMap,
    maxCombo,
    elapsedMs,
    elapsedSec,
    timeLeft,
    accuracy,
  });
  liveSnapshotRef.current = {
    correctChars,
    incorrectChars,
    totalInputLen: inputChars.length,
    effectiveTotalKeys,
    errorMap,
    maxCombo,
    elapsedMs,
    elapsedSec,
    timeLeft,
    accuracy,
  };

  // Complete helper supporting optional final-keystroke override
  const finishTyping = useCallback(
    (override?: {
      correctChars: number;
      incorrectChars: number;
      totalChars: number;
      effectiveTotalKeys: number;
      errorMap: Record<string, number>;
      maxCombo: number;
      elapsedMs: number;
      elapsedSec: number;
      accuracy: number;
    }) => {
      if (isCompletedRef.current) return;
      isCompletedRef.current = true;
      if (timerRef.current) clearInterval(timerRef.current);
      setIsCompleted(true);

      if (soundEnabled) {
        soundManager.playSuccess();
      }

      const snap = liveSnapshotRef.current;
      const finalElapsedMs = Math.max(500, override ? override.elapsedMs : snap.elapsedMs);
      const finalCorrect = override ? override.correctChars : snap.correctChars;
      const finalIncorrect = override ? override.incorrectChars : snap.incorrectChars;
      const finalTotalChars = override ? override.totalChars : snap.totalInputLen;
      const finalKeystrokes = override ? override.effectiveTotalKeys : snap.effectiveTotalKeys;
      const finalErrors = override ? override.errorMap : snap.errorMap;
      const finalMaxCombo = override ? override.maxCombo : snap.maxCombo;
      const finalAccuracy = override ? override.accuracy : snap.accuracy;

      const finalWpm = calculateWPM(finalCorrect, finalElapsedMs);
      const finalRawWpm = calculateRawWPM(finalKeystrokes, finalElapsedMs);

      const history = [...wpmHistoryRef.current];
      const finalSec = Math.max(1, override ? override.elapsedSec : isTimed ? timeLimit - snap.timeLeft : snap.elapsedSec);
      if (history.length === 0 || history[history.length - 1].second < finalSec) {
        history.push({
          second: finalSec,
          wpm: finalWpm,
          rawWpm: finalRawWpm,
          errors: secondErrorsRef.current,
        });
      }

      const consistency = calculateConsistency(history.map((h) => h.wpm));

      const finalStats: TypingStats = {
        wpm: finalWpm,
        rawWpm: finalRawWpm,
        accuracy: finalAccuracy,
        consistency,
        maxCombo: finalMaxCombo,
        wpmHistory: history,
        correctChars: finalCorrect,
        incorrectChars: finalIncorrect,
        totalChars: finalTotalChars,
        elapsedTime: isTimed ? Math.max(1, timeLimit - snap.timeLeft) : Math.max(1, Math.round(finalElapsedMs / 1000)),
        errorMap: finalErrors,
      };

      if (onCompleteRef.current) {
        onCompleteRef.current(finalStats);
      }
    },
    [isTimed, soundEnabled, timeLimit]
  );

  // Timed mode countdown timer + per-second telemetry sampler
  useEffect(() => {
    if (!isTimed || !startTime || isCompleted) return;

    timerRef.current = window.setInterval(() => {
      const now = Date.now();
      setCurrentTime(now);
      const msPassed = now - startTime;
      const passed = Math.floor(msPassed / 1000);
      const remaining = Math.max(0, timeLimit - passed);
      setTimeLeft(remaining);

      if (passed >= 1 && passed > lastRecordedSecRef.current) {
        lastRecordedSecRef.current = passed;
        const snap = liveSnapshotRef.current;
        wpmHistoryRef.current.push({
          second: passed,
          wpm: calculateWPM(snap.correctChars, msPassed),
          rawWpm: calculateRawWPM(snap.effectiveTotalKeys, msPassed),
          errors: secondErrorsRef.current,
        });
        secondErrorsRef.current = 0;
      }

      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        finishTyping();
      }
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimed, startTime, isCompleted, timeLimit, finishTyping]);

  // Free-form practice mode timer + per-second telemetry sampler
  useEffect(() => {
    if (isTimed || !startTime || isCompleted) return;

    timerRef.current = window.setInterval(() => {
      const now = Date.now();
      setCurrentTime(now);
      const msPassed = now - startTime;
      const passed = Math.floor(msPassed / 1000);

      if (passed >= 1 && passed > lastRecordedSecRef.current) {
        lastRecordedSecRef.current = passed;
        const snap = liveSnapshotRef.current;
        wpmHistoryRef.current.push({
          second: passed,
          wpm: calculateWPM(snap.correctChars, msPassed),
          rawWpm: calculateRawWPM(snap.effectiveTotalKeys, msPassed),
          errors: secondErrorsRef.current,
        });
        secondErrorsRef.current = 0;
      }
    }, 150);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimed, startTime, isCompleted]);

  // Key press handling
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent | KeyboardEvent) => {
      if (isCompletedRef.current || isCompleted) return;

      // Detect CapsLock state
      if (typeof e.getModifierState === 'function') {
        setCapsLockOn(e.getModifierState('CapsLock'));
      }

      // Track pressed keys for virtual keyboard animation
      const virtualCharForPress = virtualMapping
        ? mapPhysicalCodeToChar(e.code, e.shiftKey, language)
        : null;

      setPressedKeys((prev) => {
        const next = new Set(prev);
        next.add(e.key.toLowerCase());
        if (virtualCharForPress) next.add(virtualCharForPress);
        return next;
      });

      // Ignore modifiers, navigation, and F1-F12 function keys (FIXED: allow capital 'F')
      if (
        e.ctrlKey ||
        e.metaKey ||
        e.altKey ||
        e.key === 'Shift' ||
        e.key === 'Control' ||
        e.key === 'Alt' ||
        e.key === 'Meta' ||
        e.key === 'CapsLock' ||
        e.key === 'Tab' ||
        e.key === 'Escape' ||
        e.key === 'Enter' ||
        e.key === 'Dead' ||
        e.key === 'Process' ||
        e.key.startsWith('Arrow') ||
        /^F\d+$/.test(e.key)
      ) {
        return;
      }

      // Handle Backspace
      if (e.key === 'Backspace') {
        e.preventDefault();
        setInput((prev) => {
          const arr = Array.from(prev);
          arr.pop();
          return arr.join('');
        });
        setLastKeyCorrect(null);
        return;
      }

      // Determine typed character (OS-Agnostic Virtual Mapping or native key)
      let typedChar = e.key;
      if (virtualMapping) {
        const mapped = mapPhysicalCodeToChar(e.code, e.shiftKey, language);
        if (mapped) {
          typedChar = mapped;
        }
      }

      // Only handle single printable character
      if (Array.from(typedChar).length !== 1) return;

      e.preventDefault();

      // Start timer on first valid keystroke
      const now = Date.now();
      const effectiveStartTime = startTime || now;
      if (!startTime) {
        setStartTime(now);
        setCurrentTime(now);
      } else {
        setCurrentTime(now);
      }

      const expectedChar = targetChars[currentIndex];
      const isMatch = typedChar === expectedChar;

      // Wrong OS keyboard layout detection (when not using Virtual Mapping)
      if (!virtualMapping && expectedChar) {
        if (language === 'th' && /[\u0E00-\u0E7F]/.test(expectedChar) && /^[a-zA-Z]$/.test(typedChar)) {
          setWrongLayoutDetected(true);
        } else if (language === 'en' && /^[a-zA-Z]$/.test(expectedChar) && /[\u0E00-\u0E7F]/.test(typedChar)) {
          setWrongLayoutDetected(true);
        } else if (
          (language === 'th' && /[\u0E00-\u0E7F]/.test(typedChar)) ||
          (language === 'en' && /^[a-zA-Z]$/.test(typedChar))
        ) {
          setWrongLayoutDetected(false);
        }
      } else {
        setWrongLayoutDetected(false);
      }

      const nextTotalKeys = Math.max(inputChars.length, totalKeystrokes) + 1;
      setTotalKeystrokes(nextTotalKeys);

      let updatedErrorMap = errorMap;
      let updatedCombo = combo;
      let updatedMaxCombo = maxCombo;

      if (isMatch) {
        updatedCombo = combo + 1;
        updatedMaxCombo = Math.max(maxCombo, updatedCombo);
        setCombo(updatedCombo);
        setMaxCombo(updatedMaxCombo);
        setLastKeyCorrect(true);

        if (soundEnabled) {
          if (updatedCombo === 20 || updatedCombo === 50 || updatedCombo === 100) {
            soundManager.playComboMilestone();
          } else {
            soundManager.playKeyClick(soundProfile);
          }
        }
      } else {
        updatedCombo = 0;
        setCombo(0);
        setLastKeyCorrect(false);
        secondErrorsRef.current += 1;

        if (soundEnabled) {
          soundManager.playError();
        }

        if (expectedChar) {
          updatedErrorMap = {
            ...errorMap,
            [expectedChar]: (errorMap[expectedChar] || 0) + 1,
          };
          setErrorMap(updatedErrorMap);
        }

        // Strict Mode blocks cursor advancement until fixed
        if (strictMode) {
          setStrictErrorFlash(true);
          if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current);
          flashTimeoutRef.current = window.setTimeout(() => {
            setStrictErrorFlash(false);
          }, 260);
          return;
        }
      }

      const newInput = input + typedChar;
      const newInputArr = Array.from(newInput);
      setInput(newInput);

      // Compute exact up-to-date counts for immediate completion check
      if (newInputArr.length >= targetChars.length) {
        const finalCorrect = correctChars + (isMatch ? 1 : 0);
        const finalIncorrect = incorrectChars + (isMatch ? 0 : 1);
        const finalElapsedMs = Math.max(500, now - effectiveStartTime);
        const finalSec = Math.max(1, Math.round(finalElapsedMs / 1000));
        const totalErrsCount = Object.values(updatedErrorMap).reduce((a, b) => a + b, 0);
        const finalAcc = strictMode
          ? calculateAccuracy(Math.max(0, nextTotalKeys - totalErrsCount), nextTotalKeys)
          : calculateAccuracy(finalCorrect, newInputArr.length);

        finishTyping({
          correctChars: finalCorrect,
          incorrectChars: finalIncorrect,
          totalChars: newInputArr.length,
          effectiveTotalKeys: nextTotalKeys,
          errorMap: updatedErrorMap,
          maxCombo: updatedMaxCombo,
          elapsedMs: finalElapsedMs,
          elapsedSec: finalSec,
          accuracy: finalAcc,
        });
      }
    },
    [
      combo,
      correctChars,
      currentIndex,
      errorMap,
      finishTyping,
      incorrectChars,
      input,
      inputChars.length,
      isCompleted,
      language,
      maxCombo,
      soundEnabled,
      soundProfile,
      startTime,
      strictMode,
      targetChars,
      totalKeystrokes,
      virtualMapping,
    ]
  );

  const handleKeyUp = useCallback(
    (e: React.KeyboardEvent | KeyboardEvent) => {
      const virtualNormal = virtualMapping ? mapPhysicalCodeToChar(e.code, false, language) : null;
      const virtualShift = virtualMapping ? mapPhysicalCodeToChar(e.code, true, language) : null;

      setPressedKeys((prev) => {
        const next = new Set(prev);
        next.delete(e.key.toLowerCase());
        if (virtualNormal) next.delete(virtualNormal);
        if (virtualShift) next.delete(virtualShift);
        return next;
      });
    },
    [language, virtualMapping]
  );

  // Reset engine for new text/exercise
  const reset = useCallback(
    (newTimeLimit?: number) => {
      isCompletedRef.current = false;
      setInput('');
      setStartTime(null);
      setCurrentTime(null);
      setTimeLeft(newTimeLimit || timeLimit);
      setIsCompleted(false);
      setErrorMap({});
      setPressedKeys(new Set());
      setCombo(0);
      setMaxCombo(0);
      setTotalKeystrokes(0);
      setWrongLayoutDetected(false);
      setStrictErrorFlash(false);
      setLastKeyCorrect(null);
      wpmHistoryRef.current = [];
      lastRecordedSecRef.current = 0;
      secondErrorsRef.current = 0;
      if (timerRef.current) clearInterval(timerRef.current);
      if (flashTimeoutRef.current) clearTimeout(flashTimeoutRef.current);
    },
    [timeLimit]
  );

  return {
    input,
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
    isActive: Boolean(startTime),
    pressedKeys,
    errorMap,
    combo,
    maxCombo,
    capsLockOn,
    wrongLayoutDetected,
    strictErrorFlash,
    ghostIndex,
    lastKeyCorrect,
    handleKeyDown,
    handleKeyUp,
    reset,
  };
}
