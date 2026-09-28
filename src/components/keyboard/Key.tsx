import React from 'react';
import type { KeyInfo } from '../../types';
import { fingerColors } from '../../data/keyboardLayouts';

interface KeyProps {
  keyInfo: KeyInfo;
  isTarget: boolean;
  isPressed: boolean;
  isShiftRequired: boolean;
  targetShiftKey?: 'Shift' | 'ShiftRight' | null;
}

export const Key: React.FC<KeyProps> = ({
  keyInfo,
  isTarget,
  isPressed,
  isShiftRequired,
  targetShiftKey,
}) => {
  const isShiftKey = keyInfo.key === 'Shift' || keyInfo.key === 'ShiftRight';
  const shouldHighlightShift =
    isShiftRequired && isShiftKey && (targetShiftKey ? keyInfo.key === targetShiftKey : true);

  const isHighlighted = isTarget || shouldHighlightShift;
  const fingerColor = fingerColors[keyInfo.finger];

  // Dynamic width calculation
  const getWidthClass = (width?: number) => {
    if (!width) return 'flex-1 min-w-[2.2rem] sm:min-w-[2.6rem]';
    if (width === 6.25) return 'flex-[6.25] min-w-[12rem] sm:min-w-[16rem]';
    if (width >= 2.5) return 'flex-[2.5] min-w-[5rem] sm:min-w-[6rem]';
    if (width >= 2) return 'flex-[2] min-w-[4rem] sm:min-w-[5rem]';
    if (width >= 1.5) return 'flex-[1.5] min-w-[3.2rem] sm:min-w-[4rem]';
    return 'flex-1 min-w-[2.2rem]';
  };

  return (
    <div
      className={`
        relative h-11 sm:h-13 rounded-xl flex flex-col items-center justify-center select-none text-xs sm:text-sm transition-all duration-75
        ${getWidthClass(keyInfo.width)}
        ${
          isHighlighted
            ? 'bg-indigo-600 text-white ring-2 ring-indigo-300 scale-[1.02] shadow-warm-key-active z-10 font-bold'
            : isPressed
            ? 'bg-[#ede7da] text-stone-900 translate-y-[2px] shadow-inner'
            : 'bg-[#fffefc] text-stone-800 hover:bg-stone-50 border border-[#e5decfa0] shadow-warm-key'
        }
      `}
      style={{
        borderBottom: `3.5px solid ${isHighlighted ? '#3730a3' : fingerColor}`,
      }}
    >
      {/* Shift label (top right) */}
      {keyInfo.shiftLabel && keyInfo.shiftLabel !== keyInfo.label && (
        <span
          className={`absolute top-1 right-1.5 text-[9px] sm:text-[10px] ${
            isHighlighted ? 'text-indigo-100 font-bold' : 'text-stone-400 font-normal'
          }`}
        >
          {keyInfo.shiftLabel}
        </span>
      )}

      {/* Main key label */}
      <span className={`text-xs sm:text-sm tracking-tight ${isHighlighted ? 'font-bold' : 'font-medium'}`}>
        {keyInfo.label === ' ' ? 'Space' : keyInfo.label}
      </span>
    </div>
  );
};
