import React from 'react';

export type GameDuration = 15 | 30 | 60 | 120; // Supported durations in seconds

interface TimerOptionsProps {
  selectedDuration: GameDuration;
  onSelectDuration: (duration: GameDuration) => void;
  isDisabled: boolean;
  isDarkMode: boolean;
}

const DURATIONS: GameDuration[] = [15, 30, 60, 120];

export const TimerOptions: React.FC<TimerOptionsProps> = ({
  selectedDuration,
  onSelectDuration,
  isDisabled,
  isDarkMode,
}) => {
  return (
    <div className={`flex justify-center space-x-2 sm:space-x-3 mb-4 md:mb-6 animate-fadeIn`}>
      {DURATIONS.map((duration) => (
        <button
          key={duration}
          onClick={() => onSelectDuration(duration)}
          disabled={isDisabled}
          className={`
            px-3 py-1.5 text-xs sm:text-sm rounded-md transition-all duration-150
            focus:outline-none focus:ring-2 focus:ring-offset-2
            ${
              selectedDuration === duration
                ? isDarkMode
                  ? 'bg-primary text-background font-medium shadow-sm'
                  : 'bg-blue-500 text-white font-medium shadow-sm'
                : isDarkMode
                ? 'text-subtle hover:text-main hover:bg-main/10'
                : 'text-neutral-500 hover:text-neutral-800 hover:bg-neutral-200'
            }
            ${
              isDarkMode
                ? 'focus:ring-primary focus:ring-offset-background'
                : 'focus:ring-blue-500 focus:ring-offset-neutral-100'
            }
            disabled:opacity-50 disabled:cursor-not-allowed 
            ${isDisabled && selectedDuration === duration ? '' : (isDisabled ? (isDarkMode ? 'disabled:hover:text-subtle disabled:hover:bg-transparent' : 'disabled:hover:text-neutral-500 disabled:hover:bg-transparent') : '')}
          `}
        >
          {duration}s
        </button>
      ))}
    </div>
  );
};