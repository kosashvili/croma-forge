'use client'

import { useState } from 'react'
import { Plus, ChevronDown, Pencil, Trash2, MoreHorizontal } from 'lucide-react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import { useTokenStore } from '@/lib/store/tokenStore'
import { useEditorStore } from '@/lib/store/editorStore'
import { SearchFilter } from './SearchFilter'
import { CollectionTree } from './CollectionTree'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { toast } from 'sonner'
import { cn } from '@/lib/utils/cn'

export function TokenBrowser({ projectId }: { projectId: string }) {
  const {
    collections,
    activeCollectionId,
    activeModeId,
    setActiveCollection,
    setActiveMode,
    addCollection,
    addMode,
    updateMode,
    deleteMode,
    deleteCollection,
  } = useTokenStore()

  const { openCreateVariable } = useEditorStore()

  const [isAddCollectionOpen, setIsAddCollectionOpen] = useState(false)
  const [newCollectionName, setNewCollectionName] = useState('')
  const [isAddModeOpen, setIsAddModeOpen] = useState(false)
  const [newModeName, setNewModeName] = useState('')

  const activeCollection = collections.find(c => c.id === activeCollectionId)

  const handleAddCollection = () => {
    if (!newCollectionName.trim()) return
    const col = addCollection(newCollectionName.trim(), projectId)
    setActiveCollection(col.id)
    setNewCollectionName('')
    setIsAddCollectionOpen(false)
    toast.success(`Collection "${col.name}" created`)
  }

  const handleAddMode = () => {
    if (!newModeName.trim() || !activeCollectionId) return
    addMode(activeCollectionId, newModeName.trim())
    setNewModeName('')
    setIsAddModeOpen(false)
  }

  return (
    <div className="panel h-full flex flex-col" style={{ width: 280 }}>
      {/* Header */}
      <div className="panel-header justify-between">
        <span className="section-label">Token Browser</span>
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setIsAddCollectionOpen(true)}
            title="New collection"
          >
            <Plus size={12} />
          </Button>
        </div>
      </div>

      {/* Collection switcher */}
      {collections.length > 0 ? (
        <div className="px-2 py-2 border-b border-[var(--border-subtle)]">
          <div className="flex flex-wrap gap-1">
            {collections.map(col => (
              <button
                key={col.id}
                onClick={() => setActiveCollection(col.id)}
                className={cn(
                  'px-2.5 h-6 rounded-md text-[11px] font-medium transition-all duration-100 truncate max-w-[120px]',
                  activeCollectionId === col.id
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-elevated)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)] border border-[var(--border-subtle)]'
                )}
              >
                {col.name}
              </button>
            ))}
          </div>

          {/* Mode tabs */}
          {activeCollection && activeCollection.modes.length > 0 && (
            <div className="flex items-center gap-1 mt-2">
              {activeCollection.modes.map(mode => (
                <button
                  key={mode.id}
                  onClick={() => setActiveMode(mode.id)}
                  className={cn(
                    'px-2 h-5 rounded text-[10px] font-medium transition-all duration-100',
                    activeModeId === mode.id
                      ? 'bg-[rgba(99,102,241,0.15)] text-[var(--accent-primary)]'
                      : 'text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                  )}
                >
                  {mode.name}
                </button>
              ))}
              <button
                onClick={() => setIsAddModeOpen(true)}
                className="w-5 h-5 rounded text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] flex items-center justify-center"
              >
                <Plus size={9} />
              </button>
            </div>
          )}
          {activeCollection && activeCollection.modes.length === 0 && (
            <button
              onClick={() => setIsAddModeOpen(true)}
              className="mt-2 text-[11px] text-[var(--text-tertiary)] hover:text-[var(--accent-primary)] flex items-center gap-1 transition-colors"
            >
              <Plus size={10} />
              Add mode
            </button>
          )}
        </div>
      ) : null}

      {/* Search + filter */}
      <SearchFilter />

      {/* Token tree */}
      <CollectionTree />

      {/* Add token button */}
      {activeCollection && (
        <div className="p-2 border-t border-[var(--border-subtle)]">
          <Button
            variant="secondary"
            size="sm"
            className="w-full justify-center"
            onClick={openCreateVariable}
          >
            <Plus size={11} />
            Add token
          </Button>
        </div>
      )}

      {/* Add collection modal */}
      <Modal
        open={isAddCollectionOpen}
        onOpenChange={setIsAddCollectionOpen}
        title="New Collection"
        size="sm"
      >
        <div className="flex flex-col gap-3 mt-3">
          <Input
            label="Name"
            placeholder="Global, Brand, Components…"
            value={newCollectionName}
            onChange={e => setNewCollectionName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddCollection()}
            autoFocus
          />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setIsAddCollectionOpen(false)}>Cancel</Button>
            <Button variant="default" onClick={handleAddCollection}>Create</Button>
          </div>
        </div>
      </Modal>

      {/* Add mode modal */}
      <Modal
        open={isAddModeOpen}
        onOpenChange={setIsAddModeOpen}
        title="Add Mode"
        size="sm"
      >
        <div className="flex flex-col gap-3 mt-3">
          <Input
            label="Mode name"
            placeholder="Light, Dark, Brand A…"
            value={newModeName}
            onChange={e => setNewModeName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleAddMode()}
            autoFocus
          />
          <div className="flex gap-2 justify-end">
            <Button variant="ghost" onClick={() => setIsAddModeOpen(false)}>Cancel</Button>
            <Button variant="default" onClick={handleAddMode}>Add mode</Button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
