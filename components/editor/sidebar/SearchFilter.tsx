'use client'

import { Search, X, Filter } from 'lucide-react'
import * as Popover from '@radix-ui/react-popover'
import { useEditorStore } from '@/lib/store/editorStore'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import type { TokenType, TokenLayer } from '@/lib/types/token.types'
import { cn } from '@/lib/utils/cn'

const TOKEN_TYPES: { value: TokenType; label: string; color: string }[] = [
  { value: 'COLOR', label: 'Color', color: 'var(--type-color)' },
  { value: 'NUMBER', label: 'Number', color: 'var(--type-number)' },
  { value: 'FLOAT', label: 'Float', color: 'var(--type-float)' },
  { value: 'STRING', label: 'String', color: 'var(--type-string)' },
  { value: 'BOOLEAN', label: 'Boolean', color: 'var(--type-boolean)' },
]

const TOKEN_LAYERS: { value: TokenLayer; label: string; color: string }[] = [
  { value: 'PRIMITIVE', label: 'Primitive', color: 'var(--layer-primitive)' },
  { value: 'SEMANTIC', label: 'Semantic', color: 'var(--layer-semantic)' },
  { value: 'COMPONENT', label: 'Component', color: 'var(--layer-component)' },
]

export function SearchFilter() {
  const { searchQuery, typeFilter, layerFilter, setSearchQuery, setTypeFilter, setLayerFilter } =
    useEditorStore()

  const hasFilters = typeFilter !== null || layerFilter !== null
  const activeFilterCount = (typeFilter ? 1 : 0) + (layerFilter ? 1 : 0)

  return (
    <div className="flex items-center gap-1.5 px-3 py-2 border-b border-[var(--border-subtle)]">
      <div className="flex-1">
        <div className="relative flex items-center">
          <Search size={11} className="absolute left-2.5 text-[var(--text-tertiary)] pointer-events-none" />
          <input
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search tokens…"
            className={cn(
              'w-full h-6 pl-7 pr-2 rounded-md text-[11px]',
              'bg-[var(--bg-elevated)] border border-[var(--border-default)]',
              'text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]',
              'focus:outline-none focus:border-[var(--border-focus)]',
              'transition-colors duration-100'
            )}
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
            >
              <X size={10} />
            </button>
          )}
        </div>
      </div>

      <Popover.Root>
        <Popover.Trigger asChild>
          <Button
            variant={hasFilters ? 'default' : 'ghost'}
            size="icon-sm"
            className="relative flex-shrink-0"
          >
            <Filter size={11} />
            {activeFilterCount > 0 && (
              <span
                className="absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full text-[9px] font-bold flex items-center justify-center text-white"
                style={{ background: 'var(--accent-primary)' }}
              >
                {activeFilterCount}
              </span>
            )}
          </Button>
        </Popover.Trigger>
        <Popover.Portal>
          <Popover.Content
            className="z-50 w-52 rounded-xl bg-[var(--bg-overlay)] border border-[var(--border-default)] shadow-[var(--shadow-lg)] p-3 animate-fade-in"
            sideOffset={6}
            align="end"
          >
            <div className="mb-3">
              <p className="section-label mb-2">Type</p>
              <div className="flex flex-wrap gap-1">
                {TOKEN_TYPES.map(t => (
                  <button
                    key={t.value}
                    onClick={() => setTypeFilter(typeFilter === t.value ? null : t.value)}
                    className={cn(
                      'chip transition-all duration-100',
                      typeFilter === t.value
                        ? 'opacity-100 ring-1'
                        : 'opacity-60 hover:opacity-100'
                    )}
                    style={{
                      background: `${t.color}18`,
                      color: t.color,
                      ringColor: t.color,
                    } as React.CSSProperties}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="section-label mb-2">Layer</p>
              <div className="flex flex-wrap gap-1">
                {TOKEN_LAYERS.map(l => (
                  <button
                    key={l.value}
                    onClick={() => setLayerFilter(layerFilter === l.value ? null : l.value)}
                    className={cn(
                      'chip transition-all duration-100',
                      layerFilter === l.value
                        ? 'opacity-100 ring-1'
                        : 'opacity-60 hover:opacity-100'
                    )}
                    style={{
                      background: `${l.color}18`,
                      color: l.color,
                    } as React.CSSProperties}
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {hasFilters && (
              <button
                onClick={() => { setTypeFilter(null); setLayerFilter(null) }}
                className="mt-3 w-full text-[11px] text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors"
              >
                Clear filters
              </button>
            )}
            <Popover.Arrow className="fill-[var(--border-default)]" />
          </Popover.Content>
        </Popover.Portal>
      </Popover.Root>
    </div>
  )
}
