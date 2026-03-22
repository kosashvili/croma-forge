'use client'

import * as React from 'react'
import { cn } from '@/lib/utils/cn'

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, ...props }, ref) => {
    return (
      <div className="flex flex-col gap-1 w-full">
        {label && (
          <label className="section-label">{label}</label>
        )}
        <div className="relative flex items-center">
          {icon && (
            <span className="absolute left-2.5 text-[var(--text-tertiary)] pointer-events-none flex items-center">
              {icon}
            </span>
          )}
          <input
            ref={ref}
            className={cn(
              'w-full h-7 rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)]',
              'px-2.5 text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]',
              'transition-colors duration-100',
              'focus:outline-none focus:border-[var(--border-focus)] focus:bg-[var(--bg-overlay)]',
              'disabled:opacity-40 disabled:cursor-not-allowed',
              icon && 'pl-8',
              error && 'border-[var(--status-error)] focus:border-[var(--status-error)]',
              className
            )}
            {...props}
          />
        </div>
        {error && (
          <span className="text-[11px] text-[var(--status-error)]">{error}</span>
        )}
      </div>
    )
  }
)
Input.displayName = 'Input'

export { Input }
