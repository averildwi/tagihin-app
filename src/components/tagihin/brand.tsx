import { cn } from './cn';

const markSize = {
  sm: 'size-[26px]',
  md: 'size-[30px]',
  lg: 'size-9',
} as const;

const wordSize = {
  sm: 'text-base',
  md: 'text-lg',
  lg: 'text-[1.375rem]',
} as const;

export type BrandSize = keyof typeof markSize;

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true" className={cn('shrink-0', className)}>
      <path fill="currentColor" className="text-primary" d="M9.2 5h26.6l-4.3 8H4.9z" />
      <path fill="currentColor" className="text-ink" d="M17.6 13h10.2l-6.2 23H11.4z" />
    </svg>
  );
}

export function Brand({
  size = 'md',
  className,
}: {
  size?: BrandSize;
  className?: string;
}) {
  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', size === 'sm' && 'gap-2', className)}>
      <BrandMark className={markSize[size]} />
      <span
        className={cn(
          'font-[700] leading-none tracking-[-0.04em] text-ink',
          wordSize[size],
        )}
      >
        Tagihin
      </span>
    </span>
  );
}
