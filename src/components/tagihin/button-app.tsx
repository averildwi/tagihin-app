import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { Slot } from 'radix-ui';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from './cn';

const buttonAppVariants = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-control text-[0.84375rem] leading-none font-semibold transition-[color,background-color,box-shadow,transform] duration-150 ease-[cubic-bezier(0.2,0.8,0.2,1)] disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50',
  {
    variants: {
      variant: {
        primary:
          'min-h-target bg-primary px-5 text-primary-fg shadow-primary enabled:hover:bg-primary-hover enabled:hover:shadow-primary-hover motion-safe:enabled:hover:-translate-y-px motion-safe:enabled:active:translate-y-0 motion-safe:enabled:active:scale-[0.985]',
        soft: 'min-h-target bg-surface-muted px-4 text-ink enabled:hover:bg-surface-muted-2 motion-safe:enabled:active:scale-[0.985]',
        ghost: 'min-h-target bg-transparent px-2.5 text-ink enabled:hover:bg-surface-muted motion-safe:enabled:active:scale-[0.985]',
        danger:
          'min-h-target bg-danger px-5 text-danger-fg enabled:hover:bg-[color-mix(in_srgb,var(--color-danger)_88%,var(--color-ink))] motion-safe:enabled:hover:-translate-y-px motion-safe:enabled:active:translate-y-0 motion-safe:enabled:active:scale-[0.985]',
      },
      size: {
        default: '',
        icon: 'size-target p-0',
      },
    },
    defaultVariants: { variant: 'primary', size: 'default' },
  },
);

export type ButtonAppVariant = 'primary' | 'soft' | 'ghost' | 'danger';

export interface ButtonAppProps
  extends Omit<React.ComponentProps<'button'>, 'color'>,
    VariantProps<typeof buttonAppVariants> {
  id?: string;
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  asChild?: boolean;
  fullWidth?: boolean;
}

export const ButtonApp = React.forwardRef<HTMLButtonElement, ButtonAppProps>(
  (
    {
      id,
      className,
      variant = 'primary',
      size = 'default',
      isLoading = false,
      leftIcon,
      rightIcon,
      asChild = false,
      fullWidth = false,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    const Comp = asChild ? Slot.Root : 'button';
    const busy = Boolean(isLoading);
    const isDisabled = Boolean(disabled) || busy;

    return (
      <Comp
        ref={ref}
        id={id}
        data-variant={variant}
        aria-busy={busy || undefined}
        aria-disabled={busy || undefined}
        type={asChild ? undefined : 'button'}
        disabled={asChild ? undefined : isDisabled}
        className={cn(
          buttonAppVariants({ variant, size }),
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {asChild ? (
          children
        ) : (
          <>
            {busy ? (
              <Loader2 className="size-3.5 shrink-0 animate-spin [animation-duration:700ms]" aria-hidden="true" />
            ) : (
              leftIcon
            )}
            {children}
            {busy ? null : rightIcon}
          </>
        )}
      </Comp>
    );
  },
);
ButtonApp.displayName = 'ButtonApp';
