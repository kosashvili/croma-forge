import { notFound } from 'next/navigation'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { EditorClientWrapper } from './EditorClientWrapper'

interface EditorPageProps {
  params: Promise<{ projectId: string }>
}

export default async function EditorPage({ params }: EditorPageProps) {
  const { projectId } = await params
  const session = await auth()

  if (!session?.user?.id) notFound()

  const project = await prisma.project.findUnique({
    where: { id: projectId, userId: session.user.id },
    include: {
      collections: {
        include: {
          modes: true,
          variables: {
            include: {
              values: true,
            },
          },
        },
      },
    },
  })

  if (!project) notFound()

  // Serialize for client
  const serialized = {
    ...project,
    createdAt: project.createdAt.toISOString(),
    updatedAt: project.updatedAt.toISOString(),
    collections: project.collections.map(col => ({
      ...col,
      createdAt: col.createdAt.toISOString(),
      updatedAt: col.updatedAt.toISOString(),
      modes: col.modes.map(m => ({
        id: m.id,
        name: m.name,
        collectionId: m.collectionId,
        createdAt: m.createdAt.toISOString(),
        updatedAt: m.updatedAt.toISOString(),
      })),
      variables: col.variables.map(v => ({
        id: v.id,
        name: v.name,
        type: v.type,
        layer: v.layer,
        collectionId: v.collectionId,
        description: v.description ?? undefined,
        posX: v.posX,
        posY: v.posY,
        values: v.values.map(val => ({
          id: val.id,
          variableId: val.variableId,
          modeId: val.modeId,
          isAlias: val.isAlias,
          rawValue: val.rawValue ?? undefined,
          aliasTargetId: val.aliasTargetId ?? undefined,
        })),
      })),
    })),
  }

  return <EditorClientWrapper project={serialized as any} />
}
