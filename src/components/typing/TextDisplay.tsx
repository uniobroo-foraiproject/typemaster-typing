import React, { useRef, useEffect, useState } from 'react';
import { MousePointerClick } from 'lucide-react';

interface TextDisplayProps {
  targetChars: string[];
  inputChars: string[];
  currentIndex: number;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onKeyUp: (e: React.KeyboardEvent) => void;
  isActive: boolean;
  disabled?: boolean;
}

export const TextDisplay: React.FC<TextDisplayProps> = ({
  targetChars,
  inputChars,
  currentIndex,
  onKeyDown,
  onKeyUp,
  disabled = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFocused, setIsFocused] = useState(true);

  // Auto-focus container when mounted or clicked
  useEffect(() => {
    if (!disabled && containerRef.current) {
      containerRef.current.focus();
    }
  }, [disabled]);

  return (
    <div
      ref={containerRef}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onKeyUp={onKeyUp}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      className={`
        relative w-full max-w-4xl mx-auto min-h-[150px] p-6 sm:p-8 rounded-3xl
        bg-[#fffefa] border-2 select-none shadow-warm-card transition-all duration-200
        font-thai-reader text-2xl sm:text-3xl leading-relaxed flex flex-wrap items-center content-start gap-y-3
        ${
          disabled
            ? 'opacity-60 cursor-not-allowed border-[#e0d8ca]'
            : isFocused
            ? 'border-indigo-500 ring-4 ring-indigo-200/50 cursor-text'
            : 'border-[#e0d8ca] hover:border-amber-400/80 cursor-pointer'
        }
      `}
      onClick={() => containerRef.current?.focus()}
    >
      {/* Blurred overlay warning if focus is lost during test */}
      {!isFocused && !disabled && (
        <div className="absolute inset-0 bg-[#f7f4ee]/85 backdrop-blur-[2px] rounded-3xl z-20 flex items-center justify-center gap-2 text-sm sm:text-base font-bold text-stone-800 font-sans cursor-pointer transition">
          <MousePointerClick className="text-indigo-600 animate-bounce" size={22} />
          <span>คลิกที่นี่เพื่อโฟกัสและเริ่มพิมพ์ต่อ</span>
        </div>
      )}

      {targetChars.map((char, idx) => {
        const isTyped = idx < inputChars.length;
        const isCurrent = idx === currentIndex;
        const isCorrect = isTyped && inputChars[idx] === char;
        const isIncorrect = isTyped && inputChars[idx] !== char;

        return (
          <span
            key={idx}
            className={`
              relative inline-block transition-colors duration-75 px-0.5 rounded tracking-normal
              ${isCorrect ? 'text-emerald-700 font-medium' : ''}
              ${isIncorrect ? 'text-rose-600 bg-rose-100/90 underline decoration-rose-500 decoration-2 font-medium' : ''}
              ${!isTyped && !isCurrent ? 'text-stone-400' : ''}
              ${isCurrent ? 'text-indigo-950 bg-indigo-100/90 font-bold rounded' : ''}
            `}
          >
            {/* Blinking cursor for active character */}
            {isCurrent && (
              <span className="absolute -left-0.5 top-1 bottom-1 w-0.5 bg-indigo-600 animate-pulse rounded-full shadow-[0_0_8px_rgba(79,70,229,0.8)]" />
            )}

            {/* Display space character with visual indicator if needed */}
            {char === ' ' ? (
              <span className="opacity-40">{isIncorrect ? '␣' : '\u00A0'}</span>
            ) : (
              char
            )}
          </span>
        );
      })}

      {/* Helper text when idle */}
      {currentIndex === 0 && isFocused && (
        <div className="absolute right-5 bottom-4 text-xs font-semibold text-stone-500 pointer-events-none bg-[#f5f1e8] px-3 py-1.5 rounded-xl border border-[#ded5c4] font-sans">
          เคาะแป้นพิมพ์เพื่อเริ่มพิมพ์...
        </div>
      )}
    </div>
  );
};
