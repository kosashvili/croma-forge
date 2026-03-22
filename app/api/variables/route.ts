import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createSchema = z.object({
  name: z.string().min(1).max(200),
  type: z.enum(['COLOR', 'NUMBER', 'FLOAT', 'STRING', 'BOOLEAN']),
  layer: z.enum(['PRIMITIVE', 'SEMANTIC', 'COMPONENT']),
  collectionId: z.string(),
  description: z.string().optional(),
  posX: z.number().optional(),
  posY: z.number().optional(),
})

const setValueSchema = z.object({
  variableId: z.string(),
  modeId: z.string(),
  isAlias: z.boolean(),
  rawValue: z.unknown().optional(),
  aliasTargetId: z.string().optional(),
})

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()

  // Handle set value action
  if (body.action === 'setValue') {
    const parsed = setValueSchema.safeParse(body)
    if (!parsed.success) return NextResponse.json({ error: 'Invalid' }, { status: 400 })

    const value = await prisma.variableValue.upsert({
      where: { variableId_modeId: { variableId: parsed.data.variableId, modeId: parsed.data.modeId } },
      update: {
        isAlias: parsed.data.isAlias,
        rawValue: parsed.data.rawValue as any ?? null,
        aliasTargetId: parsed.data.aliasTargetId ?? null,
      },
      create: {
        variableId: parsed.data.variableId,
        modeId: parsed.data.modeId,
        isAlias: parsed.data.isAlias,
        rawValue: parsed.data.rawValue as any ?? null,
        aliasTargetId: parsed.data.aliasTargetId ?? null,
      },
    })
    return NextResponse.json({ data: value })
  }

  const parsed = createSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })

  const variable = await prisma.variable.create({
    data: {
      name: parsed.data.name,
      type: parsed.data.type,
      layer: parsed.data.layer,
      collectionId: parsed.data.collectionId,
      description: parsed.data.description,
      posX: parsed.data.posX ?? 0,
      posY: parsed.data.posY ?? 0,
    },
    include: { values: true },
  })

  return NextResponse.json({ data: variable }, { status: 201 })
}
