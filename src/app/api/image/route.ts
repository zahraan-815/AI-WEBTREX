import { NextRequest, NextResponse } from 'next/server'
import { getZAI } from '@/lib/zai'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { prompt, size } = body

    if (!prompt || typeof prompt !== 'string') {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    const validSizes = [
      '1024x1024',
      '768x1344',
      '864x1152',
      '1344x768',
      '1152x864',
      '1440x720',
      '720x1440',
    ]
    const imageSize = validSizes.includes(size) ? size : '1024x1024'

    const zai = await getZAI()

    const response = await zai.images.generations.create({
      prompt,
      size: imageSize as '1024x1024',
    })

    const imageBase64 = response.data[0]?.base64 || ''

    return NextResponse.json({ image: imageBase64 })
  } catch (error: unknown) {
    const message =
      error instanceof Error
        ? error.message
        : 'Failed to generate image'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
