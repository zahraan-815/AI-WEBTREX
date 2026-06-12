import { create } from 'zustand'

export type ActiveMode = 'chat' | 'image' | 'search' | 'code'

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: number
}

export interface GeneratedImage {
  id: string
  prompt: string
  imageUrl: string
  timestamp: number
}

export interface SearchResult {
  title: string
  url: string
  snippet: string
  favicon?: string
  date?: string
}

export interface CodeEntry {
  id: string
  prompt: string
  code: string
  explanation: string
  language: string
  timestamp: number
}

export interface Conversation {
  id: string
  title: string
  mode: string
  messages: ChatMessage[]
  createdAt: string
  updatedAt: string
}

interface AppState {
  activeMode: ActiveMode
  sidebarOpen: boolean

  chatMessages: ChatMessage[]
  chatLoading: boolean
  currentConversationId: string | null
  conversations: Conversation[]

  generatedImages: GeneratedImage[]
  imageLoading: boolean

  searchResults: SearchResult[]
  searchLoading: boolean

  codeHistory: CodeEntry[]
  codeLoading: boolean

  setActiveMode: (mode: ActiveMode) => void
  setSidebarOpen: (open: boolean) => void

  addChatMessage: (message: Omit<ChatMessage, 'id' | 'timestamp'>) => void
  setChatLoading: (loading: boolean) => void
  clearChat: () => void
  setChatMessages: (messages: ChatMessage[]) => void
  setCurrentConversationId: (id: string | null) => void
  setConversations: (conversations: Conversation[]) => void
  loadConversation: (conversation: Conversation) => void

  addGeneratedImage: (image: Omit<GeneratedImage, 'id' | 'timestamp'>) => void
  setImageLoading: (loading: boolean) => void

  setSearchResults: (results: SearchResult[]) => void
  setSearchLoading: (loading: boolean) => void

  addCodeEntry: (entry: Omit<CodeEntry, 'id' | 'timestamp'>) => void
  setCodeLoading: (loading: boolean) => void
}

let counter = 0
function uid() {
  return `${Date.now()}-${++counter}`
}

const WELCOME_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content: "Welcome. I'm **web_trex_** — your professional AI assistant. I can help you with conversations, image generation, web research, and code development. How can I assist you today?",
  timestamp: Date.now(),
}

export const useAppStore = create<AppState>((set) => ({
  activeMode: 'chat',
  sidebarOpen: false,

  chatMessages: [WELCOME_MESSAGE],
  chatLoading: false,
  currentConversationId: null,
  conversations: [],

  generatedImages: [],
  imageLoading: false,

  searchResults: [],
  searchLoading: false,

  codeHistory: [],
  codeLoading: false,

  setActiveMode: (mode) => set({ activeMode: mode }),
  setSidebarOpen: (open) => set({ sidebarOpen: open }),

  addChatMessage: (message) =>
    set((state) => ({
      chatMessages: [
        ...state.chatMessages,
        { ...message, id: uid(), timestamp: Date.now() },
      ],
    })),

  setChatLoading: (loading) => set({ chatLoading: loading }),
  clearChat: () =>
    set({
      chatMessages: [{ ...WELCOME_MESSAGE, id: uid(), timestamp: Date.now() }],
      currentConversationId: null,
    }),

  setChatMessages: (messages) => set({ chatMessages: messages }),
  setCurrentConversationId: (id) => set({ currentConversationId: id }),
  setConversations: (conversations) => set({ conversations }),

  loadConversation: (conversation) =>
    set({
      currentConversationId: conversation.id,
      chatMessages: conversation.messages.length > 0
        ? conversation.messages.map((m) => ({
            id: m.id,
            role: m.role as 'user' | 'assistant',
            content: m.content,
            timestamp: new Date(m.createdAt).getTime(),
          }))
        : [{ ...WELCOME_MESSAGE, id: uid(), timestamp: Date.now() }],
    }),

  addGeneratedImage: (image) =>
    set((state) => ({
      generatedImages: [
        { ...image, id: uid(), timestamp: Date.now() },
        ...state.generatedImages,
      ],
    })),
  setImageLoading: (loading) => set({ imageLoading: loading }),

  setSearchResults: (results) => set({ searchResults: results }),
  setSearchLoading: (loading) => set({ searchLoading: loading }),

  addCodeEntry: (entry) =>
    set((state) => ({
      codeHistory: [
        { ...entry, id: uid(), timestamp: Date.now() },
        ...state.codeHistory,
      ],
    })),
  setCodeLoading: (loading) => set({ codeLoading: loading }),
}))
