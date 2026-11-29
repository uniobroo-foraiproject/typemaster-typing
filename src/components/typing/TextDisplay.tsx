import React, { useRef, useEffect, useState, useMemo } from 'react';
import { MousePointerClick, AlertTriangle, Sparkles } from 'lucide-react';
import type { Language } from '../../types';
import { isThaiCombiningMark, getThaiCharHint } from '../../lib/utils';

interface TextDisplayProps {
  targetChars: string[];
  inputChars: string[];
  currentIndex: number;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onKeyUp: (e: React.KeyboardEvent) => void;
  isActive: boolean;
  disabled?: boolean;
  ghostIndex?: number;
  capsLockOn?: boolean;
  wrongLayoutDetected?: boolean;
  language?: Language;
  strictErrorFlash?: boolean;
  onEnableVirtualMapping?: () => void;
}

interface CharToken {
  char: string;
  index: number;
}

export const TextDisplay: React.FC<TextDisplayProps> = ({
  targetChars,
  inputChars,
  currentIndex,
  onKeyDown,
  onKeyUp,
  disabled = false,
  ghostIndex = -1,
  capsLockOn = false,
  wrongLayoutDetected = false,
  language = 'th',
  strictErrorFlash = false,
  onEnableVirtualMapping,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(true);

  useEffect(() => {
    if (!disabled && containerRef.current) {
      containerRef.current.focus();
    }
  }, [disabled]);

  // Group characters into word chunks & spaces so Thai/English words never wrap mid-word,
  // and characters inside each word render inline so Thai tone/vowel marks combine naturally!
  const segments = useMemo(() => {
    const groups: Array<{ type: 'word' | 'space'; tokens: CharToken[] }> = [];
    let currentWord: CharToken[] = [];

    targetChars.forEach((char, index) => {
      if (char === ' ') {
        if (currentWord.length > 0) {
          groups.push({ type: 'word', tokens: currentWord });
          currentWord = [];
        }
        groups.push({ type: 'space', tokens: [{ char, index }] });
      } else {
        currentWord.push({ char, index });
      }
    });

    if (currentWord.length > 0) {
      groups.push({ type: 'word', tokens: currentWord });
    }

    return groups;
  }, [targetChars]);

  const currentChar = targetChars[currentIndex] || '';
  const combiningHint =
    language === 'th' && currentChar && isThaiCombiningMark(currentChar)
      ? getThaiCharHint(currentChar)
      : null;

  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-2">
      {/* Contextual Warnings: Wrong OS Keyboard Layout or CapsLock */}
      {(wrongLayoutDetected || (capsLockOn && language === 'en')) && (
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 rounded-2xl bg-amber-100/90 border border-amber-300 text-amber-950 text-xs font-bold shadow-xs">
          <div className="flex items-center gap-2">
            <AlertTriangle size={16} className="text-amber-700 shrink-0" />
            <span>
              {wrongLayoutDetected
                ? `ดูเหมือนแป้นพิมพ์ระบบของคุณไม่ได้ตั้งเป็น ${
                    language === 'th' ? 'ภาษาไทย' : 'English'
                  } อยู่!`
                : 'ตรวจพบว่าปุ่ม Caps Lock เปิดอยู่ (ตัวอักษรจะเป็นพิมพ์ใหญ่ทั้งหมด)'}
            </span>
          </div>
          {wrongLayoutDetected && onEnableVirtualMapping && (
            <button
              type="button"
              onClick={onEnableVirtualMapping}
              className="bg-amber-500 hover:bg-amber-600 text-stone-950 px-3 py-1 rounded-xl text-xs font-black transition flex items-center gap-1 shadow-xs"
            >
              <Sparkles size={13} />
              <span>เปิดโหมดพิมพ์ไม่ต้องสลับภาษา</span>
            </button>
          )}
        </div>
      )}

      <div
        ref={containerRef}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onKeyUp={onKeyUp}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className={`
          relative w-full min-h-[160px] p-6 sm:p-8 pt-10 rounded-3xl
          bg-[#fffefa] border-2 select-none shadow-warm-card transition-all duration-200
          font-thai-reader text-2xl sm:text-3xl leading-[1.9] flex flex-wrap items-baseline content-start
          ${strictErrorFlash ? 'animate-shake border-rose-500 ring-4 ring-rose-200/70' : ''}
          ${
            disabled
              ? 'opacity-60 cursor-not-allowed border-[#e0d8ca]'
              : strictErrorFlash
              ? ''
              : isFocused
              ? 'border-indigo-500 ring-4 ring-indigo-200/50 cursor-text'
              : 'border-[#e0d8ca] hover:border-amber-400/80 cursor-pointer'
          }
        `}
        onClick={() => containerRef.current?.focus()}
      >
        {/* Top-right floating hint when target char is a Thai upper/lower combining mark */}
        {combiningHint && !disabled && (
          <div className="absolute right-4 top-3 bg-indigo-50 border border-indigo-200 text-indigo-900 px-3 py-1 rounded-xl text-xs font-bold font-sans flex items-center gap-1.5 shadow-xs z-10">
            <span className="text-stone-500 font-medium">ตัวถัดไป:</span>
            <span className="text-base font-black text-indigo-700 font-thai-reader leading-none">
              ◌{currentChar}
            </span>
            <span className="text-indigo-700">({combiningHint})</span>
          </div>
        )}

        {/* Blurred overlay warning if focus is lost during test */}
        {!isFocused && !disabled && (
          <div className="absolute inset-0 bg-[#f7f4ee]/85 backdrop-blur-[2px] rounded-3xl z-20 flex items-center justify-center gap-2 text-sm sm:text-base font-bold text-stone-800 font-sans cursor-pointer transition">
            <MousePointerClick className="text-indigo-600 animate-bounce" size={22} />
            <span>คลิกที่นี่เพื่อโฟกัสและเริ่มพิมพ์ต่อ</span>
          </div>
        )}

        {segments.map((seg, segIdx) => {
          if (seg.type === 'space') {
            const { index } = seg.tokens[0];
            const isTyped = index < inputChars.length;
            const isCurrent = index === currentIndex;
            const isIncorrect = isTyped && inputChars[index] !== ' ';
            const isGhost = index === ghostIndex;

            return (
              <span
                key={`sp-${segIdx}`}
                className={`relative inline-block px-1 rounded ${
                  isIncorrect ? 'bg-rose-100/90 text-rose-600 underline decoration-rose-500' : ''
                } ${isCurrent ? 'bg-indigo-100/90 rounded' : ''}`}
              >
                {isCurrent && (
                  <span className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-indigo-600 animate-pulse rounded-full shadow-[0_0_8px_rgba(79,70,229,0.8)]" />
                )}
                {isGhost && !isCurrent && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-0.5 bg-amber-500/80 rounded-full"
                    title="Ghost Pacemaker"
                  />
                )}
                <span className="opacity-40">{isIncorrect ? '␣' : '\u00A0'}</span>
              </span>
            );
          }

          return (
            <span key={`w-${segIdx}`} className="inline-block whitespace-nowrap">
              {seg.tokens.map(({ char, index }) => {
                const isTyped = index < inputChars.length;
                const isCurrent = index === currentIndex;
                const isCorrect = isTyped && inputChars[index] === char;
                const isIncorrect = isTyped && inputChars[index] !== char;
                const isGhost = index === ghostIndex;

                return (
                  <span
                    key={index}
                    className={`
                      relative inline transition-colors duration-75
                      ${isCorrect ? 'text-emerald-700 font-medium' : ''}
                      ${
                        isIncorrect
                          ? 'text-rose-600 bg-rose-100/90 underline decoration-rose-500 decoration-2 font-medium rounded-xs'
                          : ''
                      }
                      ${!isTyped && !isCurrent ? 'text-stone-400' : ''}
                      ${isCurrent ? 'text-indigo-950 bg-indigo-100/90 font-bold rounded-xs px-[1px]' : ''}
                    `}
                  >
                    {isCurrent && (
                      <span className="absolute -left-0.5 top-0.5 bottom-0.5 w-0.5 bg-indigo-600 animate-pulse rounded-full shadow-[0_0_8px_rgba(79,70,229,0.8)]" />
                    )}
                    {isGhost && !isCurrent && (
                      <span
                        className="absolute -left-0.5 top-0.5 bottom-0.5 w-0.5 bg-amber-500/85 rounded-full"
                        title="Ghost Pacemaker"
                      />
                    )}
                    {char}
                  </span>
                );
              })}
            </span>
          );
        })}

        {/* Helper text when idle */}
        {currentIndex === 0 && isFocused && !disabled && (
          <div className="absolute right-5 bottom-3.5 text-xs font-semibold text-stone-500 pointer-events-none bg-[#f5f1e8] px-3 py-1 rounded-xl border border-[#ded5c4] font-sans">
            เคาะแป้นพิมพ์เพื่อเริ่มพิมพ์...
          </div>
        )}
      </div>
    </div>
  );
};
