import * as React from 'react';
import { CircleAlert, CircleCheck, Info, TriangleAlert } from 'lucide-react';
import { cn } from './cn';

export type AlertAppTone = 'info' | 'success' | 'warning' | 'danger' | 'brand';

const toneStyles: Record<AlertAppTone, { className: string; Icon: typeof Info }> = {
  info: { className: 'bg-info-soft text-info', Icon: Info },
  success: { className: 'bg-success-soft text-success', Icon: CircleCheck },
  warning: { className: 'bg-warning-soft text-warning', Icon: TriangleAlert },
  danger: { className: 'bg-danger-soft text-danger', Icon: CircleAlert },
  brand: { className: 'bg-accent-soft text-accent-ink', Icon: Info },
};

export interface AlertAppProps extends Omit<React.ComponentProps<'div'>, 'title'> {
  id?: string;
  tone?: AlertAppTone;
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  action?: React.ReactNode;
}

export function AlertApp({
  id,
  tone = 'info',
  icon,
  title,
  description,
  action,
  className,
  role,
  ...props
}: AlertAppProps) {
  const { className: toneClassName, Icon } = toneStyles[tone];
  const resolvedRole = role ?? (tone === 'danger' || tone === 'warning' ? 'alert' : 'status');

  return (
    <div
      id={id}
      data-tone={tone}
      role={resolvedRole}
      className={cn(
        'grid w-full grid-cols-[auto_1fr] items-start gap-x-3 gap-y-0.5 rounded-[0.875rem] px-3.5 py-3 text-left text-[0.875rem] leading-[1.45]',
        toneClassName,
        className,
      )}
      {...props}
    >
      <span className="mt-0.5 shrink-0 [&_svg]:size-[18px]">
        {icon ?? <Icon aria-hidden="true" />}
      </span>
      <div className="min-w-0">
        <p className="font-semibold wrap-anywhere">{title}</p>
        {description != null ? <div className="mt-0.5 wrap-anywhere">{description}</div> : null}
        {action != null ? <div className="mt-2">{action}</div> : null}
      </div>
    </div>
  );
}
