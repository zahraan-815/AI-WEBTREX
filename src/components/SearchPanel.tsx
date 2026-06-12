'use client'

import { useState } from 'react'
import { useAppStore, type SearchResult } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Search, Loader2, ExternalLink, Globe, TrendingUp } from 'lucide-react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

const trendingSearches = [
  'Latest AI breakthroughs',
  'Next.js 16 features',
  'Web development trends 2026',
  'TypeScript best practices',
]

export default function SearchPanel() {
  const { searchResults, setSearchResults, searchLoading, setSearchLoading } =
    useAppStore()
  const [query, setQuery] = useState('')

  async function handleSearch() {
    const trimmed = query.trim()
    if (!trimmed || searchLoading) return

    setSearchLoading(true)
    try {
      const res = await fetch('/api/search', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, num: 8 }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Search failed')
      }

      setSearchResults(data.results || [])
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong'
      toast.error(message)
    } finally {
      setSearchLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSearch()
    }
  }

  function getDomain(url: string) {
    try {
      return new URL(url).hostname
    } catch {
      return url
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-border px-6 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
            <Search className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Web Search</h2>
            <p className="text-xs text-muted-foreground">
              Search the web for real-time information
            </p>
          </div>
        </div>
      </div>

      {/* Search Input */}
      <div className="border-b border-border px-6 py-4">
        <div className="mx-auto flex max-w-3xl gap-3">
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search the web..."
            className="rounded-xl border-border bg-card text-sm focus-visible:ring-primary"
            disabled={searchLoading}
          />
          <Button
            onClick={handleSearch}
            disabled={!query.trim() || searchLoading}
            className="h-9 shrink-0 rounded-xl bg-primary px-4 text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {searchLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>

      {/* Results */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto max-w-3xl">
          {searchLoading && (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse rounded-xl border border-border bg-card p-5"
                >
                  <div className="mb-2 h-5 w-3/4 rounded bg-muted" />
                  <div className="mb-3 h-4 w-full rounded bg-muted/60" />
                  <div className="h-4 w-1/3 rounded bg-muted/60" />
                </div>
              ))}
            </div>
          )}

          {!searchLoading && searchResults.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Globe className="mb-3 h-12 w-12 opacity-40" />
              <p className="text-sm font-medium">No search results yet</p>
              <p className="mt-1 text-xs">Enter a query above to search the web</p>
              <div className="mt-6 space-y-2">
                <p className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <TrendingUp className="h-3 w-3" /> Try searching
                </p>
                {trendingSearches.map((s, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setQuery(s); handleSearch() }}
                    className="block w-full rounded-lg border border-border bg-card px-3 py-2 text-left text-xs text-foreground transition-colors hover:bg-accent"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <AnimatePresence>
                {searchResults.map((result: SearchResult, idx: number) => (
                  <motion.a
                    key={idx}
                    href={result.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="group block rounded-xl border border-border bg-card p-5 shadow-sm transition-all hover:border-primary/20 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex items-center gap-2">
                          {result.favicon && (
                            <img
                              src={result.favicon}
                              alt=""
                              className="h-4 w-4 shrink-0"
                              onError={(e) => {
                                ;(e.target as HTMLImageElement).style.display =
                                  'none'
                              }}
                            />
                          )}
                          <span className="truncate text-xs text-muted-foreground">
                            {getDomain(result.url)}
                          </span>
                          {result.date && (
                            <span className="text-xs text-muted-foreground">
                              {result.date}
                            </span>
                          )}
                        </div>
                        <h3 className="mb-1.5 text-sm font-medium text-primary group-hover:text-primary/80">
                          {result.title || 'Untitled'}
                        </h3>
                        <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                          {result.snippet || 'No description available'}
                        </p>
                      </div>
                      <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-muted-foreground/50 transition-colors group-hover:text-primary" />
                    </div>
                  </motion.a>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
