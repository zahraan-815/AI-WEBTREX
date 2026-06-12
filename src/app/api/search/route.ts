import { NextRequest, NextResponse } from 'next/server'
import { getZAI } from '@/lib/zai'

interface SearchFunctionResultItem {
  title?: string
  url?: string
  snippet?: string
  favicon?: string
  date?: string
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { query, num } = body

    if (!query || typeof query !== 'string') {
      return NextResponse.json(
        { error: 'Query is required' },
        { status: 400 }
      )
    }

    const zai = await getZAI()

    const results = await zai.functions.invoke('web_search', {
      query,
      num: num || 8,
    })

    let searchResults: SearchFunctionResultItem[] = []

    if (Array.isArray(results)) {
      searchResults = results.map((item: Record<string, unknown>) => ({
        title: (item.title as string) || '',
        url: (item.url as string) || '',
        snippet: (item.snippet as string) || (item.content as string) || '',
        favicon: (item.favicon as string) || '',
        date: (item.date as string) || '',
      }))
    } else if (results && typeof results === 'object') {
      const data = (results as Record<string, unknown>).data
      if (Array.isArray(data)) {
        searchResults = data.map((item: Record<string, unknown>) => ({
          title: (item.title as string) || '',
          url: (item.url as string) || '',
          snippet: (item.snippet as string) || (item.content as string) || '',
          favicon: (item.favicon as string) || '',
          date: (item.date as string) || '',
        }))
      } else if (Array.isArray((results as Record<string, unknown>).results)) {
        searchResults = (
          (results as Record<string, unknown>).results as Record<string, unknown>[]
        ).map((item) => ({
          title: (item.title as string) || '',
          url: (item.url as string) || '',
          snippet:
            (item.snippet as string) || (item.content as string) || '',
          favicon: (item.favicon as string) || '',
          date: (item.date as string) || '',
        }))
      }
    }

    return NextResponse.json({ results: searchResults })
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : 'Failed to search the web'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
