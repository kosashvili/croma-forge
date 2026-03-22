'use client'

import { useEffect } from 'react'
import { useTokenStore } from '@/lib/store/tokenStore'
import { useEditorStore } from '@/lib/store/editorStore'
import { EditorLayout } from '@/components/editor/EditorLayout'
import type { Project } from '@/lib/types/token.types'

interface EditorClientWrapperProps {
  project: Project
}

export function EditorClientWrapper({ project }: EditorClientWrapperProps) {
  const { loadCollections, setActiveCollection } = useTokenStore()
  const { selectCollection } = useEditorStore()

  useEffect(() => {
    loadCollections(project.collections)
    if (project.collections.length > 0) {
      setActiveCollection(project.collections[0].id)
      selectCollection(project.collections[0].id)
    }
  }, [project.id]) // only on project change

  return <EditorLayout project={project} />
}
