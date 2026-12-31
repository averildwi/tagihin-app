'use client';

import * as React from 'react';
import { Avatar as AvatarPrimitive } from 'radix-ui';
import { cn } from './cn';

export type AvatarAppSize = 'sm' | 'md' | 'lg';

const sizeClass: Record<AvatarAppSize, string> = {
  sm: 'size-8',
  md: 'size-9',
  lg: 'size-10',
};

export interface AvatarAppProps {
  id?: string;
  name: string;
  src?: string;
  alt?: string;
  size?: AvatarAppSize;
  className?: string;
}

function initialsOf(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean).slice(0, 2);
  if (parts.length === 0) return '?';
  return parts.map((part) => part[0]?.toUpperCase() ?? '').join('');
}

export function AvatarApp({ id, name, src, alt, size = 'sm', className }: AvatarAppProps) {
  return (
    <AvatarPrimitive.Root
      id={id}
      className={cn(
        'relative inline-flex shrink-0 place-items-center overflow-hidden rounded-pill bg-surface-muted-2 text-ink-muted select-none',
        sizeClass[size],
        className,
      )}
    >
      {src ? (
        <AvatarPrimitive.Image src={src} alt={alt ?? ''} className="size-full object-cover" />
      ) : null}
      <AvatarPrimitive.Fallback
        delayMs={0}
        className="grid size-full place-items-center text-caption font-semibold"
      >
        {initialsOf(name)}
      </AvatarPrimitive.Fallback>
    </AvatarPrimitive.Root>
  );
}
