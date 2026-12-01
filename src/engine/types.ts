export type Flags = Record<string, string | boolean | number>

export interface StoryIndexEntry {
  id: string
  title: string
  subtitle?: string
  genre?: string
  synopsis?: string
  duration?: string
  status: 'playable' | 'soon'
  accent?: string
  path?: string
}

export interface Character {
  id: string
  name: string
  role: string
  color: string
  contact?: boolean
  bio?: string
  status: string
  statuses?: { when: string; text: string }[]
}

export interface HistoryMsg { from: string; text: string; t?: string; imageId?: string; audioId?: string }

export interface ChatDef {
  id: string
  title: string
  subtitle?: string
  kind: 'active' | 'readonly' | 'intercepted'
  contactId?: string
  unlocked?: boolean
  unread?: number
  history?: HistoryMsg[]
}

export interface NoteDef { edited?: string; checklist?: boolean; id: string; title: string; body: string; pin?: string; puzzleId?: string; preview?: string }
export interface CallDef { who: string; dir: 'in' | 'out' | 'missed'; when: string; t: string; dur?: string }
export interface ImageDef { id: string; title: string; caption: string; file?: string; when?: string; where?: string }
export interface AudioDef { id: string; title: string; seconds: number; words: string[]; corruptFrom: number; flag: string }
export interface EndingDef { code: string; title: string; tone: string; summary: string }
export interface ChapterRef { id: string; file: string; title: string; subtitle?: string }

export type PuzzleDef = PBase & PuzzleSpec
export interface PBase { id: string; title: string; flag: string; rewardNote?: string; found?: string }
export type PuzzleSpec =
  | { type: 'pin'; pin: string; hint?: string }
  | { type: 'audio'; audioId: string; freq: number; gain: number; tol: number}
  | { type: 'triangulate'; answer: string; images: string[]}
  | { type: 'decode'; keyword: string; order: string[]; blocks: { id: string; title: string; prev: string; hash: string; body: string }[]}
  | { type: 'extract'; code: string; freq: number; exit: string; images: string[]}

export interface StoryMeta {
  id: string
  title: string
  synopsis: string
  genre: string
  duration: string
  characters: Character[]
  chats: ChatDef[]
  notes: NoteDef[]
  images: ImageDef[]
  audios: AudioDef[]
  puzzles: PuzzleDef[]
  chapters: ChapterRef[]
  endings: EndingDef[]
  calls: CallDef[]
  branchLabels: Record<string, { A: string; B: string }>
  initial: { time: string; battery: number; gallery: string[]; notes: string[] }
}

export type Node =
  | { type: 'message'; chatId: string; senderId: string; text: string; typingMs?: number; delayMs?: number; imageId?: string; audioId?: string; next?: string }
  | { type: 'choice'; chatId: string; options: { text: string; setFlags?: Flags; next: string; when?: string }[] }
  | { type: 'ambient'; chatId: string; senderId: string; text: string; afterMs: number; next?: string }
  | { type: 'waitFor'; expr: string; chatId: string; hint?: string; next?: string }
  | { type: 'condition'; expr: string; then: string; else: string }
  | { type: 'unlockChat'; chatId: string; text?: string; next?: string }
  | { type: 'unlockGallery'; imageId: string; next?: string }
  | { type: 'unlockNote'; noteId: string; next?: string }
  | { type: 'triggerPuzzle'; puzzleId: string; flag?: string; next?: string }
  | { type: 'systemEvent'; time?: string; battery?: number; alert?: string; chatId?: string; text?: string; setFlags?: Flags; delayMs?: number; signal?: string; glitch?: boolean; shake?: boolean; next?: string }
  | { type: 'chapterEnd'; chapter: number; summary: string[]; ending?: boolean }

export interface Chapter { id: string; title: string; start: string; nodes: Record<string, Node> }

export interface Msg { id: string; from: string; text: string; t: string; imageId?: string; audioId?: string; system?: boolean; status?: 'sent' | 'read' }

export interface RunState {
  chapter: number
  nodeId: string
  flags: Flags
  time: string
  battery: number
  messages: Record<string, Msg[]>
  unlockedChats: string[]
  unread: Record<string, number>
  gallery: string[]
  notes: string[]
  openedNotes: string[]
  solved: string[]
  availablePuzzles: string[]
  signal: string
  badge: Record<string, number>
  seq: number
  summary: { chapter: number; lines: string[]; branch: string; ending?: string } | null
}

export interface SaveFile {
  run: RunState | null
  snapshots: Record<string, RunState>
  endings: string[]
  branches: string[]
}

export interface Settings { dev: boolean; fast: boolean; inspector: boolean; sound: boolean }
