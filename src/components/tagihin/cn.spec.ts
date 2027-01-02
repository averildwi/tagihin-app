import { describe, expect, it } from 'vitest';
import { cn } from './cn';

const STEPS = ['display', 'stat-xl', 'stat-md', 'h1', 'h2', 'h3', 'body', 'body-strong', 'small', 'caption'];

describe('cn tailwind-merge config (DESIGN text tokens)', () => {
  it('keeps every DESIGN text role alongside a text colour in either order', () => {
    for (const step of STEPS) {
      const sizeFirst = cn(`text-${step}`, 'text-ink-muted');
      expect(sizeFirst, step).toContain(`text-${step}`);
      expect(sizeFirst, step).toContain('text-ink-muted');
      const colourFirst = cn('text-ink-muted', `text-${step}`);
      expect(colourFirst, step).toContain(`text-${step}`);
      expect(colourFirst, step).toContain('text-ink-muted');
    }
  });

  it('still merges conflicting sizes and conflicting colours (last wins)', () => {
    const recoloured = cn('text-caption text-ink-muted', 'text-danger');
    expect(recoloured).toContain('text-caption');
    expect(recoloured).toContain('text-danger');
    expect(recoloured).not.toContain('text-ink-muted');
    expect(cn('text-caption', 'text-body')).toBe('text-body');
    expect(cn('text-ink-muted', 'text-success')).toBe('text-success');
    const resized = cn('text-[0.875rem] text-ink-muted', 'text-caption');
    expect(resized).toContain('text-caption');
    expect(resized).toContain('text-ink-muted');
    expect(resized).not.toContain('text-[0.875rem]');
    expect(cn('bg-surface-muted text-ink-muted', 'bg-surface text-ink')).toBe('bg-surface text-ink');
  });

  it('keeps BadgeApp-style merges: base caption survives the tone colour and className overrides', () => {
    const out = cn(
      'inline-flex min-h-6 items-center gap-1 rounded-pill px-2.5 py-0.5 text-caption leading-4 font-semibold',
      'bg-surface-muted text-ink-muted',
      'text-caption leading-none text-ink-secondary',
    );
    expect(out).toContain('text-caption');
    expect(out).toContain('leading-none');
    expect(out).toContain('text-ink-secondary');
    expect(out).not.toContain('leading-4');
    expect(out).not.toContain('text-ink-muted');
  });

  it('keeps AvatarApp root colour and fallback glyph size together', () => {
    const root = cn(
      'group/avatar relative inline-flex rounded-pill bg-surface-muted-2 text-ink-secondary select-none',
      'size-9',
    );
    expect(root).toContain('text-ink-secondary');
    expect(root).toContain('size-9');
    const fallback = cn('flex size-full items-center justify-center rounded-pill font-medium', 'text-caption');
    expect(fallback).toContain('text-caption');
    expect(fallback).toContain('font-medium');
  });
});
