import React, { useState, useEffect, useRef } from 'react';
import { useTypingGame } from './hooks/useTypingGame';
import { WordStream } from './components/WordStream';
import { TypingInput } from './components/TypingInput';
import { StatsDisplay } from './components/StatsDisplay';
import { Controls } from './components/Controls';
import { TimerOptions, GameDuration } from './components/TimerOptions'; // Added TimerOptions
import { GamePhase } from './types';

const SunIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386-1.591 1.591M21 12h-2.25m-.386 6.364-1.591-1.591M12 18.75V21m-6.364-.386 1.591-1.591M3 12h2.25m.386-6.364 1.591 1.591" />
  </svg>
);

const MoonIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.72 9.72 0 0 1 18 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 0 0 3 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 0 0 9.002-5.998Z" />
  </svg>
);


const App: React.FC = () => {
  const [selectedDuration, setSelectedDuration] = useState<GameDuration>(60); // Default to 60 seconds
  const {
    phase,
    words,
    currentWordIndex,
    inputValue,
    stats,
    startGame,
    resetGame,
    handleInputChange,
    inputRef,
    totalWords,
  } = useTypingGame(selectedDuration); // Pass selectedDuration to the hook

  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.theme === 'dark' || !('theme' in localStorage);
    }
    return true; 
  });

   useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
      document.body.classList.remove('light-theme-override'); 
      document.body.classList.add('dark-theme-override'); 
      localStorage.theme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.body.classList.remove('dark-theme-override');
      document.body.classList.add('light-theme-override');
      localStorage.theme = 'light';
    }
  }, [isDarkMode]);


  const toggleTheme = () => setIsDarkMode(!isDarkMode); 

  const handleContainerClick = () => {
    if (phase === GamePhase.Active) {
      inputRef.current?.focus();
    }
  };

  useEffect(() => {
    if (phase === GamePhase.Active) {
      inputRef.current?.focus();
    }
  }, [phase, inputRef]);


  return (
    <div className={`font-mono min-h-screen flex flex-col items-center justify-center p-4 transition-colors duration-300 ${isDarkMode ? 'bg-background text-main' : 'bg-neutral-100 text-neutral-900'}`}>
      <button
        onClick={toggleTheme}
        className={`fixed top-4 right-4 p-2 rounded-full transition-colors focus:outline-none focus:ring-2 ${isDarkMode ? 'text-subtle hover:text-main focus:ring-primary' : 'text-neutral-600 hover:text-neutral-900 focus:ring-blue-500' }`}
        aria-label="Toggle theme"
      >
        <span className="relative w-5 h-5 inline-block">
            {isDarkMode ? <SunIcon className="w-5 h-5" /> : <MoonIcon className="w-5 h-5" />}
        </span>
      </button>

      <div className="w-full max-w-2xl lg:max-w-3xl xl:max-w-4xl mx-auto flex flex-col items-center">
        <header className="text-center mb-2 md:mb-4 animate-fadeIn"> {/* Reduced margin bottom */}
          <h1 className={`text-3xl md:text-4xl font-medium ${isDarkMode ? 'text-primary' : 'text-blue-600'}`}>
            Typing Test
          </h1>
        </header>

        <main className="w-full">
          <TimerOptions
            selectedDuration={selectedDuration}
            onSelectDuration={setSelectedDuration}
            isDisabled={phase === GamePhase.Active}
            isDarkMode={isDarkMode}
          />
          <StatsDisplay stats={stats} phase={phase} currentWordNum={currentWordIndex} totalWords={totalWords} isDarkMode={isDarkMode} />
          
          {phase === GamePhase.Finished && (
            <div className={`my-4 p-3 rounded-md text-center animate-fadeIn ${isDarkMode ? 'bg-main/5 text-correct' : 'bg-green-100 text-green-700'}`}>
              <h2 className="text-xl font-medium">Test Complete!</h2>
              <p className={`mt-1 text-sm ${isDarkMode ? 'text-subtle' : 'text-green-600'}`}>Check your stats and try again.</p>
            </div>
          )}
          
          <div className="relative w-full cursor-text" onClick={handleContainerClick}>
            <WordStream 
              words={words} 
              currentWordIndex={currentWordIndex} 
              typedValue={inputValue} 
              phase={phase}
              isDarkMode={isDarkMode}
            />
            <TypingInput
              value={inputValue}
              onChange={handleInputChange}
              phase={phase}
              inputRef={inputRef}
            />
          </div>
          
          <Controls phase={phase} onStart={startGame} onReset={resetGame} isDarkMode={isDarkMode}/>
        </main>
        
        <footer className="text-center mt-6 md:mt-10 text-xs animate-fadeIn" style={{ animationDelay: '0.2s' }}>
          <p className={isDarkMode ? 'text-subtle opacity-75' : 'text-neutral-500'}>
            Created by Mursalin Irfan
          </p>
        </footer>
      </div>
    </div>
  );
};

export default App;