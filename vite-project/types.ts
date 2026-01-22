
export enum GamePhase {
  Idle = 'idle',
  Active = 'active',
  Finished = 'finished',
}

export interface TypingStats {
  wpm: number;
  accuracy: number;
  charsTyped: number; 
  correctChars: number; 
  wordsCompleted: number; 
  elapsedTime: number; 
}

export interface Word {
  text: string;
  id: string; // For unique key prop
}
    