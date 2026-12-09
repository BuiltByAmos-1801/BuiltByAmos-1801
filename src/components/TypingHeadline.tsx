import { useEffect, useState } from 'react';

interface TypingHeadlineProps {
  lines: string[];
}

export function TypingHeadline({ lines }: TypingHeadlineProps) {
  const [lineIndex, setLineIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const currentLine = lines[lineIndex] ?? '';
    let delay = isDeleting ? 35 : 65;

    if (!isDeleting && charCount === currentLine.length) {
      delay = 1600;
    } else if (isDeleting && charCount === 0) {
      delay = 350;
    }

    const timer = window.setTimeout(() => {
      if (!isDeleting && charCount < currentLine.length) {
        setCharCount((c) => c + 1);
      } else if (!isDeleting && charCount === currentLine.length) {
        setIsDeleting(true);
      } else if (isDeleting && charCount > 0) {
        setCharCount((c) => c - 1);
      } else {
        setIsDeleting(false);
        setLineIndex((i) => (i + 1) % lines.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [charCount, isDeleting, lineIndex, lines]);

  const displayed = (lines[lineIndex] ?? '').slice(0, charCount);

  return (
    <div className="inline-flex min-h-[2.25rem] items-center justify-center rounded-lg border border-blue-500/20 bg-slate-950/70 px-4 py-1.5 font-mono text-base font-semibold tracking-wide text-blue-400 shadow-inner sm:text-lg">
      <span>{displayed}</span>
      <span className="typing-cursor ml-1 inline-block h-5 w-0.5 bg-cyan-400" aria-hidden="true" />
    </div>
  );
}
