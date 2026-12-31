'use client';

import * as React from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { Select as SelectPrimitive } from 'radix-ui';
import { cn } from './cn';

export interface SelectAppOption {
  value: string;
  label: React.ReactNode;
  disabled?: boolean;
}

export interface SelectAppProps {
  id: string;
  options: SelectAppOption[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  name?: string;
  disabled?: boolean;
  className?: string;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
}

export function SelectApp({
  id,
  options,
  value,
  defaultValue,
  onValueChange,
  placeholder = 'Pilih opsi',
  name,
  disabled,
  className,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedBy,
}: SelectAppProps) {
  return (
    <SelectPrimitive.Root
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      disabled={disabled}
      name={name}
    >
      <SelectPrimitive.Trigger
        id={id}
        aria-invalid={ariaInvalid || undefined}
        aria-describedby={ariaDescribedBy}
        className={cn(
          'flex min-h-target w-full min-w-0 items-center justify-between gap-2 rounded-control border border-control bg-surface px-3.5 text-left text-[0.90625rem] leading-[1.375rem] text-ink transition-[background-color,border-color,box-shadow] duration-140 hover:enabled:bg-canvas focus-visible:border-focus aria-invalid:border-danger aria-invalid:ring-[3px] aria-invalid:ring-invalid-ring disabled:cursor-not-allowed disabled:border-divider disabled:bg-surface-muted disabled:text-ink-disabled data-[placeholder]:text-ink-muted',
          className,
        )}
      >
        <SelectPrimitive.Value placeholder={placeholder} />
        <SelectPrimitive.Icon asChild>
          <ChevronDown className="size-4 shrink-0 text-ink-muted" aria-hidden="true" />
        </SelectPrimitive.Icon>
      </SelectPrimitive.Trigger>
      <SelectPrimitive.Portal>
        <SelectPrimitive.Content
          position="popper"
          sideOffset={6}
          className="z-50 max-h-(--radix-select-content-available-height) min-w-(--radix-select-trigger-width) overflow-hidden rounded-[0.875rem] bg-surface text-ink shadow-panel"
        >
          <SelectPrimitive.Viewport className="p-1">
            {options.map((option) => (
              <SelectPrimitive.Item
                key={option.value}
                value={option.value}
                disabled={option.disabled}
                className="relative flex min-h-target w-full cursor-pointer items-center rounded-[0.625rem] py-2 pr-9 pl-3 text-[0.90625rem] leading-[1.375rem] text-ink outline-none select-none data-[highlighted]:bg-surface-muted data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
              >
                <SelectPrimitive.ItemText>{option.label}</SelectPrimitive.ItemText>
                <SelectPrimitive.ItemIndicator className="absolute right-3 inline-flex">
                  <Check className="size-4 text-primary" aria-hidden="true" />
                </SelectPrimitive.ItemIndicator>
              </SelectPrimitive.Item>
            ))}
          </SelectPrimitive.Viewport>
        </SelectPrimitive.Content>
      </SelectPrimitive.Portal>
    </SelectPrimitive.Root>
  );
}
