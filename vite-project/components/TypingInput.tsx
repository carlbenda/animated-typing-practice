import React, { RefObject } from 'react';
import { GamePhase } from '../types';

interface TypingInputProps {
  value: string;
  onChange: (value: string) => void;
  phase: GamePhase;
  inputRef: RefObject<HTMLInputElement>;
}

export const TypingInput: React.FC<TypingInputProps> = ({ value, onChange, phase, inputRef }) => {
  const isDisabled = phase !== GamePhase.Active;

  return (
    <input
      ref={inputRef}
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={isDisabled}
      placeholder="" // Placeholder not visible, but good for accessibility if it were
      className="absolute top-[-9999px] left-[-9999px] opacity-0 w-0 h-0 p-0 m-0 border-0" // Visually hide the input
      autoComplete="off"
      autoCorrect="off"
      autoCapitalize="off"
      spellCheck="false"
      aria-label="Typing input" // For accessibility
    />
  );
};