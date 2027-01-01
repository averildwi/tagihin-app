import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import {
  chatWithAgent,
  getErrorMessage,
  type AgentChatHistoryItem,
  type AgentTraceEntry,
} from '../api'
import { agentToolLabel } from '../format'

interface AgentChatProps {
  active: boolean
}

interface ChatMessage {
  id: number
  role: 'user' | 'assistant'
  content: string
  trace?: AgentTraceEntry[]
}

const QUICK_PROMPTS = [
  'Tagihan mana yang belum dibayar?',
  'Berapa total yang sudah dibayar?',
  'Apakah ada invoice yang sudah jatuh tempo?',
]

const MAX_INPUT_LENGTH = 2000
const MAX_HISTORY_ITEMS = 10

function ChatIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M21 12a8.5 8.5 0 0 1-8.5 8.5H4l2.2-3.1A8.5 8.5 0 1 1 21 12Z" />
      <path d="M8.5 11.5h7" />
      <path d="M8.5 15h4.5" />
    </svg>
  )
}

/** Tampilkan teks jawaban AI dengan penebalan aman untuk **teks** tanpa HTML mentah. */
function renderChatText(content: string) {
  return content.split(/(\*\*[^*\n]+\*\*)/g).map((part, index) => {
    const bold = /^\*\*([^*\n]+)\*\*$/.exec(part)
    return bold ? <strong key={index}>{bold[1]}</strong> : part
  })
}

/** Ringkasan singkat tool yang berhasil membaca data, untuk ditampilkan di bawah jawaban AI. */
function summarizeTrace(trace: AgentTraceEntry[] | undefined): string {
  if (!trace) return ''
  const totals = new Map<string, number>()
  for (const entry of trace) {
    if (entry.outcome !== 'OK') continue
    const label = agentToolLabel[entry.tool] ?? entry.tool
    totals.set(label, (totals.get(label) ?? 0) + entry.recordCount)
  }
  return Array.from(totals.entries())
    .map(([label, count]) => `${label} (${count} data)`)
    .join(' · ')
}

export default function AgentChat({ active }: AgentChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const nextIdRef = useRef(0)
  const sendingRef = useRef(false)
  const listRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages, sending, error, active])

  useEffect(() => {
    const el = textareaRef.current
    if (!el || el.scrollHeight === 0) return
    el.style.height = 'auto'
    el.style.height = `${Math.min(el.scrollHeight, 120)}px`
  }, [input, active])

  function createId(): number {
    nextIdRef.current += 1
    return nextIdRef.current
  }

  async function sendMessage(rawText: string) {
    const text = rawText.trim()
    if (!text || sendingRef.current) return

    const history: AgentChatHistoryItem[] = messages
      .slice(-MAX_HISTORY_ITEMS)
      .map((message) => ({ role: message.role, content: message.content }))
    const userMessage: ChatMessage = { id: createId(), role: 'user', content: text }

    sendingRef.current = true
    setMessages((prev) => [...prev, userMessage])
    setInput('')
    setError('')
    setSending(true)

    try {
      const result = await chatWithAgent({
        message: text,
        ...(history.length > 0 ? { history } : {}),
      })
      setMessages((prev) => [
        ...prev,
        {
          id: createId(),
          role: 'assistant',
          content: result.reply,
          trace: result.trace,
        },
      ])
    } catch (err) {
      setError(getErrorMessage(err))
      setMessages((prev) => prev.filter((message) => message.id !== userMessage.id))
      setInput((current) => (current === '' ? text : current))
    } finally {
      sendingRef.current = false
      setSending(false)
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void sendMessage(input)
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      void sendMessage(input)
    }
  }

  function clearChat() {
    if (sendingRef.current) return
    setMessages([])
    setError('')
  }

  const questionCount = messages.filter((message) => message.role === 'user').length

  return (
    <div className="ai-chat">
      {messages.length > 0 && (
        <div className="ai-chat-toolbar">
          <span>{questionCount} pertanyaan</span>
          <button
            className="ai-chat-clear"
            type="button"
            disabled={sending}
            onClick={clearChat}
          >
            Bersihkan chat
          </button>
        </div>
      )}

      <div
        className="ai-chat-messages"
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-busy={sending}
      >
        {messages.length === 0 ? (
          <div className="ai-chat-welcome">
            <span className="ai-chat-welcome-icon">
              <ChatIcon />
            </span>
            <h3>Halo, ada yang bisa dibantu?</h3>
            <p>
              Tanyakan apa saja tentang invoice, pembayaran, atau milestone di workspace Anda.
              AI membaca data terbaru dulu sebelum menjawab.
            </p>
            <div className="ai-chat-prompts">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  className="ai-chat-prompt"
                  type="button"
                  onClick={() => void sendMessage(prompt)}
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((message) => {
            const sources =
              message.role === 'assistant' ? summarizeTrace(message.trace) : ''
            return (
              <div key={message.id} className={`ai-chat-row ai-chat-row-${message.role}`}>
                <div className={`ai-chat-bubble ai-chat-bubble-${message.role}`}>
                  <p className="ai-chat-text">{renderChatText(message.content)}</p>
                  {sources && <p className="ai-chat-sources">Data dibaca: {sources}</p>}
                </div>
              </div>
            )
          })
        )}

        {sending && (
          <div className="ai-chat-row ai-chat-row-assistant">
            <div
              className="ai-chat-bubble ai-chat-bubble-assistant ai-chat-typing"
              role="status"
            >
              <span className="ai-chat-dots" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span>AI sedang membaca data...</span>
            </div>
          </div>
        )}
      </div>

      <div className="ai-chat-composer">
        {error && (
          <p className="alert alert-error ai-chat-error" role="alert">
            {error}
          </p>
        )}
        <form className="ai-chat-form" onSubmit={handleSubmit}>
          <textarea
            ref={textareaRef}
            className="ai-chat-input"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Tulis pertanyaan tentang tagihan Anda..."
            rows={1}
            maxLength={MAX_INPUT_LENGTH}
            aria-label="Tulis pertanyaan untuk Asisten AI"
            enterKeyHint="send"
          />
          <button
            className="btn btn-primary ai-chat-send"
            type="submit"
            disabled={sending || input.trim().length === 0}
          >
            {sending ? 'Mengirim...' : 'Kirim'}
          </button>
        </form>
        <p className="ai-chat-note">
          AI hanya membaca data workspace. Riwayat chat tidak disimpan setelah halaman ditutup.
        </p>
      </div>
    </div>
  )
}
