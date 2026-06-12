'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Image as ImageIcon, Loader2, Download, Sparkles, Wand2 } from 'lucide-react'
import { toast } from 'sonner'
import { motion, AnimatePresence } from 'framer-motion'

const sizeOptions = [
  { label: '1024 × 1024', value: '1024x1024' },
  { label: '1344 × 768', value: '1344x768' },
  { label: '768 × 1344', value: '768x1344' },
  { label: '1152 × 864', value: '1152x864' },
  { label: '864 × 1152', value: '864x1152' },
  { label: '1440 × 720', value: '1440x720' },
  { label: '720 × 1440', value: '720x1440' },
]

const presetPrompts = [
  'A serene mountain landscape at golden hour',
  'Abstract geometric art with soft gradients',
  'Modern minimalist architecture',
  'Cosmic nebula with vibrant colors',
]

export default function ImagePanel() {
  const { generatedImages, addGeneratedImage, imageLoading, setImageLoading } =
    useAppStore()
  const [prompt, setPrompt] = useState('')
  const [size, setSize] = useState('1024x1024')

  async function handleGenerate() {
    const trimmed = prompt.trim()
    if (!trimmed || imageLoading) return

    setImageLoading(true)
    try {
      const res = await fetch('/api/image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed, size }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Image generation failed')
      }

      const imageUrl = `data:image/png;base64,${data.image}`
      addGeneratedImage({ prompt: trimmed, imageUrl })
      setPrompt('')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong'
      toast.error(message)
    } finally {
      setImageLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleGenerate()
    }
  }

  function handleDownload(imageUrl: string, idx: number) {
    const link = document.createElement('a')
    link.href = imageUrl
    link.download = `web_trex_image_${idx + 1}.png`
    link.click()
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-border px-6 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
            <Sparkles className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">Image Generation</h2>
            <p className="text-xs text-muted-foreground">
              Generate images from text descriptions
            </p>
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="border-b border-border px-6 py-4">
        <div className="mx-auto max-w-3xl space-y-3">
          <div className="flex gap-3">
            <Input
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Describe the image you want to generate..."
              className="rounded-xl border-border bg-card text-sm focus-visible:ring-primary"
              disabled={imageLoading}
            />
            <Select value={size} onValueChange={setSize}>
              <SelectTrigger className="w-[160px] shrink-0 rounded-xl border-border text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {sizeOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button
            onClick={handleGenerate}
            disabled={!prompt.trim() || imageLoading}
            className="w-full rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {imageLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Wand2 className="mr-2 h-4 w-4" />
                Generate Image
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Gallery */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto max-w-3xl">
          {imageLoading && (
            <div className="mb-6">
              <Skeleton className="aspect-square w-full max-w-sm rounded-xl" />
              <p className="mt-2 text-sm text-muted-foreground">Generating your image...</p>
            </div>
          )}

          {generatedImages.length === 0 && !imageLoading ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <ImageIcon className="mb-3 h-12 w-12 opacity-40" />
              <p className="text-sm font-medium">No images generated yet</p>
              <p className="mt-1 text-xs">Enter a prompt above to get started</p>
              <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {presetPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => { setPrompt(p) }}
                    className="rounded-lg border border-border bg-card px-3 py-2 text-left text-xs text-foreground transition-colors hover:bg-accent"
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <AnimatePresence>
                {generatedImages.map((img, idx) => (
                  <motion.div
                    key={img.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.3 }}
                    className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-shadow hover:shadow-md"
                  >
                    <div className="relative aspect-square overflow-hidden bg-muted">
                      <img
                        src={img.imageUrl}
                        alt={img.prompt}
                        className="h-full w-full object-cover"
                      />
                      <button
                        onClick={() => handleDownload(img.imageUrl, idx)}
                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-lg bg-background/80 text-foreground opacity-0 shadow-sm transition-opacity hover:bg-background group-hover:opacity-100"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="p-3">
                      <p className="line-clamp-2 text-sm text-foreground">
                        {img.prompt}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {new Date(img.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
