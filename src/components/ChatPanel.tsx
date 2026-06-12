'use client'

import { useState, useRef, useEffect } from 'react'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Send, Bot, User, Trash2, Loader2, Sparkles, Save } from 'lucide-react'
import { toast } from 'sonner'
import ReactMarkdown from 'react-markdown'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'

function TypingIndicator() {
  return (
    <div className="flex items-start gap-3 px-4 py-3 message-animate">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10">
        <Bot className="h-4 w-4 text-primary" />
      </div>
      <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-sm bg-muted px-4 py-3">
        <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" />
        <span className="typing-dot h-1.5 w-1.5 rounded-full bg-muted-foreground" />
      </div>
    </div>
  )
}

function WelcomeScreen({ onSuggestionClick }: { onSuggestionClick: (text: string) => void }) {
  const suggestions = [
    { icon: '💬', text: 'Tell me about yourself', category: 'General' },
    { icon: '🎨', text: 'Generate an image of a sunset over mountains', category: 'Creative' },
    { icon: '🔍', text: 'Search for latest tech news', category: 'Research' },
    { icon: '💻', text: 'Write a React custom hook for debouncing', category: 'Code' },
  ]

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4, ease: 'easeOut' }}
        className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/15"
      >
        <Sparkles className="h-7 w-7" />
      </motion.div>
      <motion.h2
        initial={{ y: 8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="mb-1.5 text-xl font-bold text-foreground"
      >
        Welcome to web_trex_
      </motion.h2>
      <motion.p
        initial={{ y: 8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.15 }}
        className="mb-8 max-w-md text-center text-sm text-muted-foreground"
      >
        Your professional AI assistant. Chat, generate images, search the web, and write code.
      </motion.p>
      <motion.div
        initial={{ y: 8, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
      >
        {suggestions.map((s, idx) => (
          <button
            key={idx}
            onClick={() => onSuggestionClick(s.text)}
            className="flex items-start gap-3 rounded-xl border border-border bg-card px-4 py-3 text-left shadow-sm transition-all hover:border-primary/20 hover:shadow-md"
          >
            <span className="mt-0.5 text-base">{s.icon}</span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">{s.category}</p>
              <p className="mt-0.5 line-clamp-1 text-sm text-foreground">{s.text}</p>
            </div>
          </button>
        ))}
      </motion.div>
    </div>
  )
}

export default function ChatPanel() {
  const {
    chatMessages,
    addChatMessage,
    chatLoading,
    setChatLoading,
    clearChat,
    currentConversationId,
    setCurrentConversationId,
    setConversations,
  } = useAppStore()
  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const showWelcome = chatMessages.length <= 1 && chatMessages[0]?.id === 'welcome'

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [chatMessages, chatLoading])

  // Load conversations on mount
  useEffect(() => {
    async function loadConversations() {
      try {
        const res = await fetch('/api/conversations')
        if (res.ok) {
          const data = await res.json()
          setConversations(data.conversations || [])
        }
      } catch {
        // silently fail
      }
    }
    loadConversations()
  }, [setConversations])

  async function saveConversation() {
    const messagesToSave = chatMessages.filter((m) => m.id !== 'welcome')
    if (messagesToSave.length === 0) return

    try {
      const title = messagesToSave[0]?.content.slice(0, 50) + (messagesToSave[0]?.content.length > 50 ? '...' : '')

      const res = await fetch('/api/conversations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          mode: 'chat',
          messages: messagesToSave.map((m) => ({ role: m.role, content: m.content })),
        }),
      })

      if (res.ok) {
        const data = await res.json()
        setCurrentConversationId(data.conversation.id)
        // Refresh conversation list
        const listRes = await fetch('/api/conversations')
        if (listRes.ok) {
          const listData = await listRes.json()
          setConversations(listData.conversations || [])
        }
        toast.success('Conversation saved')
      }
    } catch {
      toast.error('Failed to save conversation')
    }
  }

  async function handleSend(overrideInput?: string) {
    const trimmed = (overrideInput || input).trim()
    if (!trimmed || chatLoading) return

    addChatMessage({ role: 'user', content: trimmed })
    setInput('')
    setChatLoading(true)

    try {
      const messages = chatMessages
        .filter((m) => m.id !== 'welcome')
        .concat({ role: 'user' as const, content: trimmed, id: 'temp', timestamp: Date.now() })
        .map((m) => ({ role: m.role, content: m.content }))

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages }),
      })

      const data = await res.json()

      if (!res.ok) {
        throw new Error(data.error || 'Chat request failed')
      }

      addChatMessage({ role: 'assistant', content: data.content })
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Something went wrong'
      toast.error(message)
    } finally {
      setChatLoading(false)
    }
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-6 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10">
            <Bot className="h-4 w-4 text-primary" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-foreground">Chat</h2>
            <p className="text-[11px] text-muted-foreground">
              Ask web_trex_ anything
            </p>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          {chatMessages.length > 2 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={saveConversation}
              className="text-muted-foreground hover:text-foreground h-8"
            >
              <Save className="mr-1.5 h-3.5 w-3.5" />
              <span className="text-xs">Save</span>
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearChat}
            className="text-muted-foreground hover:text-foreground h-8"
          >
            <Trash2 className="mr-1.5 h-3.5 w-3.5" />
            <span className="text-xs">Clear</span>
          </Button>
        </div>
      </div>

      {/* Messages or Welcome */}
      {showWelcome ? (
        <WelcomeScreen onSuggestionClick={(text) => handleSend(text)} />
      ) : (
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
            <AnimatePresence initial={false}>
              {chatMessages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className={cn(
                    'flex items-start gap-3',
                    msg.role === 'user' ? 'flex-row-reverse' : ''
                  )}
                >
                  <div
                    className={cn(
                      'flex h-7 w-7 shrink-0 items-center justify-center rounded-full',
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-primary/10 text-primary'
                    )}
                  >
                    {msg.role === 'user' ? (
                      <User className="h-3.5 w-3.5" />
                    ) : (
                      <Bot className="h-3.5 w-3.5" />
                    )}
                  </div>
                  <div
                    className={cn(
                      'max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed',
                      msg.role === 'user'
                        ? 'rounded-tr-sm bg-primary text-primary-foreground'
                        : 'rounded-tl-sm bg-muted text-foreground'
                    )}
                  >
                    {msg.role === 'assistant' ? (
                      <div className="prose prose-sm max-w-none dark:prose-invert prose-p:my-1 prose-ul:my-1 prose-ol:my-1 prose-li:my-0.5 prose-pre:my-2 prose-code:text-primary prose-code:before:content-[''] prose-code:after:content-[''] prose-pre:bg-zinc-900 prose-pre:text-zinc-100">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{msg.content}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>

            {chatLoading && <TypingIndicator />}
          </div>
        </div>
      )}

      {/* Input */}
      <div className="border-t border-border px-4 py-3">
        <div className="mx-auto flex max-w-3xl items-end gap-2.5">
          <Textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type your message..."
            className="min-h-[40px] max-h-[140px] resize-none rounded-xl border-border bg-card text-sm focus-visible:ring-primary"
            rows={1}
            disabled={chatLoading}
          />
          <Button
            onClick={() => handleSend()}
            disabled={!input.trim() || chatLoading}
            size="icon"
            className="h-[40px] w-[40px] shrink-0 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {chatLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
