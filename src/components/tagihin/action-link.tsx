import type { ReactNode } from 'react';
import Link from 'next/link';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from './cn';

export interface TextActionLinkProps {
  href: string;
  children: ReactNode;
  icon?: 'right' | 'left' | 'none';
  edge?: 'start' | 'end' | 'none';
  className?: string;
}

export function TextActionLink({
  href,
  children,
  icon = 'right',
  edge = 'none',
  className,
}: TextActionLinkProps) {
  const Icon = icon === 'left' ? ArrowLeft : icon === 'right' ? ArrowRight : null;
  return (
    <Link
      href={href}
      prefetch={false}
      className={cn(
        'group inline-flex min-h-target items-center gap-1.5 rounded-[11px] px-3 text-[0.84375rem] leading-none font-semibold whitespace-nowrap text-primary transition-colors duration-140 hover:bg-accent-soft hover:text-accent-ink focus-visible:bg-accent-soft',
        edge === 'start' && '-ml-3',
        edge === 'end' && '-mr-3',
        className,
      )}
    >
      {Icon && icon === 'left' ? (
        <Icon
          className="size-4 shrink-0 transition-transform duration-140 motion-safe:group-hover:-translate-x-0.5"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      ) : null}
      {children}
      {Icon && icon === 'right' ? (
        <Icon
          className="size-4 shrink-0 transition-transform duration-140 motion-safe:group-hover:translate-x-0.5"
          strokeWidth={1.8}
          aria-hidden="true"
        />
      ) : null}
    </Link>
  );
}
