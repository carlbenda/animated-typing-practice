import React from 'react';
import { GamePhase } from '../types';

interface ControlsProps {
  phase: GamePhase;
  onStart: () => void;
  onReset: () => void;
  isDarkMode: boolean;
}

const Button: React.FC<{ onClick: () => void; children: React.ReactNode; className?: string, disabled?: boolean, isDarkMode: boolean }> = 
  ({ onClick, children, className = '', disabled=false, isDarkMode }) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
      px-5 py-2 text-sm sm:text-base font-medium rounded-md transition-colors duration-150
      focus:outline-none 
      ${isDarkMode 
        ? 'text-subtle hover:text-main focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background' 
        : 'text-neutral-600 hover:text-neutral-900 bg-neutral-200 hover:bg-neutral-300 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-neutral-100'
      }
      disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:text-subtle disabled:hover:bg-transparent
      ${className}
    `}
  >
    {children}
  </button>
);

export const Controls: React.FC<ControlsProps> = ({ phase, onStart, onReset, isDarkMode }) => {
  return (
    <div className="flex justify-center space-x-3 sm:space-x-4 mt-6 md:mt-8 mb-4">
      {phase === GamePhase.Idle || phase === GamePhase.Finished ? (
        <Button 
          onClick={onStart}
          isDarkMode={isDarkMode}
          className={`animate-fadeIn ${isDarkMode ? 'hover:bg-main/10' : ''}`}
        >
          {phase === GamePhase.Finished ? 'Try Again' : 'Start'}
        </Button>
      ) : (
        <Button 
          onClick={onReset} 
          isDarkMode={isDarkMode}
          className={`animate-fadeIn ${isDarkMode ? 'hover:bg-incorrect/10 text-incorrect' : 'text-red-600 hover:bg-red-100'}`}
          disabled={phase !== GamePhase.Active}
        >
          Reset
        </Button>
      )}
    </div>
  );
};