'use client';

import { useEffect, useRef } from 'react';
import { cn } from './cn';

export interface FitAmountProps {
  value: string;
  className?: string;
}

/**
 * Keeps a rupiah amount on one line without clipping: shrinks the font step by
 * step only when the rendered text would overflow its container.
 */
export function FitAmount({ value, className }: FitAmountProps) {
  const ref = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    const element = ref.current;
    const container = element?.parentElement;
    if (!element || !container) return;

    const fit = () => {
      element.style.fontSize = '';
      const available = container.clientWidth;
      if (available <= 0) return;
      let size = Number.parseFloat(window.getComputedStyle(element).fontSize);
      let guard = 0;
      while (element.scrollWidth > available && size > 12 && guard < 120) {
        size -= 0.5;
        element.style.fontSize = `${size}px`;
        guard += 1;
      }
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(container);
    return () => observer.disconnect();
  }, [value]);

  return (
    <p
      ref={ref}
      data-fit
      className={cn('block max-w-full whitespace-nowrap tabular-nums', className)}
    >
      {value}
    </p>
  );
}
