import React from 'react';
import { TypingStats, GamePhase } from '../types';
import { useAnimatedCounter } from '../hooks/useAnimatedCounter';

interface StatsDisplayProps {
  stats: TypingStats;
  phase: GamePhase;
  currentWordNum: number; // Keep for potential future use, but not displayed in this style
  totalWords: number;     // Keep for potential future use
  isDarkMode: boolean;
}

const StatItem: React.FC<{ label: string; value: string | number; unit?: string; isDarkMode: boolean }> = ({ label, value, unit, isDarkMode }) => {
  const displayValue = typeof value === 'number' ? Math.max(0, value) : value;

  return (
    <div className="flex flex-col items-center min-w-[70px] sm:min-w-[80px] animate-fadeIn">
      <span className={`text-2xl md:text-3xl font-medium ${isDarkMode ? 'text-primary' : 'text-blue-500'}`}>
        {displayValue}
        {unit && <span className={`text-sm md:text-base ml-1 ${isDarkMode ? 'opacity-75' : 'opacity-75'}`}>{unit}</span>}
      </span>
      <span className={`text-xs uppercase tracking-wider mt-0.5 ${isDarkMode ? 'text-subtle' : 'text-neutral-500'}`}>{label}</span>
    </div>
  );
};


export const StatsDisplay: React.FC<StatsDisplayProps> = ({ stats, phase, isDarkMode }) => {
  const formatTime = (timeInSeconds: number): string => {
    // Monkeytype often shows seconds directly for shorter tests, or m:ss for longer.
    // Let's stick to seconds for now for simplicity, or a simple m:ss.
    if (timeInSeconds < 60 && timeInSeconds > 0) return Math.floor(timeInSeconds).toString();
    const minutes = Math.floor(timeInSeconds / 60);
    const seconds = Math.floor(timeInSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const wpmToShow = phase === GamePhase.Idle ? 0 : stats.wpm;
  const accuracyToShow = phase === GamePhase.Idle ? 0 : stats.accuracy;

  const animatedWPM = useAnimatedCounter(wpmToShow, 300);
  const animatedAccuracy = useAnimatedCounter(accuracyToShow, 300);
  
  const timeLabel = stats.elapsedTime < 1 && stats.elapsedTime > 0 ? "s" : (stats.elapsedTime >=60 ? "time" : "sec");


  return (
    <div className="flex justify-center space-x-6 sm:space-x-10 my-4 md:my-6">
      <StatItem label={timeLabel} value={formatTime(stats.elapsedTime)} isDarkMode={isDarkMode} />
      <StatItem label="wpm" value={animatedWPM} isDarkMode={isDarkMode} />
      <StatItem label="acc" value={animatedAccuracy} unit="%" isDarkMode={isDarkMode} />
      {/* Progress display is typically not part of Monkeytype's main race UI */}
    </div>
  );
};