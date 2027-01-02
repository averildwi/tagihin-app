import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// DESIGN §3 text roles are custom @theme tokens (`text-caption`, `text-h1`, …).
// Register them as font-size values so tailwind-merge keeps them alongside
// custom text-colour utilities (e.g. `text-caption` + `text-ink-muted`) instead
// of treating both as the same `text-*` group and dropping one.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['display', 'stat-xl', 'stat-md', 'h1', 'h2', 'h3', 'body', 'body-strong', 'small', 'caption'],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
