'use client'

import { useState, useRef, useEffect } from 'react'
import { HexColorPicker } from 'react-colorful'
import * as Popover from '@radix-ui/react-popover'
import type { ColorValue } from '@/lib/types/token.types'
import { colorToHex, hexToColor, isValidHex } from '@/lib/utils/colorUtils'

interface ColorInputProps {
  value?: ColorValue
  onChange: (value: ColorValue) => void
  disabled?: boolean
}

export function ColorInput({ value, onChange, disabled }: ColorInputProps) {
  const hex = value ? colorToHex(value) : '#000000'
  const [inputVal, setInputVal] = useState(hex)
  const [isOpen, setIsOpen] = useState(false)

  useEffect(() => {
    setInputVal(value ? colorToHex(value) : '#000000')
  }, [value])

  const handleHexChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    setInputVal(raw)
    const val = raw.startsWith('#') ? raw : `#${raw}`
    if (isValidHex(val)) {
      onChange(hexToColor(val))
    }
  }

  const handlePickerChange = (newHex: string) => {
    setInputVal(newHex)
    onChange(hexToColor(newHex))
  }

  return (
    <div className="flex items-center gap-2 w-full">
      <Popover.Root open={isOpen} onOpenChange={setIsOpen}>
        <Popover.Trigger asChild disabled={disabled}>
          <button
            className="w-7 h-7 rounded-md flex-shrink-0 ring-1 ring-black/20 hover:ring-[var(--border-focus)] transition-all cursor-pointer disabled:cursor-not-allowed"
            style={{ background: hex }}
          />
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="z-[200] rounded-xl p-3 bg-[var(--bg-overlay)] border border-[var(--border-default)] shadow-[var(--shadow-lg)] animate-fade-in"
            sideOffset={8}
          >
            <HexColorPicker
              color={hex}
              onChange={handlePickerChange}
              style={{ width: 200, height: 160 }}
            />
            <Popover.Arrow className="fill-[var(--border-default)]" />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>

      <input
        value={inputVal}
        onChange={handleHexChange}
        disabled={disabled}
        placeholder="#000000"
        className="flex-1 h-7 px-2.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[12px] font-mono text-[var(--text-primary)] focus:outline-none focus:border-[var(--border-focus)] disabled:opacity-40 uppercase"
        maxLength={9}
      />
    </div>
  )
}
