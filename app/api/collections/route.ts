import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const createSchema = z.object({
  name: z.string().min(1).max(100),
  projectId: z.string(),
})

export async function POST(req: Request) {
  const session = await auth()
  if (!session?.user?.id) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const body = await req.json()
  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  }

  // Verify ownership
  const project = await prisma.project.findUnique({
    where: { id: parsed.data.projectId, userId: session.user.id },
  })
  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const collection = await prisma.collection.create({
    data: { name: parsed.data.name, projectId: parsed.data.projectId },
    include: { modes: true, variables: { include: { values: true } } },
  })

  return NextResponse.json({ data: collection }, { status: 201 })
}
