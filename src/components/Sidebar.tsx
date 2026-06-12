'use client'

import { useAppStore, type ActiveMode } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { ScrollArea } from '@/components/ui/scroll-area'
import {
  MessageSquare,
  Image,
  Search,
  Code2,
  X,
  Zap,
  Sun,
  Moon,
  Plus,
  MessageCircle,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { cn } from '@/lib/utils'

const navItems: { mode: ActiveMode; label: string; icon: React.ElementType; desc: string }[] = [
  { mode: 'chat', label: 'Chat', icon: MessageSquare, desc: 'AI conversation' },
  { mode: 'image', label: 'Image Gen', icon: Image, desc: 'Generate images' },
  { mode: 'search', label: 'Web Search', icon: Search, desc: 'Search the web' },
  { mode: 'code', label: 'Code', icon: Code2, desc: 'Code assistant' },
]

function ThemeToggle() {
  const { setTheme } = useTheme()

  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-muted-foreground hover:text-foreground"
      onClick={() => {
        const isDark = document.documentElement.classList.contains('dark')
        setTheme(isDark ? 'light' : 'dark')
      }}
    >
      <Sun className="h-4 w-4 block dark:hidden" />
      <Moon className="h-4 w-4 hidden dark:block" />
    </Button>
  )
}

export default function Sidebar() {
  const {
    activeMode,
    setActiveMode,
    sidebarOpen,
    setSidebarOpen,
    conversations,
    currentConversationId,
    loadConversation,
    clearChat,
  } = useAppStore()

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col border-r border-border bg-sidebar transition-transform duration-300 ease-in-out lg:static lg:translate-x-0',
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        {/* Logo / Brand */}
        <div className="flex h-14 items-center justify-between px-5">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <Zap className="h-4 w-4" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight text-sidebar-foreground">
                web_trex_
              </span>
              <p className="text-[10px] font-medium uppercase tracking-widest text-muted-foreground">
                Professional AI
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden text-muted-foreground"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <Separator />

        {/* Navigation */}
        <nav className="space-y-0.5 px-3 py-2">
          {navItems.map(({ mode, label, icon: Icon }) => (
            <button
              key={mode}
              onClick={() => {
                setActiveMode(mode)
                setSidebarOpen(false)
              }}
              className={cn(
                'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-150',
                activeMode === mode
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted-foreground hover:bg-accent hover:text-foreground'
              )}
            >
              <Icon
                className={cn(
                  'h-4 w-4',
                  activeMode === mode ? 'text-primary' : ''
                )}
              />
              {label}
            </button>
          ))}
        </nav>

        <Separator />

        {/* Conversations */}
        <div className="flex items-center justify-between px-4 pt-2 pb-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
            History
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6 text-muted-foreground hover:text-foreground"
            onClick={clearChat}
            title="New chat"
          >
            <Plus className="h-3.5 w-3.5" />
          </Button>
        </div>

        <ScrollArea className="flex-1 px-3">
          <div className="space-y-0.5 pb-3">
            {conversations.length === 0 ? (
              <div className="px-2 py-4 text-center">
                <MessageCircle className="mx-auto mb-1.5 h-6 w-6 text-muted-foreground/30" />
                <p className="text-[11px] text-muted-foreground/60">No conversations yet</p>
              </div>
            ) : (
              conversations.slice(0, 20).map((conv) => (
                <button
                  key={conv.id}
                  onClick={() => {
                    loadConversation(conv)
                    setActiveMode('chat')
                    setSidebarOpen(false)
                  }}
                  className={cn(
                    'flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-all duration-150',
                    currentConversationId === conv.id
                      ? 'bg-primary/10 text-primary font-medium'
                      : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  )}
                >
                  <MessageSquare className="h-3 w-3 shrink-0" />
                  <span className="truncate">{conv.title}</span>
                </button>
              ))
            )}
          </div>
        </ScrollArea>

        <Separator />

        {/* Footer */}
        <div className="flex items-center justify-between px-4 py-2.5">
          <p className="text-[10px] text-muted-foreground/60">Powered by Z.ai</p>
          <ThemeToggle />
        </div>
      </aside>
    </>
  )
}
