import { useEffect, useState } from 'react';

interface Props {
  text: string;
  speed?: number; // ms per char
  className?: string;
  onDone?: () => void;
}

const prefersReduced =
  typeof window !== 'undefined' &&
  window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

export function Typewriter({ text, speed = 22, className, onDone }: Props) {
  const [shown, setShown] = useState(prefersReduced ? text : '');

  useEffect(() => {
    if (prefersReduced) {
      setShown(text);
      onDone?.();
      return;
    }
    setShown('');
    let i = 0;
    const id = setInterval(() => {
      i++;
      setShown(text.slice(0, i));
      if (i >= text.length) {
        clearInterval(id);
        onDone?.();
      }
    }, speed);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);

  return <span className={className}>{shown}</span>;
}
