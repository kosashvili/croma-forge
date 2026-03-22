'use client'

import * as Switch from '@radix-ui/react-switch'

interface BooleanInputProps {
  value?: boolean
  onChange: (value: boolean) => void
  disabled?: boolean
}

export function BooleanInput({ value, onChange, disabled }: BooleanInputProps) {
  return (
    <div className="flex items-center gap-2">
      <Switch.Root
        checked={value ?? false}
        onCheckedChange={onChange}
        disabled={disabled}
        className="w-8 h-4 rounded-full transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] disabled:opacity-40"
        style={{
          background: value ? 'var(--accent-primary)' : 'var(--bg-overlay)',
          border: '1px solid var(--border-default)',
        }}
      >
        <Switch.Thumb
          className="block w-3 h-3 rounded-full bg-white transition-transform duration-150"
          style={{ transform: value ? 'translateX(18px)' : 'translateX(2px)' }}
        />
      </Switch.Root>
      <span className="text-[12px] text-[var(--text-secondary)]">
        {value ? 'true' : 'false'}
      </span>
    </div>
  )
}
