import React from 'react';
import { Gauge, Target, Clock, RotateCcw, Flame } from 'lucide-react';
import { formatTime } from '../../lib/utils';

interface TypingStatsBarProps {
  wpm: number;
  rawWpm?: number;
  accuracy: number;
  timeSeconds: number;
  isCountdown?: boolean;
  progress?: number;
  combo?: number;
  onReset?: () => void;
}

export const TypingStatsBar: React.FC<TypingStatsBarProps> = ({
  wpm,
  rawWpm,
  accuracy,
  timeSeconds,
  isCountdown = false,
  progress,
  combo = 0,
  onReset,
}) => {
  return (
    <div className="w-full max-w-4xl mx-auto flex flex-col gap-2.5">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#fffefb] border border-[#e2dbce] rounded-2xl px-5 py-3.5 shadow-warm-card text-sm">
        <div className="flex flex-wrap items-center gap-4 sm:gap-6">
          {/* WPM */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200/90 flex items-center justify-center text-indigo-700">
              <Gauge size={19} />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-stone-500 block leading-tight">ความเร็ว</span>
              <div className="flex items-baseline gap-1.5">
                <span className="text-xl font-black text-indigo-700 leading-tight">
                  {wpm} <span className="text-xs font-semibold text-stone-400">WPM</span>
                </span>
                {typeof rawWpm === 'number' && rawWpm > wpm && (
                  <span className="text-[11px] font-medium text-stone-400">
                    (ดิบ {rawWpm})
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Accuracy */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/90 flex items-center justify-center text-emerald-700">
              <Target size={19} />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-stone-500 block leading-tight">ความแม่นยำ</span>
              <span className="text-xl font-black text-emerald-700 leading-tight">
                {accuracy}%
              </span>
            </div>
          </div>

          {/* Time */}
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl border flex items-center justify-center ${
                isCountdown && timeSeconds <= 10
                  ? 'bg-rose-50 border-rose-200 text-rose-600 animate-pulse'
                  : 'bg-amber-50 border-amber-200 text-amber-700'
              }`}
            >
              <Clock size={19} />
            </div>
            <div>
              <span className="text-[11px] font-semibold text-stone-500 block leading-tight">
                {isCountdown ? 'เวลาที่เหลือ' : 'เวลา'}
              </span>
              <span
                className={`text-xl font-black leading-tight ${
                  isCountdown && timeSeconds <= 10 ? 'text-rose-600' : 'text-stone-800'
                }`}
              >
                {formatTime(timeSeconds)}
              </span>
            </div>
          </div>

          {/* Live Combo Badge */}
          {combo >= 5 && (
            <div
              className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl text-xs font-black border transition-transform ${
                combo >= 50
                  ? 'bg-rose-100 text-rose-800 border-rose-300 scale-105 shadow-sm'
                  : combo >= 20
                  ? 'bg-amber-100 text-amber-900 border-amber-300'
                  : 'bg-orange-50 text-orange-800 border-orange-200'
              }`}
            >
              <Flame size={14} className={combo >= 20 ? 'animate-bounce' : ''} />
              <span>{combo}x Combo</span>
            </div>
          )}
        </div>

        {/* Reset button */}
        {onReset && (
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs font-bold text-stone-700 hover:text-indigo-700 bg-[#f5f1e8] hover:bg-[#ede7da] border border-[#ded5c4] px-3.5 py-2 rounded-xl transition shadow-xs active:translate-y-0.5"
            title="เริ่มใหม่"
          >
            <RotateCcw size={14} />
            <span>เริ่มใหม่</span>
          </button>
        )}
      </div>

      {/* Progress bar */}
      {typeof progress === 'number' && (
        <div className="w-full bg-[#e8e2d4] h-2.5 rounded-full overflow-hidden shadow-inner">
          <div
            className="bg-gradient-to-r from-amber-500 via-indigo-600 to-pink-500 h-full transition-all duration-150 ease-out rounded-full shadow-sm"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
};
