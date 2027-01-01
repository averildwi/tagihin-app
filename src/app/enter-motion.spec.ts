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
