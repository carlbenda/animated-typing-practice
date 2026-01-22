import { useState, useEffect, useRef, useCallback } from 'react';
import { GamePhase, TypingStats, Word } from '../types';
import { generateWords } from '../utils/words';

const DEFAULT_WORDS_FOR_TIMED_MODE = 200; // Increased word count for timed modes

const initialStats: TypingStats = {
  wpm: 0,
  accuracy: 0,
  charsTyped: 0,
  correctChars: 0,
  wordsCompleted: 0,
  elapsedTime: 0,
};

export const useTypingGame = (gameDurationInSeconds: number) => { // Added gameDurationInSeconds
  const [phase, setPhase] = useState<GamePhase>(GamePhase.Idle);
  const [words, setWords] = useState<Word[]>([]);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [inputValue, setInputValue] = useState('');
  const [stats, setStats] = useState<TypingStats>(initialStats);
  const [startTime, setStartTime] = useState<number | null>(null);
  
  const timerIntervalRef = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const resetTimer = useCallback(() => {
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (phase === GamePhase.Active && startTime !== null) {
      timerIntervalRef.current = window.setInterval(() => {
        const newElapsedTime = (Date.now() - startTime) / 1000;
        setStats(prev => ({ ...prev, elapsedTime: newElapsedTime }));

        if (newElapsedTime >= gameDurationInSeconds) {
          setPhase(GamePhase.Finished);
          resetTimer();
        }
      }, 100);
    } else {
      resetTimer();
    }
    return resetTimer;
  }, [phase, startTime, resetTimer, gameDurationInSeconds]); // Added gameDurationInSeconds

  useEffect(() => {
    if (phase === GamePhase.Active || phase === GamePhase.Finished) {
      if (stats.elapsedTime > 0 && stats.charsTyped > 0) {
        const minutes = stats.elapsedTime / 60;
        // WPM calculation should still be correct as it's based on chars typed over actual elapsed time.
        const wpm = Math.round((stats.correctChars / 5) / minutes) || 0;
        const accuracy = Math.round((stats.correctChars / stats.charsTyped) * 100) || 0;
        setStats(prev => ({ ...prev, wpm, accuracy }));
      } else if (stats.elapsedTime === 0) {
         setStats(prev => ({ ...prev, wpm: 0, accuracy: 0 }));
      }
    }
  }, [stats.elapsedTime, stats.correctChars, stats.charsTyped, phase]);


  const startGame = useCallback(() => {
    resetTimer();
    setWords(generateWords(DEFAULT_WORDS_FOR_TIMED_MODE)); // Generate more words
    setCurrentWordIndex(0);
    setInputValue('');
    setStats(initialStats);
    setPhase(GamePhase.Active);
    setStartTime(Date.now());
    inputRef.current?.focus();
  }, [resetTimer]); // gameDurationInSeconds is not a direct dep of startGame, but influences behavior via the timer effect

  const resetGame = useCallback(() => {
    resetTimer();
    setPhase(GamePhase.Idle);
    setWords([]); // Words will be regenerated on next start
    setCurrentWordIndex(0);
    setInputValue('');
    setStats(initialStats);
    setStartTime(null);
  }, [resetTimer]);

  const handleInputChange = useCallback((newVal: string) => {
    if (phase !== GamePhase.Active) return;

    if (newVal.endsWith(' ')) {
      const typedWord = newVal.trim();
      if (typedWord === '') { 
        setInputValue('');
        return;
      }

      const targetWord = words[currentWordIndex].text;
      let matchedCharsThisWord = 0;
      for (let i = 0; i < Math.min(typedWord.length, targetWord.length); i++) {
        if (typedWord[i] === targetWord[i]) {
          matchedCharsThisWord++;
        }
      }
      
      const isWordCorrect = typedWord === targetWord;

      setStats(prev => ({
        ...prev,
        charsTyped: prev.charsTyped + typedWord.length, // Only count typed part for current word accuracy
        correctChars: prev.correctChars + matchedCharsThisWord,
        wordsCompleted: isWordCorrect ? prev.wordsCompleted + 1 : prev.wordsCompleted,
      }));

      if (currentWordIndex === words.length - 1) { // User typed all available words
        setPhase(GamePhase.Finished);
        resetTimer();
      } else {
        setCurrentWordIndex(prev => prev + 1);
      }
      setInputValue('');
    } else {
      setInputValue(newVal);
      // Increment charsTyped on every keystroke for real-time accuracy if needed,
      // but current logic sums it up when word is submitted.
      // For more "live" accuracy during typing a word, this could be adjusted.
      // For now, it's fine.
    }
  }, [phase, currentWordIndex, words, resetTimer]);
  
  useEffect(() => {
    if (phase === GamePhase.Active) {
      inputRef.current?.focus();
    }
  }, [phase, currentWordIndex]);

  return {
    phase,
    words,
    currentWordIndex,
    inputValue,
    stats,
    startGame,
    resetGame,
    handleInputChange,
    inputRef,
    totalWords: DEFAULT_WORDS_FOR_TIMED_MODE, // Reflect the larger pool
  };
};