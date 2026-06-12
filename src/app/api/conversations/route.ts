import { db } from '@/lib/db'
import { NextRequest, NextResponse } from 'next/server'

export async function GET() {
  try {
    const conversations = await db.conversation.findMany({
      orderBy: { updatedAt: 'desc' },
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    })
    return NextResponse.json({ conversations })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to fetch conversations'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, mode, messages } = body

    const conversation = await db.conversation.create({
      data: {
        title: title || 'New Conversation',
        mode: mode || 'chat',
        messages: messages
          ? {
              create: messages.map((m: { role: string; content: string }) => ({
                role: m.role,
                content: m.content,
              })),
            }
          : undefined,
      },
      include: { messages: true },
    })

    return NextResponse.json({ conversation })
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to create conversation'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
