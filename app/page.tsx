'use client'

import { useRef, useEffect, useState, useCallback } from 'react'
import { useChat } from '@ai-sdk/react'
import { DefaultChatTransport } from 'ai'
import { ArrowUp, Loader2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import DiagnosisCard, {
  type DiagnosisData,
  type ProblemDomain,
  type UrgencyLevel,
} from '@/components/diagnosis-card'
import ThankYouScreen from '@/components/thank-you-screen'

// ── Types ──────────────────────────────────────────────────────────────────

type AppStage = 'entry' | 'chat' | 'diagnosis' | 'done'

interface DiagnosisResult {
  data: DiagnosisData
  postText: string
}

interface FinalOutcome {
  domainCorrect: boolean
  urgencyCorrect: boolean
  correctedDomain?: ProblemDomain
  correctedUrgency?: UrgencyLevel
}

// ── Helpers ─────────────────────────────────────────────────────────────────

function parseDiagnosis(text: string): DiagnosisResult | null {
  const match = text.match(/DIAGNOSIS:(\{[\s\S]*?\})\s*\n?/)
  if (!match) return null
  try {
    const data = JSON.parse(match[1]) as DiagnosisData
    const afterMatch = text.slice(match.index! + match[0].length).trim()
    return { data, postText: afterMatch }
  } catch {
    return null
  }
}

function stripDiagnosisJson(text: string): string {
  return text.replace(/DIAGNOSIS:\{[\s\S]*?\}\s*\n?/, '').trim()
}

function getMessageText(parts: { type: string; text?: string }[]): string {
  return parts
    .filter((p) => p.type === 'text')
    .map((p) => p.text ?? '')
    .join('')
}

// ── Main Component ──────────────────────────────────────────────────────────

export default function HomePage() {
  const [stage, setStage] = useState<AppStage>('entry')
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null)
  const [outcome, setOutcome] = useState<FinalOutcome | null>(null)
  const [input, setInput] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const chatTextareaRef = useRef<HTMLTextAreaElement>(null)

  const { messages, sendMessage, status, error, regenerate } = useChat({
    transport: new DefaultChatTransport({ api: '/api/chat' }),
    onFinish: ({ message }) => {
      const fullText = getMessageText(
        message.parts as { type: string; text?: string }[],
      )
      const result = parseDiagnosis(fullText)
      if (result) {
        setDiagnosis(result)
        setStage('diagnosis')
      }
    },
  })

  // Auto-scroll on new messages or stage changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, stage, diagnosis])

  // Auto-resize textareas
  const resizeTextarea = (el: HTMLTextAreaElement | null) => {
    if (!el) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`
  }

  useEffect(() => resizeTextarea(textareaRef.current), [input])
  useEffect(() => resizeTextarea(chatTextareaRef.current), [input])

  const handleSend = useCallback(() => {
    const trimmed = input.trim()
    if (!trimmed || status !== 'ready') return
    if (stage === 'entry') setStage('chat')
    sendMessage({ text: trimmed })
    setInput('')
  }, [input, status, stage, sendMessage])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      e.key === 'Enter' &&
      !e.shiftKey &&
      !e.nativeEvent.isComposing &&
      !(e.nativeEvent as KeyboardEvent & { keyCode: number }).keyCode === false
    ) {
      e.preventDefault()
      handleSend()
    }
  }

  // Simpler keydown for the entry screen (no stacked checks needed)
  const handleEntryKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleDiagnosisConfirmed = (
    domainCorrect: boolean,
    urgencyCorrect: boolean,
    correctedDomain?: ProblemDomain,
    correctedUrgency?: UrgencyLevel,
  ) => {
    setOutcome({ domainCorrect, urgencyCorrect, correctedDomain, correctedUrgency })
    setStage('done')
  }

  const isThinking = status === 'submitted' || status === 'streaming'

  // ── ENTRY SCREEN ──────────────────────────────────────────────────────────

  if (stage === 'entry') {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg space-y-8">
          <header className="space-y-3 text-center">
            <p className="text-xs text-muted-foreground uppercase tracking-widest font-medium">
              Research prototype
            </p>
            <h1 className="text-[26px] font-semibold text-foreground leading-snug text-balance">
              Tell me what&apos;s going on in your business right now — what feels like the biggest challenge?
            </h1>
            <p className="text-[15px] text-muted-foreground leading-relaxed text-pretty">
              You don&apos;t have to have it figured out. Just describe it in your own words.
            </p>
          </header>

          <div className="bg-surface rounded-2xl border border-border shadow-sm overflow-hidden">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleEntryKeyDown}
              placeholder="Something feels off with our cash lately… or we keep losing good people… or our systems just can't keep up…"
              className="w-full resize-none bg-transparent px-5 pt-5 pb-3 text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none min-h-[130px] leading-relaxed"
              rows={4}
              autoFocus
            />
            <div className="flex items-center justify-between px-4 pb-4 pt-1">
              <span className="text-xs text-muted-foreground">
                Shift + Enter for a new line
              </span>
              <SendButton
                onClick={handleSend}
                disabled={!input.trim()}
              />
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 leading-relaxed space-y-2">
              <p className="font-medium">The AI isn&apos;t connected yet.</p>
              <p>Add your <code className="font-mono bg-red-100 px-1 rounded">AI_GATEWAY_API_KEY</code> in the project&apos;s <strong>Vars</strong> settings (top-right gear icon), then reload the page.</p>
            </div>
          )}

          <p className="text-xs text-muted-foreground text-center">
            Anonymous — nothing you type is stored or shared.
          </p>
        </div>
      </main>
    )
  }

  // ── DONE SCREEN ─────���─────────────────────────────────────────────────────

  if (stage === 'done' && outcome && diagnosis) {
    return (
      <main className="min-h-screen flex flex-col px-4 pt-10 pb-16">
        <div className="w-full max-w-xl mx-auto space-y-5">
          <PageHeader />
          <ThankYouScreen
            diagnosis={diagnosis.data}
            domainCorrect={outcome.domainCorrect}
            urgencyCorrect={outcome.urgencyCorrect}
            correctedDomain={outcome.correctedDomain}
            correctedUrgency={outcome.correctedUrgency}
          />
        </div>
      </main>
    )
  }

  // ── CHAT + DIAGNOSIS SCREENS ──────────────────────────────────────────────

  return (
    <main className="min-h-screen flex flex-col">
      {/* Scrollable message area — leaves room for the anchored input box */}
      <div
        className={cn(
          'flex-1 overflow-y-auto px-4 pt-8',
          stage === 'chat' ? 'pb-[38vh]' : 'pb-6',
        )}
      >
        <div className="w-full max-w-xl mx-auto space-y-5">
          <PageHeader />

          {messages.map((message) => {
            const rawText = getMessageText(
              message.parts as { type: string; text?: string }[],
            )
            const isUser = message.role === 'user'
            const displayText = isUser ? rawText : stripDiagnosisJson(rawText)

            // Don't render empty assistant messages (pure JSON lines)
            if (!displayText.trim()) return null

            return (
              <MessageBubble
                key={message.id}
                isUser={isUser}
                text={displayText}
              />
            )
          })}

          {/* Error display */}
          {error && (
            <div className="flex justify-start items-end gap-2.5">
              <AIAvatar />
              <div className="bg-red-50 border border-red-200 rounded-2xl rounded-bl-sm px-4 py-3 text-sm text-red-700 leading-relaxed space-y-1 max-w-[82%]">
                <p className="font-medium">The AI isn&apos;t connected yet.</p>
                <p>Add your <code className="font-mono bg-red-100 px-1 rounded text-xs">AI_GATEWAY_API_KEY</code> in the project&apos;s <strong>Vars</strong> settings (top-right gear icon), then reload the page.</p>
              </div>
            </div>
          )}

          {/* Typing indicator */}
          {isThinking && (
            <div className="flex justify-start items-end gap-2.5">
              <AIAvatar />
              <div className="bg-surface border border-border rounded-2xl rounded-bl-sm px-4 py-3">
                <ThinkingDots />
              </div>
            </div>
          )}

          {/* Diagnosis card — inline after chat */}
          {stage === 'diagnosis' && diagnosis && (
            <div className="space-y-4 pt-1">
              {diagnosis.postText && (
                <MessageBubble isUser={false} text={diagnosis.postText} />
              )}
              <DiagnosisCard
                diagnosis={diagnosis.data}
                onConfirmed={handleDiagnosisConfirmed}
              />
            </div>
          )}

          <div ref={bottomRef} aria-hidden="true" />
        </div>
      </div>

      {/* Anchored input — fixed in the center of the bottom third of the screen */}
      {stage === 'chat' && (
        <div className="fixed inset-x-0 bottom-0 h-1/3 flex items-center justify-center px-4 pointer-events-none">
          <div className="w-full max-w-lg pointer-events-auto">
            <div className="bg-surface rounded-2xl border border-border shadow-lg overflow-hidden">
              <textarea
                ref={chatTextareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                    e.preventDefault()
                    handleSend()
                  }
                }}
                placeholder="Reply…"
                disabled={isThinking}
                className="w-full resize-none bg-transparent px-5 pt-5 pb-3 text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none min-h-[130px] leading-relaxed disabled:opacity-50"
                rows={4}
                autoFocus
              />
              <div className="flex items-center justify-between px-4 pb-4 pt-1">
                <span className="text-xs text-muted-foreground">
                  Shift + Enter for a new line
                </span>
                <SendButton
                  onClick={handleSend}
                  disabled={!input.trim() || isThinking}
                  loading={isThinking}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}

// ── Shared sub-components ────────────────────────────────────────────────────

function PageHeader() {
  return (
    <div className="pb-2">
      <p className="text-xs text-muted-foreground uppercase tracking-widest font-medium mb-0.5">
        Research prototype
      </p>
      <h1 className="text-lg font-semibold text-foreground">Business Diagnosis</h1>
    </div>
  )
}

function AIAvatar() {
  return (
    <div className="w-7 h-7 rounded-full bg-accent shrink-0 flex items-center justify-center mb-0.5">
      <span className="text-accent-foreground text-[10px] font-bold select-none tracking-tight">
        AI
      </span>
    </div>
  )
}

function MessageBubble({ isUser, text }: { isUser: boolean; text: string }) {
  return (
    <div className={cn('flex items-end gap-2.5', isUser ? 'justify-end' : 'justify-start')}>
      {!isUser && <AIAvatar />}
      <div
        className={cn(
          'max-w-[82%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed',
          isUser
            ? 'bg-accent text-accent-foreground rounded-br-sm'
            : 'bg-surface border border-border text-foreground rounded-bl-sm',
        )}
      >
        {text}
      </div>
    </div>
  )
}

function SendButton({
  onClick,
  disabled,
  loading,
}: {
  onClick: () => void
  disabled?: boolean
  loading?: boolean
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label="Send message"
      className={cn(
        'w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all mb-1',
        disabled
          ? 'bg-muted text-muted-foreground cursor-not-allowed'
          : 'bg-accent text-accent-foreground hover:opacity-90 active:scale-95',
      )}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <ArrowUp className="w-4 h-4" />
      )}
    </button>
  )
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1 h-5" aria-label="Thinking">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="w-1.5 h-1.5 rounded-full bg-muted-foreground opacity-60 animate-bounce"
          style={{ animationDelay: `${i * 0.15}s`, animationDuration: '0.9s' }}
        />
      ))}
    </div>
  )
}
