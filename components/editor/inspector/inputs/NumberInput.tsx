'use client'

interface NumberInputProps {
  value?: number
  onChange: (value: number) => void
  disabled?: boolean
  placeholder?: string
  isFloat?: boolean
}

export function NumberInput({ value, onChange, disabled, placeholder = '0', isFloat }: NumberInputProps) {
  return (
    <input
      type="number"
      value={value ?? ''}
      onChange={e => {
        const v = isFloat ? parseFloat(e.target.value) : parseInt(e.target.value)
        if (!isNaN(v)) onChange(v)
      }}
      step={isFloat ? 0.01 : 1}
      disabled={disabled}
      placeholder={placeholder}
      className="w-full h-7 px-2.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[12px] font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)] disabled:opacity-40"
    />
  )
}
