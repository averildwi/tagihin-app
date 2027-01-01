'use client';

import * as React from 'react';
import { Separator as SeparatorPrimitive } from 'radix-ui';
import { cn } from './cn';

export interface SeparatorAppProps extends React.ComponentProps<typeof SeparatorPrimitive.Root> {
  id: string;
}

export function SeparatorApp({
  id,
  className,
  orientation = 'horizontal',
  decorative = true,
  ...props
}: SeparatorAppProps) {
  return (
    <SeparatorPrimitive.Root
      id={id}
      data-ui-id={id}
      orientation={orientation}
      decorative={decorative}
      className={cn(
        'shrink-0 bg-divider data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-4 data-[orientation=vertical]:w-px',
        className,
      )}
      {...props}
    />
  );
}
