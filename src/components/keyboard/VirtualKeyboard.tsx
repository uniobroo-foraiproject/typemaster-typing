import React, { useMemo } from 'react';
import type { Language, KeyInfo, FingerName } from '../../types';
import { englishLayout, thaiLayout, fingerColors } from '../../data/keyboardLayouts';
import { Key } from './Key';

interface VirtualKeyboardProps {
  language: Language;
  targetChar?: string;
  pressedKeys?: Set<string>;
  mode?: 'practice' | 'heatmap';
  heatmapData?: Record<string, number>;
}

const fingerLabelsTh: Record<FingerName, string> = {
  leftPinky: 'นิ้วก้อยซ้าย',
  leftRing: 'นิ้วนางซ้าย',
  leftMiddle: 'นิ้วกลางซ้าย',
  leftIndex: 'นิ้วชี้ซ้าย',
  leftThumb: 'นิ้วโป้ง',
  rightThumb: 'นิ้วโป้ง',
  rightIndex: 'นิ้วชี้ขวา',
  rightMiddle: 'นิ้วกลางขวา',
  rightRing: 'นิ้วนางขวา',
  rightPinky: 'นิ้วก้อยขวา',
};

export const VirtualKeyboard: React.FC<VirtualKeyboardProps> = ({
  language,
  targetChar = '',
  pressedKeys = new Set(),
  mode = 'practice',
  heatmapData = {},
}) => {
  const layout = language === 'th' ? thaiLayout : englishLayout;

  // Max error count for heatmap normalization
  const maxErrors = useMemo(() => {
    const vals = Object.values(heatmapData);
    return vals.length > 0 ? Math.max(...vals, 1) : 1;
  }, [heatmapData]);

  // Find target key and whether Shift is needed
  const targetInfo = useMemo<{
    keyInfo: KeyInfo | null;
    isShiftRequired: boolean;
    targetShiftKey: 'Shift' | 'ShiftRight' | null;
  }>(() => {
    if (!targetChar || mode === 'heatmap') {
      return { keyInfo: null, isShiftRequired: false, targetShiftKey: null };
    }

    for (const row of layout) {
      for (const item of row) {
        if (item.label === targetChar || item.key === targetChar) {
          return { keyInfo: item, isShiftRequired: false, targetShiftKey: null };
        }
        if (item.shiftLabel === targetChar) {
          const isLeftHand = item.finger.startsWith('left');
          const targetShiftKey = isLeftHand ? 'ShiftRight' : 'Shift';
          return { keyInfo: item, isShiftRequired: true, targetShiftKey };
        }
      }
    }

    if (targetChar === ' ') {
      return {
        keyInfo: { key: ' ', label: ' ', finger: 'leftThumb', row: 4, width: 6.25 },
        isShiftRequired: false,
        targetShiftKey: null,
      };
    }

    return { keyInfo: null, isShiftRequired: false, targetShiftKey: null };
  }, [layout, mode, targetChar]);

  const activeFinger = targetInfo.keyInfo?.finger;

  return (
    <div className="w-full max-w-4xl mx-auto bg-[#ede7dc]/90 border-2 border-[#ddd5c5] rounded-3xl p-4 sm:p-6 shadow-warm-card backdrop-blur-sm">
      {/* Header banner: Practice guide OR Heatmap legend */}
      {mode === 'heatmap' ? (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3.5 border-b border-[#ded6c5]">
          <span className="text-xs sm:text-sm font-bold text-stone-700">
            แผนที่ความร้อนจุดพิมพ์ผิด (Keyboard Error Heatmap)
          </span>
          <div className="flex items-center gap-2 text-xs font-semibold text-stone-600">
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-[#fffefc] border border-[#ded5c4]" /> แม่นยำ
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-amber-300 border border-amber-400" /> ผิดปานกลาง
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-rose-500 border border-rose-600" /> ผิดบ่อย
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3.5 border-b border-[#ded6c5]">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-stone-600">ปุ่มถัดไป:</span>
            <span className="inline-flex items-center justify-center min-w-9 h-9 px-2.5 bg-amber-100/90 border border-amber-300/80 rounded-xl text-amber-950 font-black text-base shadow-sm">
              {targetChar === ' ' ? 'Space' : targetChar || '—'}
            </span>
            {targetInfo.isShiftRequired && (
              <span className="text-xs bg-orange-100 text-orange-950 px-2.5 py-1 rounded-lg font-bold border border-orange-300 animate-pulse shadow-sm">
                กด Shift {targetInfo.targetShiftKey === 'ShiftRight' ? 'ขวา' : 'ซ้าย'} ร่วมด้วย
              </span>
            )}
          </div>

          {activeFinger && (
            <div className="flex items-center gap-2 text-xs sm:text-sm font-medium">
              <span className="text-stone-600">คำแนะนำนิ้ว:</span>
              <span
                className="px-3 py-1 rounded-full text-white font-bold flex items-center gap-1.5 shadow-sm text-xs sm:text-sm"
                style={{ backgroundColor: fingerColors[activeFinger] }}
              >
                <span className="w-2 h-2 rounded-full bg-white/90 animate-ping"></span>
                {fingerLabelsTh[activeFinger]}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Keyboard grid */}
      <div className="flex flex-col gap-1.5 sm:gap-2 overflow-x-auto pb-1">
        {layout.map((row, rowIndex) => (
          <div
            key={rowIndex}
            className={`flex gap-1 sm:gap-1.5 justify-center ${
              rowIndex === 4 ? 'px-12 sm:px-24' : ''
            }`}
          >
            {row.map((item, keyIndex) => {
              const isTarget = targetInfo.keyInfo
                ? targetInfo.keyInfo.key === item.key &&
                  targetInfo.keyInfo.row === item.row
                : false;

              const isPressed = Boolean(
                pressedKeys.has(item.key.toLowerCase()) ||
                  pressedKeys.has(item.label) ||
                  (item.shiftLabel && pressedKeys.has(item.shiftLabel))
              );

              const errCount =
                mode === 'heatmap'
                  ? (heatmapData[item.label] || 0) +
                    (item.shiftLabel && item.shiftLabel !== item.label
                      ? heatmapData[item.shiftLabel] || 0
                      : 0)
                  : undefined;

              const intensity =
                mode === 'heatmap'
                  ? Math.min(1, (errCount || 0) / maxErrors)
                  : undefined;

              return (
                <Key
                  key={`${rowIndex}-${keyIndex}-${item.key}`}
                  keyInfo={item}
                  isTarget={isTarget}
                  isPressed={isPressed}
                  isShiftRequired={Boolean(targetInfo.isShiftRequired)}
                  targetShiftKey={targetInfo.targetShiftKey || undefined}
                  heatmapIntensity={intensity}
                  errorCount={errCount}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Finger color legend */}
      {mode === 'practice' && (
        <div className="mt-4 pt-3.5 border-t border-[#ded6c5] flex flex-wrap items-center justify-center gap-3.5 text-[11px] sm:text-xs text-stone-600">
          <span className="font-bold text-stone-700">ตำแหน่งนิ้ว:</span>
          <div className="flex items-center gap-1.5 bg-[#fffdfa] px-2 py-0.5 rounded-md border border-[#e2dbce] shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: fingerColors.leftPinky }}></span>
            <span>ก้อย</span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#fffdfa] px-2 py-0.5 rounded-md border border-[#e2dbce] shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: fingerColors.leftRing }}></span>
            <span>นาง</span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#fffdfa] px-2 py-0.5 rounded-md border border-[#e2dbce] shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: fingerColors.leftMiddle }}></span>
            <span>กลาง</span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#fffdfa] px-2 py-0.5 rounded-md border border-[#e2dbce] shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: fingerColors.leftIndex }}></span>
            <span>ชี้ซ้าย</span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#fffdfa] px-2 py-0.5 rounded-md border border-[#e2dbce] shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: fingerColors.rightIndex }}></span>
            <span>ชี้ขวา</span>
          </div>
          <div className="flex items-center gap-1.5 bg-[#fffdfa] px-2 py-0.5 rounded-md border border-[#e2dbce] shadow-xs">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: fingerColors.leftThumb }}></span>
            <span>โป้ง (Space)</span>
          </div>
        </div>
      )}
    </div>
  );
};
