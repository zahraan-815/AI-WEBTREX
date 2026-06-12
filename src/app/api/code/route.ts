import { NextRequest, NextResponse } from 'next/server'
import { getZAI } from '@/lib/zai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt, language } = body

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    const lang = language || 'TypeScript'

    const zai = await getZAI()

    const systemMessage = {
      role: 'assistant' as const,
      content: `You are web_trex_, an expert code assistant. When the user asks for code, provide clean, well-documented ${lang} code with explanations. Format your response as follows:

1. First, provide a brief explanation of your approach.
2. Then provide the code in a fenced code block with the language specified (e.g., \`\`\`${lang.toLowerCase()}).
3. After the code, provide any additional notes or usage instructions.

Always follow best practices, include appropriate error handling, and write production-quality code.`,
    }

    const completion = await zai.chat.completions.create({
      messages: [
        systemMessage,
        { role: 'user' as const, content: prompt },
      ],
      thinking: { type: 'disabled' },
    })

    const content = completion.choices[0]?.message?.content || ''

    return NextResponse.json({ content })
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to process code request'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
