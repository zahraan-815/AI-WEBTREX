import { NextRequest, NextResponse } from 'next/server'
import { getZAI } from '@/lib/zai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { messages } = body

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: 'Messages array is required' },
        { status: 400 }
      )
    }

    const zai = await getZAI()

    const systemMessage = {
      role: 'assistant' as const,
      content:
        'You are web_trex_, a professional and helpful AI assistant. Provide clear, concise, and well-structured responses. When appropriate, use markdown formatting for better readability. Be thorough but avoid unnecessary verbosity.',
    }

    const completion = await zai.chat.completions.create({
      messages: [systemMessage, ...messages],
      thinking: { type: 'disabled' },
    })

    const content = completion.choices[0]?.message?.content || ''

    return NextResponse.json({ content })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to process chat request'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
