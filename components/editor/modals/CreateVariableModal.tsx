'use client'

import { useState } from 'react'
import { useEditorStore } from '@/lib/store/editorStore'
import { useTokenStore } from '@/lib/store/tokenStore'
import { Modal } from '@/components/ui/Modal'
import { Input } from '@/components/ui/Input'
import { Select } from '@/components/ui/Select'
import { Button } from '@/components/ui/Button'
import type { TokenType, TokenLayer } from '@/lib/types/token.types'
import { toast } from 'sonner'

export function CreateVariableModal() {
  const { isCreateVariableOpen, closeCreateVariable } = useEditorStore()
  const { collections, activeCollectionId, addVariable } = useTokenStore()
  const { selectVariable } = useEditorStore()

  const [name, setName] = useState('')
  const [type, setType] = useState<TokenType>('COLOR')
  const [layer, setLayer] = useState<TokenLayer>('PRIMITIVE')
  const [collectionId, setCollectionId] = useState(activeCollectionId ?? '')
  const [error, setError] = useState('')

  const activeCol = collections.find(c => c.id === (collectionId || activeCollectionId))

  const handleCreate = () => {
    if (!name.trim()) { setError('Name is required'); return }
    if (!collectionId && !activeCollectionId) { setError('Select a collection'); return }

    const variable = addVariable({
      name: name.trim(),
      type,
      layer,
      collectionId: collectionId || activeCollectionId!,
    })

    toast.success(`Token "${name}" created`)
    selectVariable(variable.id)
    setName('')
    setError('')
    closeCreateVariable()
  }

  return (
    <Modal
      open={isCreateVariableOpen}
      onOpenChange={(open) => !open && closeCreateVariable()}
      title="New Token"
      description="Add a new design token to your collection."
      size="sm"
    >
      <div className="flex flex-col gap-3 mt-3">
        <Input
          label="Token name"
          placeholder="colors/primary/500"
          value={name}
          onChange={e => { setName(e.target.value); setError('') }}
          error={error}
          onKeyDown={e => e.key === 'Enter' && handleCreate()}
          autoFocus
        />

        <div className="grid grid-cols-2 gap-2">
          <Select
            label="Type"
            value={type}
            onValueChange={v => setType(v as TokenType)}
            options={[
              { value: 'COLOR', label: 'Color' },
              { value: 'NUMBER', label: 'Number' },
              { value: 'FLOAT', label: 'Float' },
              { value: 'STRING', label: 'String' },
              { value: 'BOOLEAN', label: 'Boolean' },
            ]}
          />
          <Select
            label="Layer"
            value={layer}
            onValueChange={v => setLayer(v as TokenLayer)}
            options={[
              { value: 'PRIMITIVE', label: 'Primitive' },
              { value: 'SEMANTIC', label: 'Semantic' },
              { value: 'COMPONENT', label: 'Component' },
            ]}
          />
        </div>

        {collections.length > 1 && (
          <Select
            label="Collection"
            value={collectionId || activeCollectionId || ''}
            onValueChange={setCollectionId}
            options={collections.map(c => ({ value: c.id, label: c.name }))}
          />
        )}

        <div className="flex gap-2 justify-end mt-1">
          <Button variant="ghost" onClick={closeCreateVariable}>Cancel</Button>
          <Button variant="default" onClick={handleCreate}>Create token</Button>
        </div>
      </div>
    </Modal>
  )
}
