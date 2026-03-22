'use client'

import { useState, useEffect } from 'react'
import { X, Trash2, Copy } from 'lucide-react'
import { useEditorStore } from '@/lib/store/editorStore'
import { useTokenStore } from '@/lib/store/tokenStore'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { LayerBadge, TypeBadge } from '@/components/ui/Badge'
import { ModeValuesGrid } from './ModeValuesGrid'
import { AliasSelector } from './AliasSelector'
import { AliasChainPreview } from './AliasChainPreview'
import type { TokenType, TokenLayer } from '@/lib/types/token.types'
import { toast } from 'sonner'

const TOKEN_TYPE_OPTIONS: { value: TokenType; label: string }[] = [
  { value: 'COLOR', label: 'Color' },
  { value: 'NUMBER', label: 'Number' },
  { value: 'FLOAT', label: 'Float' },
  { value: 'STRING', label: 'String' },
  { value: 'BOOLEAN', label: 'Boolean' },
]

const TOKEN_LAYER_OPTIONS: { value: TokenLayer; label: string }[] = [
  { value: 'PRIMITIVE', label: 'Primitive' },
  { value: 'SEMANTIC', label: 'Semantic' },
  { value: 'COMPONENT', label: 'Component' },
]

export function InspectorPanel() {
  const { selectedVariableId, selectVariable } = useEditorStore(s => ({
    selectedVariableId: s.selectedVariableId,
    selectVariable: s.selectVariable,
  }))

  const {
    getVariable,
    getCollection,
    collections,
    updateVariable,
    deleteVariable,
    renameVariable,
    activeModeId: storeModeId,
  } = useTokenStore()

  const variable = selectedVariableId ? getVariable(selectedVariableId) : undefined
  const collection = variable ? getCollection(variable.collectionId) : undefined

  const [name, setName] = useState('')
  const [description, setDescription] = useState('')

  useEffect(() => {
    if (variable) {
      setName(variable.name)
      setDescription(variable.description ?? '')
    }
  }, [variable])

  if (!variable) {
    return (
      <div
        className="panel panel-right flex flex-col items-center justify-center text-center px-4"
        style={{ width: 320 }}
      >
        <p className="text-[12px] text-[var(--text-tertiary)]">
          Select a token to inspect
        </p>
      </div>
    )
  }

  const handleRename = () => {
    if (name.trim() && name !== variable.name) {
      renameVariable(variable.id, name.trim())
      toast.success('Token renamed')
    }
  }

  const handleDelete = () => {
    if (confirm(`Delete token "${variable.name}"?`)) {
      deleteVariable(variable.id)
      selectVariable(null)
      toast.success('Token deleted')
    }
  }

  const handleDuplicate = () => {
    // TODO: implement duplicate
    toast.info('Duplicate coming soon')
  }

  const activeMid = storeModeId ?? collection?.modes[0]?.id

  return (
    <div
      className="panel panel-right h-full flex flex-col"
      style={{ width: 320 }}
    >
      {/* Header */}
      <div className="panel-header justify-between">
        <span className="section-label">Inspector</span>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon-sm" onClick={handleDuplicate} title="Duplicate">
            <Copy size={12} />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={handleDelete} title="Delete token">
            <Trash2 size={12} style={{ color: 'var(--status-error)' }} />
          </Button>
          <Button variant="ghost" size="icon-sm" onClick={() => selectVariable(null)} title="Close">
            <X size={12} />
          </Button>
        </div>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 flex flex-col gap-4">
          {/* Name */}
          <div>
            <Input
              label="Name"
              value={name}
              onChange={e => setName(e.target.value)}
              onBlur={handleRename}
              onKeyDown={e => e.key === 'Enter' && handleRename()}
              placeholder="token/name"
            />
            <p className="text-[10px] text-[var(--text-tertiary)] mt-1">
              Use slash notation: colors/primary/500
            </p>
          </div>

          {/* Type + Layer row */}
          <div className="grid grid-cols-2 gap-2">
            <Select
              label="Type"
              value={variable.type}
              options={TOKEN_TYPE_OPTIONS}
              onValueChange={v => updateVariable(variable.id, { type: v as TokenType })}
            />
            <Select
              label="Layer"
              value={variable.layer}
              options={TOKEN_LAYER_OPTIONS}
              onValueChange={v => updateVariable(variable.id, { layer: v as TokenLayer })}
            />
          </div>

          {/* Collection */}
          <div>
            <p className="section-label mb-1">Collection</p>
            <p className="text-[12px] text-[var(--text-secondary)]">{collection?.name ?? '—'}</p>
          </div>

          {/* Description */}
          <div>
            <p className="section-label mb-1">Description</p>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              onBlur={() => updateVariable(variable.id, { description: description || undefined })}
              placeholder="Optional description…"
              rows={2}
              className="w-full px-2.5 py-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)] text-[12px] text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:outline-none focus:border-[var(--border-focus)] resize-none"
            />
          </div>

          {/* Separator */}
          <div className="h-px bg-[var(--border-subtle)]" />

          {/* Mode values */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="section-label">Values by mode</p>
              {collection && collection.modes.length > 0 && (
                <AliasSelector variable={variable} modes={collection.modes} />
              )}
            </div>
            {collection ? (
              <ModeValuesGrid variable={variable} modes={collection.modes} />
            ) : (
              <p className="text-[11px] text-[var(--text-tertiary)]">No collection</p>
            )}
          </div>

          {/* Alias chain preview */}
          {collection && (
            <AliasChainPreview variable={variable} modeId={activeMid} />
          )}

          {/* Separator */}
          <div className="h-px bg-[var(--border-subtle)]" />

          {/* Metadata */}
          <div>
            <p className="section-label mb-2">Info</p>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[var(--text-tertiary)]">ID</span>
                <span className="text-[11px] font-mono text-[var(--text-secondary)] truncate max-w-[140px]">
                  {variable.id}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[var(--text-tertiary)]">Type</span>
                <TypeBadge type={variable.type} />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] text-[var(--text-tertiary)]">Layer</span>
                <LayerBadge layer={variable.layer} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
