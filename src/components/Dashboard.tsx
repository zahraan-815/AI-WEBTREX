'use client'

import { useAppStore } from '@/lib/store'
import Sidebar from '@/components/Sidebar'
import ChatPanel from '@/components/ChatPanel'
import ImagePanel from '@/components/ImagePanel'
import SearchPanel from '@/components/SearchPanel'
import CodePanel from '@/components/CodePanel'
import { Button } from '@/components/ui/button'
import { Menu } from 'lucide-react'

function PanelContent() {
  const { activeMode } = useAppStore()

  switch (activeMode) {
    case 'chat':
      return <ChatPanel />
    case 'image':
      return <ImagePanel />
    case 'search':
      return <SearchPanel />
    case 'code':
      return <CodePanel />
    default:
      return <ChatPanel />
  }
}

export default function Dashboard() {
  const { setSidebarOpen } = useAppStore()

  return (
    <div className="flex h-screen w-full bg-background">
      <Sidebar />

      <main className="flex flex-1 flex-col overflow-hidden">
        {/* Mobile header */}
        <div className="flex h-14 items-center border-b border-border px-4 lg:hidden">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(true)}
            className="text-muted-foreground"
          >
            <Menu className="h-5 w-5" />
          </Button>
          <span className="ml-3 text-sm font-semibold text-foreground">
            web_trex_
          </span>
        </div>

        {/* Panel Content */}
        <div className="flex-1 overflow-hidden">
          <PanelContent />
        </div>
      </main>
    </div>
  )
}
