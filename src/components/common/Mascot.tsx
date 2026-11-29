import React from 'react';

interface MascotProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  mood?: 'idle' | 'happy' | 'cheer' | 'typing' | 'oops' | 'celebrate';
  speech?: string;
  className?: string;
}

export const Mascot: React.FC<MascotProps> = ({
  size = 'md',
  mood = 'idle',
  speech,
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-24 h-24 sm:w-28 sm:h-28',
    lg: 'w-36 h-36 sm:w-44 sm:h-44',
    xl: 'w-48 h-48 sm:w-56 sm:h-56',
  };

  const moodMotion =
    mood === 'celebrate' || mood === 'cheer'
      ? 'animate-bounce'
      : mood === 'oops'
      ? 'animate-shake -rotate-6'
      : mood === 'typing'
      ? 'scale-105 -translate-y-0.5'
      : '';

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {/* Speech bubble if provided */}
      {speech && (
        <div
          className={`mb-2 relative font-semibold text-xs sm:text-sm px-3.5 py-1.5 rounded-2xl shadow-md border transition-all ${
            mood === 'oops'
              ? 'bg-rose-50 text-rose-900 border-rose-200'
              : mood === 'celebrate' || mood === 'cheer'
              ? 'bg-amber-50 text-amber-950 border-amber-300 animate-bounce duration-1000'
              : 'bg-white text-indigo-950 border-indigo-100 animate-bounce duration-1000'
          }`}
        >
          <span>{speech}</span>
          <div
            className={`absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rotate-45 border-r border-b ${
              mood === 'oops'
                ? 'bg-rose-50 border-rose-200'
                : mood === 'celebrate' || mood === 'cheer'
                ? 'bg-amber-50 border-amber-300'
                : 'bg-white border-indigo-100'
            }`}
          />
        </div>
      )}

      {/* Mascot Image with mood animation */}
      <div
        className={`relative ${sizeClasses[size]} transition-transform duration-200 hover:scale-105 drop-shadow-xl ${moodMotion}`}
      >
        {(mood === 'celebrate' || mood === 'cheer') && (
          <div className="absolute -inset-1 rounded-full bg-amber-300/30 blur-md -z-10" />
        )}
        <img
          src="/mascot.png"
          alt="KeyMon Keyboard Monster Mascot"
          className="w-full h-full object-contain filter drop-shadow-md"
        />
      </div>
    </div>
  );
};
