'use client';

import * as React from 'react';
import { Avatar as AvatarPrimitive } from 'radix-ui';
import { UserRound } from 'lucide-react';
import { cn } from './cn';

export type AvatarAppStatus = 'online' | 'offline' | 'busy' | 'away';

export type AvatarAppType = 'initials' | 'image' | 'icon';

export type AvatarAppSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'default' | 'sm-ui' | 'lg-ui';

const sizeClass: Record<AvatarAppSize, string> = {
  xs: 'size-6',
  sm: 'size-8',
  md: 'size-9',
  lg: 'size-10',
  xl: 'size-25',
  default: 'size-8',
  'sm-ui': 'size-6',
  'lg-ui': 'size-10',
};

// Glyph sizes follow the DESIGN §3 12 px floor (the kit xs preset is raised from 10 px).
// Kept on the fallback so the root's text colour and glyph size never collide in twMerge.
const glyphClass: Record<AvatarAppSize, string> = {
  xs: 'text-caption',
  sm: 'text-caption',
  md: 'text-caption',
  lg: 'text-[0.875rem] leading-5',
  xl: 'text-2xl',
  default: 'text-caption',
  'sm-ui': 'text-caption',
  'lg-ui': 'text-[0.875rem] leading-5',
};

const statusToneClass: Record<AvatarAppStatus, string> = {
  online: 'bg-success',
  offline: 'bg-muted-foreground',
  busy: 'bg-destructive',
  away: 'bg-warning',
};

const statusLabel: Record<AvatarAppStatus, string> = {
  online: 'Online',
  offline: 'Offline',
  busy: 'Sibuk',
  away: 'Pergi',
};

export interface AvatarAppProps extends Omit<React.ComponentProps<typeof AvatarPrimitive.Root>, 'size'> {
  id: string;
  /** Convenience for initials: used when `fallback` is omitted (first letters of up to two words, `?` when empty). */
  name?: string;
  src?: string;
  alt?: string;
  fallback?: string;
  /** Catalog axis: initials / image / icon. */
  type?: AvatarAppType;
  /** Sizes: xs 24 · sm 32 · md 36 · lg 40 · xl 100 (px); aliases default=sm, sm-ui=xs, lg-ui=lg. */
  size?: AvatarAppSize;
  status?: AvatarAppStatus;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  if (parts.length === 0) return '?';
  return parts.map((part) => part[0]?.toUpperCase() ?? '').join('');
}

/**
 * DS kit v1.0.0 AvatarApp adapted to the Tagihin B token/type layer (DESIGN r6):
 * round pill fill with hairline ring, initials/image/icon types, xs–xl ladder,
 * optional presence dot and forwardRef; fallback precedence explicit `fallback`
 * → initials from `name` → `?`.
 */
export const AvatarApp = React.forwardRef<React.ComponentRef<typeof AvatarPrimitive.Root>, AvatarAppProps>(
  function AvatarApp(
    { id, name, className, src, alt = '', fallback, type = 'initials', size = 'md', status, ...props },
    ref,
  ) {
    const resolvedType: AvatarAppType = type ?? 'initials';
    const primitiveSize = size === 'sm' ? 'sm' : size === 'lg' ? 'lg' : 'default';
    const initials = fallback ?? (name ? initialsOf(name) : '?');

    return (
      <AvatarPrimitive.Root
        ref={ref}
        id={id}
        data-ui-id={id}
        data-slot="avatar"
        data-type={resolvedType}
        data-size={primitiveSize}
        className={cn(
          'group/avatar relative inline-flex shrink-0 place-items-center rounded-pill bg-surface-muted-2 text-ink-secondary select-none',
          'after:absolute after:inset-0 after:rounded-pill after:border after:border-border after:mix-blend-darken',
          sizeClass[size],
          className,
        )}
        {...props}
      >
        {resolvedType === 'image' && src ? (
          <AvatarPrimitive.Image
            data-slot="avatar-image"
            src={src}
            alt={alt}
            className="aspect-square size-full rounded-pill object-cover"
          />
        ) : null}
        <AvatarPrimitive.Fallback
          data-slot="avatar-fallback"
          className={cn('flex size-full items-center justify-center rounded-pill font-medium', glyphClass[size])}
        >
          {resolvedType === 'icon' ? <UserRound className="size-1/2" aria-hidden="true" /> : initials}
        </AvatarPrimitive.Fallback>
        {status ? (
          <span
            data-slot="avatar-badge"
            aria-label={statusLabel[status]}
            className={cn(
              'absolute right-0 bottom-0 z-10 inline-flex items-center justify-center rounded-pill ring-2 ring-background select-none',
              'group-data-[size=sm]/avatar:size-2 group-data-[size=default]/avatar:size-2.5 group-data-[size=lg]/avatar:size-3',
              statusToneClass[status],
            )}
          />
        ) : null}
      </AvatarPrimitive.Root>
    );
  },
);
AvatarApp.displayName = 'AvatarApp';
