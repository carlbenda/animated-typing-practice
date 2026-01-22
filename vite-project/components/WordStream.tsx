
import React, { useRef, useEffect } from 'react';
import { Word, GamePhase } from '../types';

interface WordStreamProps {
  words: Word[];
  currentWordIndex: number;
  typedValue: string;
  phase: GamePhase;
  isDarkMode: boolean;
}

export const WordStream: React.FC<WordStreamProps> = ({ words, currentWordIndex, typedValue, phase, isDarkMode }) => {
  const currentWordRef = useRef<HTMLSpanElement>(null);
  const streamContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (currentWordRef.current && streamContainerRef.current) {
        // Scroll the current word into view, trying to center it if possible.
        // The offset calculation tries to position the current line a bit lower than true center.
        const containerRect = streamContainerRef.current.getBoundingClientRect();
        const wordRect = currentWordRef.current.getBoundingClientRect();
        
        const scrollOffset = (wordRect.top - containerRect.top) // distance of word from container top
                             - (containerRect.height / 2)      // subtract half container height
                             + (wordRect.height / 2)           // add half word height
                             + (containerRect.height * 0.1); // nudge down slightly (10% of container height)


        streamContainerRef.current.scrollBy({ top: scrollOffset, behavior: 'smooth' });
    }
  }, [currentWordIndex, typedValue]); // Also scroll on typedValue change to keep caret in view

  const Character: React.FC<{ char: string; state: 'correct' | 'incorrect' | 'subtle' | 'extra' | 'caretSpace'}> = ({ char, state }) => {
    let className = "";
    switch(state) {
      case 'correct': className = isDarkMode ? 'text-main' : 'text-neutral-700'; break; // Correctly typed
      case 'incorrect': className = `${isDarkMode ? 'text-incorrect' : 'text-red-600'} ${isDarkMode ? 'bg-incorrect/20' : 'bg-red-200'} rounded-sm px-px`; break;
      case 'extra': className = `${isDarkMode ? 'text-incorrect' : 'text-red-600'} ${isDarkMode ? 'bg-incorrect/30' : 'bg-red-300'} rounded-sm px-px`; break;
      case 'subtle': className = isDarkMode ? 'text-subtle' : 'text-neutral-400'; break; // Upcoming char in current word or future words
      case 'caretSpace': return <>&nbsp;</>; // For space character if it's where caret is
      default: className = isDarkMode ? 'text-subtle' : 'text-neutral-400';
    }
    return <span className={className}>{char}</span>;
  };
  
  const Caret: React.FC = () => (
    <span 
      className={`absolute top-0 bottom-0 w-0.5 animate-caretBlink rounded-sm ${isDarkMode ? 'bg-primary' : 'bg-blue-500'}`}
      style={{ height: '1em', transform: 'translateY(0.125em)', left: '-0.5px' }} // Adjusted for typical line height
    />
  );

  if (phase === GamePhase.Idle && !words.length) {
    return (
      <div className={`h-[7.5rem] flex items-center justify-center text-xl md:text-2xl ${isDarkMode ? 'text-subtle' : 'text-neutral-500'} font-mono`}>
        Press Start or Tab+Enter to begin...
      </div>
    );
  }
  
  return (
    <div 
      ref={streamContainerRef}
      className={`h-[7.5rem] overflow-y-auto no-scrollbar relative text-xl md:text-2xl font-mono leading-relaxed tracking-normal my-4 px-2 text-left`}
      aria-live="polite"
    >
      {words.map((wordObj, wordIdx) => {
        const isCurrentWord = wordIdx === currentWordIndex;
        const isPastWord = wordIdx < currentWordIndex;
        
        let wordContent: React.ReactNode[] = [];

        if (isCurrentWord) {
          const targetChars = wordObj.text.split('');
          // Iterate up to the max length of target or typed, to handle extra chars
          const loopLength = Math.max(targetChars.length, typedValue.length);

          for (let i = 0; i < loopLength; i++) {
            const isCaretPosition = i === typedValue.length;
            
            if (i < targetChars.length) { // Current character is part of the target word
              const char = targetChars[i];
              if (i < typedValue.length) { // Character has been typed
                wordContent.push(
                  <span key={`char-${i}`} className="relative">
                    {isCaretPosition && <Caret />}
                    <Character char={char} state={typedValue[i] === char ? 'correct' : 'incorrect'} />
                  </span>
                );
              } else { // Character is upcoming in current word
                wordContent.push(
                  <span key={`char-${i}`} className="relative">
                    {isCaretPosition && <Caret />}
                    <Character char={char} state="subtle" />
                  </span>
                );
              }
            } else { // Extra characters typed by user beyond target word length
              wordContent.push(
                <span key={`extra-${i}`} className="relative">
                  {isCaretPosition && <Caret />}
                  <Character char={typedValue[i]} state="extra" />
                </span>
              );
            }
          }
          // If caret is at the very end (after all target chars and all typed chars)
          if (typedValue.length === loopLength && typedValue.length >= targetChars.length) {
             wordContent.push(<span key="caret-at-end" className="relative"><Caret/></span>);
          }

        } else if (isPastWord) {
          // For now, assume past words are "correct" for display simplicity
          // A more complex solution would involve storing correctness of each word from useTypingGame
          wordObj.text.split('').forEach((char, charIdx) => {
            wordContent.push(<Character key={`past-${wordIdx}-${charIdx}`} char={char} state='correct' />);
          });
        } else { // Future words
           wordObj.text.split('').forEach((char, charIdx) => {
            wordContent.push(<Character key={`future-${wordIdx}-${charIdx}`} char={char} state="subtle" />);
          });
        }

        return (
          <span
            key={wordObj.id}
            ref={isCurrentWord ? currentWordRef : null}
            className={`mr-[0.60em] mb-1 inline-block whitespace-nowrap ${isPastWord ? (isDarkMode ? 'opacity-60': 'opacity-70') : ''}`} 
            // mr based on font-size approx 1 char. Using 'ch' unit is tricky with Tailwind JIT if not configured.
          >
            {wordContent}
          </span>
        );
      })}
    </div>
  );
};
