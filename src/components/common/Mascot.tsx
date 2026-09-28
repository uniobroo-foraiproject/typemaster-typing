import React from 'react';

interface MascotProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  mood?: 'happy' | 'cheer' | 'typing' | 'celebrate';
  speech?: string;
  className?: string;
}

export const Mascot: React.FC<MascotProps> = ({
  size = 'md',
  speech,
  className = '',
}) => {
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-24 h-24 sm:w-28 sm:h-28',
    lg: 'w-36 h-36 sm:w-44 sm:h-44',
    xl: 'w-48 h-48 sm:w-56 sm:h-56',
  };

  return (
    <div className={`relative inline-flex flex-col items-center select-none ${className}`}>
      {/* Speech bubble if provided */}
      {speech && (
        <div className="mb-2 relative bg-white text-indigo-950 font-semibold text-xs sm:text-sm px-3.5 py-1.5 rounded-2xl shadow-md border border-indigo-100 animate-bounce duration-1000">
          <span>{speech}</span>
          <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45 border-r border-b border-indigo-100" />
        </div>
      )}

      {/* Mascot Image with soft floating bounce */}
      <div className={`relative ${sizeClasses[size]} transition-transform duration-300 hover:scale-105 drop-shadow-xl`}>
        <img
          src="/mascot.png"
          alt="KeyMon Keyboard Monster Mascot"
          className="w-full h-full object-contain filter drop-shadow-md animate-pulse duration-[3000ms]"
        />
      </div>
    </div>
  );
};
