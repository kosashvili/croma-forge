import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const updateSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
})

interface Params {
  params: Promise<{ projectId: string }>
}

export async function GET(req: Request, { params }: Params) {
  const { projectId } = await params
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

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

  return NextResponse.json({ data: project })
}

export async function PATCH(req: Request, { params }: Params) {
  const { projectId } = await params
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  }

  const project = await prisma.project.updateMany({
    where: { id: projectId, userId: session.user.id },
    data: parsed.data,
  })

  return NextResponse.json({ data: project })
}

export async function DELETE(req: Request, { params }: Params) {
  const { projectId } = await params
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  await prisma.project.deleteMany({
    where: { id: projectId, userId: session.user.id },
  })

  return NextResponse.json({ success: true })
}
