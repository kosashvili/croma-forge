import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { exportToJSON } from '@/lib/utils/exportUtils'
import type { Collection, Variable, VariableValue, Mode } from '@/lib/types/token.types'

export async function GET(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const url = new URL(req.url)
  const projectId = url.searchParams.get('projectId')
  if (!projectId) return NextResponse.json({ error: 'projectId required' }, { status: 400 })

  const project = await prisma.project.findUnique({
    where: { id: projectId, userId: session.user.id },
    include: {
      collections: {
        include: {
          modes: true,
          variables: { include: { values: true } },
        },
      },
    },
  })

  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const collections = project.collections.map(col => ({
    id: col.id,
    name: col.name,
    projectId: col.projectId,
    modes: col.modes as Mode[],
    variables: col.variables.map(v => ({
      id: v.id,
      name: v.name,
      type: v.type as Variable['type'],
      layer: v.layer as Variable['layer'],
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
      } as VariableValue)),
    })),
  } as Collection))

  const doc = exportToJSON(collections, project.name)
  return NextResponse.json(doc)
}
