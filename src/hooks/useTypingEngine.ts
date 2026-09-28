import { useState, useEffect, useRef, useCallback } from 'react';
import type { TypingStats } from '../types';
import { calculateWPM, calculateAccuracy } from '../lib/utils';
import { soundManager } from '../lib/sound';

interface UseTypingEngineProps {
  targetText: string;
  soundEnabled?: boolean;
  isTimed?: boolean;
  timeLimit?: number; // in seconds
  onComplete?: (stats: TypingStats) => void;
}

export function useTypingEngine({
  targetText,
  soundEnabled = true,
  isTimed = false,
  timeLimit = 60,
  onComplete,
}: UseTypingEngineProps) {
  const [input, setInput] = useState<string>('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [currentTime, setCurrentTime] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(timeLimit);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [errorMap, setErrorMap] = useState<Record<string, number>>({});
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(new Set());

  const timerRef = useRef<number | null>(null);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const targetChars = Array.from(targetText);
  const inputChars = Array.from(input);
  const currentIndex = inputChars.length;
  const currentTargetChar = targetChars[currentIndex] || '';

  // Calculate live characters count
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
  const elapsedMs = startTime && currentTime ? currentTime - startTime : 0;
  const elapsedSec = Math.floor(elapsedMs / 1000);

  // WPM and Accuracy
  const wpm = calculateWPM(correctChars, elapsedMs);
  const accuracy = calculateAccuracy(correctChars, inputChars.length);
  const progress = targetChars.length > 0 ? Math.min(100, Math.round((currentIndex / targetChars.length) * 100)) : 0;

  // Complete helper
  const finishTyping = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsCompleted(true);

    if (soundEnabled) {
      soundManager.playSuccess();
    }

    const finalStats: TypingStats = {
      wpm: calculateWPM(correctChars, elapsedMs || 1000),
      accuracy: calculateAccuracy(correctChars, inputChars.length),
      correctChars,
      incorrectChars,
      totalChars: inputChars.length,
      elapsedTime: isTimed ? (timeLimit - timeLeft) : elapsedSec,
      errorMap,
    };

    if (onCompleteRef.current) {
      onCompleteRef.current(finalStats);
    }
  }, [correctChars, elapsedMs, errorMap, incorrectChars, inputChars.length, isTimed, soundEnabled, timeLeft, timeLimit, elapsedSec]);

  // Timed mode countdown timer
  useEffect(() => {
    if (!isTimed || !startTime || isCompleted) return;

    timerRef.current = window.setInterval(() => {
      const now = Date.now();
      setCurrentTime(now);
      const passed = Math.floor((now - startTime) / 1000);
      const remaining = Math.max(0, timeLimit - passed);
      setTimeLeft(remaining);

      if (remaining <= 0) {
        if (timerRef.current) clearInterval(timerRef.current);
        finishTyping();
      }
    }, 100);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimed, startTime, isCompleted, timeLimit, finishTyping]);

  // Free-form practice mode timer
  useEffect(() => {
    if (isTimed || !startTime || isCompleted) return;

    timerRef.current = window.setInterval(() => {
      setCurrentTime(Date.now());
    }, 200);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isTimed, startTime, isCompleted]);

  // Key press handling
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent | KeyboardEvent) => {
      if (isCompleted) return;

      // Track pressed keys for virtual keyboard animation
      setPressedKeys((prev) => {
        const next = new Set(prev);
        next.add(e.key.toLowerCase());
        return next;
      });

      // Ignore modifiers and function keys
      if (
        e.key === 'Shift' ||
        e.key === 'Control' ||
        e.key === 'Alt' ||
        e.key === 'Meta' ||
        e.key === 'CapsLock' ||
        e.key === 'Tab' ||
        e.key === 'Escape' ||
        e.key.startsWith('F')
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
        return;
      }

      // We only care about single printable characters
      if (e.key.length !== 1) return;

      e.preventDefault();

      // Start timer on first keystroke
      if (!startTime) {
        const now = Date.now();
        setStartTime(now);
        setCurrentTime(now);
      }

      const expectedChar = targetChars[currentIndex];
      const typedChar = e.key;

      if (typedChar === expectedChar) {
        if (soundEnabled) {
          soundManager.playKeyClick();
        }
      } else {
        if (soundEnabled) {
          soundManager.playError();
        }
        if (expectedChar) {
          setErrorMap((prev) => ({
            ...prev,
            [expectedChar]: (prev[expectedChar] || 0) + 1,
          }));
        }
      }

      const newInput = input + typedChar;
      setInput(newInput);

      // Check if finished practice text
      if (!isTimed && Array.from(newInput).length >= targetChars.length) {
        finishTyping();
      }
    },
    [currentIndex, finishTyping, input, isCompleted, soundEnabled, startTime, targetChars, isTimed]
  );

  const handleKeyUp = useCallback((e: React.KeyboardEvent | KeyboardEvent) => {
    setPressedKeys((prev) => {
      const next = new Set(prev);
      next.delete(e.key.toLowerCase());
      return next;
    });
  }, []);

  // Reset engine for new text/exercise
  const reset = useCallback(
    (newTimeLimit?: number) => {
      setInput('');
      setStartTime(null);
      setCurrentTime(null);
      setTimeLeft(newTimeLimit || timeLimit);
      setIsCompleted(false);
      setErrorMap({});
      setPressedKeys(new Set());
      if (timerRef.current) clearInterval(timerRef.current);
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
    accuracy,
    progress,
    elapsedSec,
    timeLeft,
    isCompleted,
    isActive: Boolean(startTime),
    pressedKeys,
    errorMap,
    handleKeyDown,
    handleKeyUp,
    reset,
  };
}
