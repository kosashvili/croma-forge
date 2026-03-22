'use client'

import { useState } from 'react'
import { Link2, Link2Off } from 'lucide-react'
import type { Variable, Mode, VariableValue, RawTokenValue } from '@/lib/types/token.types'
import { useTokenStore } from '@/lib/store/tokenStore'
import { ColorInput } from './inputs/ColorInput'
import { NumberInput } from './inputs/NumberInput'
import { BooleanInput } from './inputs/BooleanInput'
import { Button } from '@/components/ui/Button'
import { Tooltip } from '@/components/ui/Tooltip'
import { toast } from 'sonner'
import { cn } from '@/lib/utils/cn'

interface ModeValuesGridProps {
  variable: Variable
  modes: Mode[]
}

export function ModeValuesGrid({ variable, modes }: ModeValuesGridProps) {
  const { setVariableValue, setVariableAlias, clearVariableAlias, getAllVariables } = useTokenStore()

  function getValue(modeId: string): VariableValue | undefined {
    return variable.values.find(v => v.modeId === modeId)
  }

  function handleValueChange(modeId: string, raw: RawTokenValue) {
    setVariableValue(variable.id, modeId, raw)
  }

  function handleClearAlias(modeId: string) {
    clearVariableAlias(variable.id, modeId)
  }

  if (modes.length === 0) {
    return (
      <p className="text-[11px] text-[var(--text-tertiary)] italic">
        No modes defined. Add a mode to the collection.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-3">
      {modes.map(mode => {
        const val = getValue(mode.id)
        return (
          <div key={mode.id} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-[var(--text-secondary)]">{mode.name}</span>
              {val?.isAlias && (
                <div className="flex items-center gap-1">
                  <span className="text-[10px] text-[var(--accent-primary)] font-mono truncate max-w-[100px]">
                    ↗ alias
                  </span>
                  <Tooltip content="Clear alias">
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => handleClearAlias(mode.id)}
                    >
                      <Link2Off size={10} />
                    </Button>
                  </Tooltip>
                </div>
              )}
            </div>

            {!val?.isAlias && (
              <ValueInput
                type={variable.type}
                value={val?.rawValue}
                onChange={(v) => handleValueChange(mode.id, v)}
              />
            )}

            {val?.isAlias && (
              <div className="h-7 px-2.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)] flex items-center text-[11px] text-[var(--text-tertiary)] italic">
                Referenced token
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

function ValueInput({
  type,
  value,
  onChange,
}: {
  type: Variable['type']
  value?: RawTokenValue
  onChange: (v: RawTokenValue) => void
}) {
  if (type === 'COLOR') {
    return (
      <ColorInput
        value={value as { r: number; g: number; b: number; a: number } | undefined}
        onChange={onChange}
      />
    )
  }
  if (type === 'NUMBER') {
    return (
      <NumberInput value={value as number | undefined} onChange={onChange} />
    )
  }
  if (type === 'FLOAT') {
    return (
      <NumberInput value={value as number | undefined} onChange={onChange} isFloat />
    )
  }
  if (type === 'BOOLEAN') {
    return (
      <BooleanInput value={value as boolean | undefined} onChange={onChange} />
    )
  }
  // STRING
  return (
    <input
      value={(value as string) ?? ''}
      onChange={e => onChange(e.target.value)}
      placeholder="Enter value…"
      className="w-full h-7 px-2.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[12px] text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)]"
    />
  )
}
