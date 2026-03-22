'use client'

import { useState, useMemo } from 'react'
import { Link2, Search, ChevronRight } from 'lucide-react'
import * as Popover from '@radix-ui/react-popover'
import type { Variable, Mode } from '@/lib/types/token.types'
import { useTokenStore } from '@/lib/store/tokenStore'
import { colorToHex } from '@/lib/utils/colorUtils'
import { Button } from '@/components/ui/Button'
import { toast } from 'sonner'
import { cn } from '@/lib/utils/cn'

interface AliasSelectorProps {
  variable: Variable
  modes: Mode[]
}

export function AliasSelector({ variable, modes }: AliasSelectorProps) {
  const { setVariableAlias, getAllVariables } = useTokenStore()
  const [search, setSearch] = useState('')
  const [selectedModeId, setSelectedModeId] = useState(modes[0]?.id ?? '')

  const allVariables = getAllVariables()
  const compatibleVars = useMemo(() =>
    allVariables.filter(v =>
      v.id !== variable.id &&
      v.type === variable.type &&
      (search ? v.name.toLowerCase().includes(search.toLowerCase()) : true)
    ),
    [allVariables, variable.id, variable.type, search]
  )

  function handleSelect(targetId: string) {
    if (!selectedModeId) return
    const success = setVariableAlias(variable.id, selectedModeId, targetId)
    if (!success) {
      toast.error('Circular dependency — alias not set')
    } else {
      toast.success('Alias set')
    }
  }

  if (modes.length === 0) return null

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <Button variant="secondary" size="sm" className="gap-1.5">
          <Link2 size={11} />
          Set alias
        </Button>
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          className="z-[200] w-64 rounded-xl bg-[var(--bg-overlay)] border border-[var(--border-default)] shadow-[var(--shadow-lg)] animate-fade-in overflow-hidden"
          sideOffset={6}
        >
          {/* Mode selector */}
          {modes.length > 1 && (
            <div className="flex items-center gap-1 p-2 border-b border-[var(--border-subtle)]">
              <span className="text-[10px] text-[var(--text-tertiary)] mr-1">Mode:</span>
              {modes.map(m => (
                <button
                  key={m.id}
                  onClick={() => setSelectedModeId(m.id)}
                  className={cn(
                    'px-2 h-5 rounded text-[10px] font-medium transition-all',
                    selectedModeId === m.id
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                  )}
                >
                  {m.name}
                </button>
              ))}
            </div>
          )}

          {/* Search */}
          <div className="p-2 border-b border-[var(--border-subtle)]">
            <div className="relative flex items-center">
              <Search size={11} className="absolute left-2 text-[var(--text-tertiary)] pointer-events-none" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search tokens…"
                className="w-full h-6 pl-6 pr-2 text-[11px] bg-[var(--bg-elevated)] border border-[var(--border-default)] rounded-md text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--border-focus)]"
                autoFocus
              />
            </div>
          </div>

          {/* Token list */}
          <div className="max-h-52 overflow-y-auto p-1">
            {compatibleVars.length === 0 ? (
              <p className="text-[11px] text-[var(--text-tertiary)] text-center py-4">
                No compatible tokens
              </p>
            ) : (
              compatibleVars.map(v => {
                const firstVal = v.values[0]
                let colorPreview: string | null = null
                if (v.type === 'COLOR' && firstVal?.rawValue && !firstVal.isAlias) {
                  try { colorPreview = colorToHex(firstVal.rawValue as { r: number; g: number; b: number; a: number }) }
                  catch { /* ignore */ }
                }
                return (
                  <button
                    key={v.id}
                    onClick={() => handleSelect(v.id)}
                    className="w-full flex items-center gap-2 h-7 px-2 rounded-md text-left hover:bg-[var(--bg-hover)] transition-colors"
                  >
                    {colorPreview ? (
                      <span className="w-3 h-3 rounded-sm ring-1 ring-black/20 flex-shrink-0" style={{ background: colorPreview }} />
                    ) : (
                      <span
                        className="w-3 h-3 rounded-sm flex-shrink-0"
                        style={{
                          background:
                            v.layer === 'PRIMITIVE'
                              ? 'var(--layer-primitive)'
                              : v.layer === 'SEMANTIC'
                              ? 'var(--layer-semantic)'
                              : 'var(--layer-component)',
                          opacity: 0.6,
                        }}
                      />
                    )}
                    <span className="text-[11px] text-[var(--text-secondary)] truncate flex-1">{v.name}</span>
                    <span className="text-[10px] text-[var(--text-tertiary)] flex-shrink-0">{v.type}</span>
                  </button>
                )
              })
            )}
          </div>
          <Popover.Arrow className="fill-[var(--border-default)]" />
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  )
}
