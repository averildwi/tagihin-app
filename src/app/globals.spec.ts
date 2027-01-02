import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const globalsPath = path.join(root, 'src', 'app', 'globals.css');
const css = readFileSync(globalsPath, 'utf8');

function token(name: string): string {
  const match = css.match(new RegExp(`--${name}:\\s*([^;]+);`));
  if (!match) throw new Error(`Missing token --${name}`);
  return match[1].trim();
}

function tokensWithPrefix(prefix: string): string[] {
  const names = new Set<string>();
  for (const match of css.matchAll(new RegExp(`--${prefix}([a-z0-9-]+):`, 'g'))) {
    names.add(match[1]);
  }
  return [...names];
}

const compact = (value: string) => value.toLowerCase().replace(/\s+/g, '');

function channel(value: number): number {
  const c = value / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

function luminance(hex: string): number {
  const value = hex.replace('#', '');
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function ratio(fg: string, bg: string): number {
  const [lighter, darker] = [luminance(fg), luminance(bg)].sort((a, b) => b - a);
  return (lighter + 0.05) / (darker + 0.05);
}

const colour = (role: string) => token(`color-${role}`);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return walk(full);
    return [full];
  });
}

describe('DESIGN section 6 token layer', () => {
  it('defines the 28 semantic colour roles with the approved values', () => {
    const roles: Record<string, string> = {
      canvas: '#F8FAFC',
      surface: '#FFFFFF',
      'surface-muted': '#F1F5F9',
      'surface-muted-2': '#E2E8F0',
      divider: '#E5EAF2',
      'border-strong': '#CBD5E1',
      control: '#64748B',
      ink: '#0F172A',
      'ink-secondary': '#1E293B',
      'ink-muted': '#475569',
      primary: '#4F46E5',
      'primary-hover': '#4338CA',
      'primary-fg': '#FFFFFF',
      'accent-soft': '#EEF0FF',
      'accent-ink': '#3730A3',
      danger: '#9C2637',
      'danger-fg': '#FFFFFF',
      'danger-soft': '#F8E9EC',
      warning: '#80500C',
      'warning-soft': '#F7EFE2',
      success: '#11634E',
      'success-soft': '#E6F2EE',
      info: '#2458BD',
      'info-soft': '#E9EFFA',
      focus: '#4338CA',
      'ink-disabled': '#94A3B8',
      scrim: 'rgba(15, 23, 42, 0.45)',
      'invalid-ring': 'rgba(156, 38, 55, 0.16)',
    };
    for (const [role, value] of Object.entries(roles)) {
      expect(compact(colour(role)), role).toBe(compact(value));
    }
    expect(Object.keys(roles)).toHaveLength(28);
  });

  it('keeps the DS v1.0.0 / shadcn alias layer', () => {
    const aliases: Record<string, string> = {
      background: 'canvas',
      foreground: 'ink',
      card: 'surface',
      'card-foreground': 'ink',
      popover: 'surface',
      'popover-foreground': 'ink',
      secondary: 'surface-muted',
      'secondary-foreground': 'ink',
      muted: 'surface-muted',
      'muted-foreground': 'ink-muted',
      accent: 'accent-soft',
      'accent-foreground': 'accent-ink',
      destructive: 'danger',
      border: 'divider',
      input: 'control',
      ring: 'focus',
      sidebar: 'surface',
      'sidebar-foreground': 'ink',
      'sidebar-primary': 'primary',
      'sidebar-primary-foreground': 'primary-fg',
      'sidebar-accent': 'accent-soft',
      'sidebar-accent-foreground': 'accent-ink',
      'sidebar-border': 'divider',
      'sidebar-ring': 'focus',
    };
    for (const [alias, role] of Object.entries(aliases)) {
      expect(compact(colour(alias)), alias).toBe(compact(`var(--color-${role})`));
    }
    expect(Object.keys(aliases)).toHaveLength(24);
  });

  it('matches the DESIGN scales and counts', () => {
    const steps = ['display', 'stat-xl', 'stat-md', 'h1', 'h2', 'h3', 'body', 'body-strong', 'small', 'caption'];
    for (const step of steps) {
      expect(token(`text-${step}`), step).not.toBe('');
      expect(token(`text-${step}--line-height`), `${step} line-height`).not.toBe('');
      expect(token(`text-${step}--font-weight`), `${step} weight`).not.toBe('');
    }
    const stepNames = tokensWithPrefix('text-').filter(
      (name) => !name.includes('--'),
    );
    expect(stepNames.sort()).toEqual([...steps].sort());

    const spacing = ['unit', 'compact', 'row', 'gutter', 'stack', 'section', 'block', 'region', 'page', 'page-xl', 'target', 'icon'];
    for (const name of spacing) expect(token(`spacing-${name}`), name).not.toBe('');
    expect(token('spacing-target')).toBe('2.75rem');

    for (const name of ['pill', 'mark', 'control', 'row', 'card', 'panel']) {
      expect(token(`radius-${name}`), name).not.toBe('');
    }
    expect(token('radius-pill')).toBe('999px');
    for (const name of ['row', 'card', 'panel', 'primary', 'primary-hover', 'overlay']) {
      expect(token(`shadow-${name}`), name).not.toBe('');
    }
    for (const name of ['phone', 'tablet', 'laptop', 'wide']) {
      expect(token(`breakpoint-${name}`), name).not.toBe('');
    }
    for (const name of ['public', 'auth', 'workspace', 'reading']) {
      expect(token(`container-${name}`), name).not.toBe('');
    }
  });

  it('keeps the legacy bridge tokens for unmigrated screens', () => {
    expect(token('font-weight-control')).toBe('600');
    expect(token('radius-indicator')).toBe('0.25rem');
    expect(token('container-paper')).toBe('44rem');
    expect(token('container-sign-in')).toBe('28rem');
    expect(token('ease-ui')).toContain('cubic-bezier');
  });

  it('reproduces the DESIGN section 2 contrast ratios', () => {
    const pairs: Array<[string, string, number, number]> = [
      ['ink', 'canvas', 17.06, 4.5],
      ['ink', 'surface', 17.85, 4.5],
      ['ink', 'surface-muted', 16.3, 4.5],
      ['ink', 'accent-soft', 15.76, 4.5],
      ['ink-secondary', 'surface', 14.63, 4.5],
      ['ink-secondary', 'canvas', 13.98, 4.5],
      ['ink-secondary', 'surface-muted', 13.35, 4.5],
      ['ink-muted', 'surface', 7.58, 4.5],
      ['ink-muted', 'canvas', 7.24, 4.5],
      ['ink-muted', 'surface-muted', 6.92, 4.5],
      ['ink-muted', 'accent-soft', 6.69, 4.5],
      ['primary-fg', 'primary', 6.29, 4.5],
      ['primary-fg', 'primary-hover', 7.9, 4.5],
      ['primary', 'surface', 6.29, 4.5],
      ['primary', 'canvas', 6.01, 4.5],
      ['primary', 'surface-muted', 5.74, 4.5],
      ['accent-ink', 'accent-soft', 8.77, 4.5],
      ['danger', 'surface', 7.65, 4.5],
      ['danger', 'canvas', 7.31, 4.5],
      ['danger', 'danger-soft', 6.5, 4.5],
      ['danger-fg', 'danger', 7.65, 4.5],
      ['warning', 'surface', 6.84, 4.5],
      ['warning', 'warning-soft', 5.99, 4.5],
      ['warning', 'surface-muted', 6.24, 4.5],
      ['success', 'surface', 7.2, 4.5],
      ['success', 'success-soft', 6.27, 4.5],
      ['info', 'surface', 6.55, 4.5],
      ['info', 'info-soft', 5.67, 4.5],
      ['control', 'surface', 4.76, 3],
      ['control', 'canvas', 4.55, 3],
      ['focus', 'surface', 7.9, 3],
      ['focus', 'canvas', 7.55, 3],
      ['focus', 'surface-muted', 7.21, 3],
      ['border-strong', 'surface', 1.48, 0],
      ['ink-disabled', 'surface', 2.56, 0],
    ];
    for (const [fg, bg, expected, min] of pairs) {
      const measured = ratio(colour(fg), colour(bg));
      expect(Number(measured.toFixed(2)), `${fg} on ${bg}`).toBe(expected);
      if (min > 0) expect(measured, `${fg} on ${bg} minimum`).toBeGreaterThanOrEqual(min);
    }
  });
});

describe('DESIGN section 9 code rules', () => {
  it('keeps raw colours out of components (only globals.css holds values)', () => {
    const files = walk(path.join(root, 'src')).filter(
      (file) =>
        /\.(tsx?|css)$/.test(file) &&
        !file.endsWith('.spec.ts') &&
        !file.endsWith('globals.css'),
    );
    const offenders: string[] = [];
    for (const file of files) {
      const text = readFileSync(file, 'utf8');
      const matches = text.match(/#[0-9A-Fa-f]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(/g);
      if (matches) offenders.push(`${path.relative(root, file)}: ${[...new Set(matches)].join(', ')}`);
    }
    expect(offenders).toEqual([]);
  });

  it('does not use Tailwind v3 arbitrary-variable colour syntax', () => {
    const files = walk(path.join(root, 'src')).filter(
      (file) => /\.(tsx?)$/.test(file) && !file.endsWith('.spec.ts'),
    );
    const offenders = files.filter((file) => /(?:^|[\s"'`])bg-\[--/.test(readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });
});
