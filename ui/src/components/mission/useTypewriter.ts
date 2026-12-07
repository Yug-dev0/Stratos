import { useState, useEffect } from 'react';

/**
 * Typewriter effect for streaming text believably.
 * If instant is true, returns full text immediately.
 */
export function useTypewriter(fullText: string = '', speedMs: number = 14, instant: boolean = false): string {
  const [displayedLength, setDisplayedLength] = useState(instant ? fullText.length : 0);

  useEffect(() => {
    if (instant || !fullText) {
      setDisplayedLength(fullText.length);
      return;
    }

    setDisplayedLength(0);
    const stepSize = 3;
    const interval = setInterval(() => {
      setDisplayedLength((prev) => {
        const next = Math.min(fullText.length, prev + stepSize);
        if (next >= fullText.length) {
          clearInterval(interval);
        }
        return next;
      });
    }, speedMs);

    return () => clearInterval(interval);
  }, [fullText, speedMs, instant]);

  return fullText.slice(0, displayedLength);
}

