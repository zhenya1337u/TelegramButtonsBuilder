import { useState, useEffect } from 'react';

export function useTypingEffect(text: string, duration: number = 500) {
  const [displayText, setDisplayText] = useState('');

  useEffect(() => {
    setDisplayText('');
    if (!text) return;

    const delay = duration / text.length;
    let i = 0;

    const intervalId = setInterval(() => {
      setDisplayText(current => current + text[i]);
      i++;
      if (i >= text.length) {
        clearInterval(intervalId);
      }
    }, delay);

    return () => clearInterval(intervalId);
  }, [text, duration]);

  return displayText;
}
