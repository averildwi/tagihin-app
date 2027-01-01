import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const srcRoot = path.join(process.cwd(), 'src');

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) return tsxFiles(full);
    return full.endsWith('.tsx') ? [full] : [];
  });
}

describe('enter motion', () => {
  const files = tsxFiles(srcRoot);

  it('keeps the entrance animation only on resolved content, never on loading fallbacks', () => {
    const offenders: string[] = [];
    for (const file of files) {
      const source = readFileSync(file, 'utf8');
      for (const match of source.matchAll(/<[A-Za-z][^>]*>/g)) {
        const tag = match[0];
        if (tag.includes('aria-busy="true"') && tag.includes('page-enter')) {
          offenders.push(`${path.relative(process.cwd(), file)}: ${tag.replace(/\s+/g, ' ').slice(0, 120)}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('starts the skeleton pulse at full opacity so loading never fades in before content', () => {
    const css = readFileSync(path.join(srcRoot, 'app', 'globals.css'), 'utf8');
    const block = css.match(/@keyframes\s+skeleton-pulse\s*\{([\s\S]*?)\n\}/);
    expect(block).toBeTruthy();
    const body = block?.[1] ?? '';
    const from = body.match(/from\s*\{\s*opacity:\s*([0-9.]+);\s*\}/);
    const to = body.match(/to\s*\{\s*opacity:\s*([0-9.]+);\s*\}/);
    expect(from?.[1]).toBe('1');
    expect(to?.[1]).toBe('0.55');

    const states = readFileSync(path.join(srcRoot, 'components', 'tagihin', 'states.tsx'), 'utf8');
    expect(states).toMatch(/opacity-70 motion-safe:opacity-100 motion-safe:animate-\[skeleton-pulse_/);
  });

  it('still defines page-enter and applies it to resolved page content', () => {
    const css = readFileSync(path.join(srcRoot, 'app', 'globals.css'), 'utf8');
    expect(css).toMatch(/@keyframes page-enter\s*\{/);
    expect(css).toMatch(/\.page-enter\s*\{\s*animation:\s*page-enter\b/);

    const contentRoots = files.filter((file) => {
      const source = readFileSync(file, 'utf8');
      return /className="page-enter"/.test(source);
    });
    expect(contentRoots.length).toBeGreaterThanOrEqual(11);
  });
});
