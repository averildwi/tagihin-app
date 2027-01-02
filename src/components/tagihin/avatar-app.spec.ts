import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AvatarApp, type AvatarAppSize, type AvatarAppStatus } from './avatar-app';

const html = (props: Record<string, unknown>) =>
  renderToStaticMarkup(h(AvatarApp, { id: 'avatar-test', ...props } as never));

describe('AvatarApp (DS kit parity, DESIGN r6)', () => {
  it('renders the default initials avatar as a round pill with hairline ring and B tokens', () => {
    const markup = html({ name: 'Studio Averil' });
    expect(markup).toContain('id="avatar-test"');
    expect(markup).toContain('data-ui-id="avatar-test"');
    expect(markup).toContain('data-slot="avatar"');
    expect(markup).toContain('data-type="initials"');
    expect(markup).toContain('data-size="default"');
    expect(markup).toContain('group/avatar');
    expect(markup).toContain('rounded-pill bg-surface-muted-2 text-ink-secondary select-none');
    expect(markup).toContain('after:rounded-pill after:border after:border-border after:mix-blend-darken');
    const rootClass = markup.match(/<span[^>]*class="([^"]*)"/)?.[1] ?? '';
    expect(rootClass).toContain('size-9');
    expect(rootClass).not.toContain('text-caption');
    const fallbackClass = markup.match(/data-slot="avatar-fallback"[^>]*class="([^"]*)"/)?.[1] ?? '';
    expect(fallbackClass).toContain('font-medium');
    expect(fallbackClass).toContain('text-caption');
    expect(markup).toContain('>SA</span>');
    expect(markup).not.toContain('data-slot="avatar-badge"');
    expect(markup).not.toContain('dark:');
    expect(markup).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(/);
  });

  it('prefers an explicit fallback, then initials from name, then ?', () => {
    expect(html({ name: 'Studio Averil', fallback: 'KW' })).toContain('>KW</span>');
    expect(html({ name: 'tagihin' })).toContain('>T</span>');
    expect(html({ name: '  ' })).toContain('>?</span>');
    expect(html({})).toContain('>?</span>');
    expect(html({ fallback: 'AB' })).toContain('>AB</span>');
  });

  it('maps the full size ladder and aliases, and primitive data-size', () => {
    const expected: Array<[AvatarAppSize, string, string]> = [
      ['xs', 'size-6', 'default'],
      ['sm', 'size-8', 'sm'],
      ['md', 'size-9', 'default'],
      ['lg', 'size-10', 'lg'],
      ['xl', 'size-25', 'default'],
      ['default', 'size-8', 'default'],
      ['sm-ui', 'size-6', 'default'],
      ['lg-ui', 'size-10', 'default'],
    ];
    for (const [size, cls, primitive] of expected) {
      const markup = html({ fallback: 'AB', size });
      expect(markup, size).toContain(cls);
      expect(markup, size).toContain(`data-size="${primitive}"`);
      // 12 px glyph floor: the kit xs 10 px text preset is never used.
      expect(markup, size).not.toContain('text-[10px]');
    }
    const glyph = (size: AvatarAppSize) => html({ fallback: 'AB', size }).match(/data-slot="avatar-fallback"[^>]*class="([^"]*)"/)?.[1] ?? '';
    expect(glyph('xs')).toContain('text-caption');
    expect(glyph('md')).toContain('text-caption');
    expect(glyph('lg')).toContain('text-[0.875rem]');
    expect(glyph('xl')).toContain('text-2xl');
    expect(glyph('lg-ui')).toContain('text-[0.875rem]');
  });

  it('supports the icon type with a hidden Lucide UserRound fallback', () => {
    const markup = html({ type: 'icon', size: 'lg' });
    expect(markup).toContain('data-type="icon"');
    expect(markup).toMatch(/<svg/);
    expect(markup).toContain('size-1/2');
    expect(markup).toContain('aria-hidden="true"');
    expect(markup).not.toContain('>SA</span>');
  });

  it('only renders an image for type image with src (falls back to initials otherwise) and locks its classes in source', () => {
    const withoutSrc = html({ type: 'image', name: 'Studio Averil' });
    expect(withoutSrc).not.toContain('data-slot="avatar-image"');
    expect(withoutSrc).toContain('>SA</span>');
    const src = readFileSync(path.join(process.cwd(), 'src', 'components', 'tagihin', 'avatar-app.tsx'), 'utf8');
    expect(src).toContain('<AvatarPrimitive.Image');
    expect(src).toContain('data-slot="avatar-image"');
    expect(src).toContain('aspect-square size-full rounded-pill object-cover');
    expect(src).toContain("resolvedType === 'image' && src");
  });

  it('renders status dots with B tones, primitive-size dots and Indonesian aria-labels', () => {
    const statuses: Array<[AvatarAppStatus, string, string]> = [
      ['online', 'bg-success', 'Online'],
      ['offline', 'bg-muted-foreground', 'Offline'],
      ['busy', 'bg-destructive', 'Sibuk'],
      ['away', 'bg-warning', 'Pergi'],
    ];
    for (const [status, tone, label] of statuses) {
      const markup = html({ fallback: 'AB', status, size: 'lg' });
      expect(markup, status).toContain('data-slot="avatar-badge"');
      expect(markup, status).toContain(`aria-label="${label}"`);
      expect(markup, status).toContain(tone);
    }
    const badge = html({ fallback: 'AB', status: 'online' });
    expect(badge).toContain('ring-2 ring-background');
    expect(badge).toContain('group-data-[size=sm]/avatar:size-2');
    expect(badge).toContain('group-data-[size=default]/avatar:size-2.5');
    expect(badge).toContain('group-data-[size=lg]/avatar:size-3');
  });

  it('forwards refs, keeps displayName and accepts rest props', () => {
    expect((AvatarApp as { displayName?: string }).displayName).toBe('AvatarApp');
    expect(typeof (AvatarApp as { render?: unknown }).render).toBe('function');
    const markup = html({ fallback: 'AB', className: 'extra-class', title: 'Avatar' });
    expect(markup).toContain('extra-class');
    expect(markup).toContain('title="Avatar"');
  });

  it('does not use the kit default KW sample fallback or dark variants', () => {
    const markup = html({});
    expect(markup).not.toContain('>KW</span>');
    const src = readFileSync(path.join(process.cwd(), 'src', 'components', 'tagihin', 'avatar-app.tsx'), 'utf8');
    expect(src).not.toContain('dark:');
    expect(src).not.toContain('"KW"');
  });
});
