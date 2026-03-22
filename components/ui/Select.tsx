'use client'

import * as React from 'react'
import * as SelectPrimitive from '@radix-ui/react-select'
import { ChevronDown, Check } from 'lucide-react'
import { cn } from '@/lib/utils/cn'

interface SelectOption {
  value: string
  label: string
  icon?: React.ReactNode
}

interface SelectProps {
  value?: string
  onValueChange?: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  label?: string
  disabled?: boolean
  className?: string
}

export function Select({
  value,
  onValueChange,
  options,
  placeholder = 'Select…',
  label,
  disabled,
  className,
}: SelectProps) {
  return (
    <div className="flex flex-col gap-1 w-full">
      {label && <label className="section-label">{label}</label>}
      <SelectPrimitive.Root value={value} onValueChange={onValueChange} disabled={disabled}>
        <SelectPrimitive.Trigger
          className={cn(
            'flex items-center justify-between h-7 px-2.5 rounded-md',
            'border border-[var(--border-default)] bg-[var(--bg-elevated)]',
            'text-[12px] text-[var(--text-primary)] cursor-pointer',
            'hover:bg-[var(--bg-hover)] hover:border-[var(--border-strong)]',
            'focus:outline-none focus:border-[var(--border-focus)]',
            'data-[placeholder]:text-[var(--text-tertiary)]',
            'disabled:opacity-40 disabled:cursor-not-allowed',
            'transition-colors duration-100',
            className
          )}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon>
            <ChevronDown size={11} className="text-[var(--text-tertiary)]" />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={4}
            className={cn(
              'z-[200] min-w-[140px] rounded-lg overflow-hidden',
              'bg-[var(--bg-overlay)] border border-[var(--border-default)]',
              'shadow-[var(--shadow-lg)] animate-fade-in'
            )}
          >
            <SelectPrimitive.Viewport className="p-1">
              {options.map(opt => (
                <SelectPrimitive.Item
                  key={opt.value}
                  value={opt.value}
                  className={cn(
                    'flex items-center gap-2 h-7 px-2.5 rounded-md text-[12px]',
                    'text-[var(--text-secondary)] cursor-pointer select-none',
                    'hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]',
                    'data-[highlighted]:bg-[var(--bg-hover)] data-[highlighted]:text-[var(--text-primary)]',
                    'data-[state=checked]:text-[var(--text-primary)]',
                    'focus:outline-none transition-colors duration-75'
                  )}
                >
                  {opt.icon && <span>{opt.icon}</span>}
                  <SelectPrimitive.ItemText>{opt.label}</SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="ml-auto">
                    <Check size={11} className="text-[var(--accent-primary)]" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </div>
  )
}
