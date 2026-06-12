'use client'

import { useState } from 'react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Code2, Loader2, Copy, Check, Terminal } from 'lucide-react'
import { toast } from 'sonner'
import ReactMarkdown from 'react-markdown'
import { motion, AnimatePresence } from 'framer-motion'

const languageOptions = [
  'TypeScript',
  'JavaScript',
  'Python',
  'Java',
  'C++',
  'Rust',
  'Go',
  'SQL',
  'HTML/CSS',
  'Other',
]

export default function CodePanel() {
  const { codeHistory, addCodeEntry, codeLoading, setCodeLoading } =
    useAppStore()
  const [prompt, setPrompt] = useState('')
  const [language, setLanguage] = useState('TypeScript')
  const [copiedId, setCopiedId] = useState<string | null>(null)

  async function handleGenerate() {
    const trimmed = prompt.trim()
    if (!trimmed || codeLoading) return

    setCodeLoading(true)
    try {
      const res = await fetch('/api/code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: trimmed, language }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Code generation failed')
      }

      const content = data.content || ''

      // Extract code blocks from the response
      const codeBlockRegex = /```[\w]*\n([\s\S]*?)```/g
      let extractedCode = ''
      let match
      while ((match = codeBlockRegex.exec(content)) !== null) {
        extractedCode += (extractedCode ? '\n\n' : '') + match[1].trim()
      }

      addCodeEntry({
        prompt: trimmed,
        code: extractedCode || content,
        explanation: content,
        language,
      })
      setPrompt('')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong'
      toast.error(message)
    } finally {
      setCodeLoading(false)
    }
  }

  function handleCopy(code: string, id: string) {
    navigator.clipboard.writeText(code).then(() => {
      setCopiedId(id)
      toast.success('Copied to clipboard')
      setTimeout(() => setCopiedId(null), 2000)
    })
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="border-b border-border px-6 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
            <Terminal className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Code Assistant
            </h2>
            <p className="text-xs text-muted-foreground">
              Generate code with explanations
            </p>
          </div>
        </div>
      </div>

      {/* Input Area */}
      <div className="border-b border-border px-6 py-4">
        <div className="mx-auto max-w-3xl space-y-3">
          <Textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe the code you need..."
            className="min-h-[80px] resize-none rounded-xl border-border bg-card text-sm focus-visible:ring-primary"
            disabled={codeLoading}
          />
          <div className="flex gap-3">
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger className="w-[160px] rounded-xl border-border text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {languageOptions.map((lang) => (
                  <SelectItem key={lang} value={lang}>
                    {lang}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              onClick={handleGenerate}
              disabled={!prompt.trim() || codeLoading}
              className="flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
            >
              {codeLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Code2 className="mr-2 h-4 w-4" />
                  Generate Code
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* History */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="mx-auto max-w-3xl">
          {codeHistory.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <Code2 className="mb-3 h-12 w-12 opacity-40" />
              <p className="text-sm font-medium">No code generated yet</p>
              <p className="mt-1 text-xs">
                Describe what you need above to get started
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {codeHistory.map((entry) => (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="overflow-hidden rounded-xl border border-border bg-card shadow-sm"
                  >
                    {/* Prompt Header */}
                    <div className="border-b border-border px-5 py-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                            {entry.language}
                          </span>
                          <span className="text-sm font-medium text-foreground">
                            {entry.prompt}
                          </span>
                        </div>
                        <span className="text-xs text-muted-foreground">
                          {new Date(entry.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Explanation */}
                    <div className="px-5 py-4">
                      <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-pre:my-2 prose-code:text-primary prose-code:before:content-[''] prose-code:after:content-[''] prose-pre:bg-zinc-900 prose-pre:text-zinc-100">
                        <ReactMarkdown>{entry.explanation}</ReactMarkdown>
                      </div>
                    </div>

                    {/* Code Block */}
                    {entry.code && (
                      <div className="border-t border-border">
                        <div className="flex items-center justify-between bg-zinc-900 px-4 py-2">
                          <span className="text-xs text-zinc-400">
                            {entry.language}
                          </span>
                          <button
                            onClick={() => handleCopy(entry.code, entry.id)}
                            className="flex items-center gap-1.5 rounded-md px-2 py-1 text-xs text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
                          >
                            {copiedId === entry.id ? (
                              <>
                                <Check className="h-3 w-3" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy
                              </>
                            )}
                          </button>
                        </div>
                        <pre className="max-h-80 overflow-x-auto bg-zinc-950 p-4">
                          <code className="text-sm leading-relaxed text-zinc-100">
                            {entry.code}
                          </code>
                        </pre>
                      </div>
                    )}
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
