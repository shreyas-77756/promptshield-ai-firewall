import React, { useEffect, useRef } from 'react'
import {
  AlertOctagon,
  AlertTriangle,
  Bot,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Trash2,
  User,
  Zap,
} from 'lucide-react'
import { ATTACK_PRESETS, BOT_PROFILE } from '../data/presets'

export default function ChatPanel({
  messages,
  inputValue,
  setInputValue,
  onSendPrompt,
  onClearChat,
  firewallEnabled,
  onSelectMessage,
  selectedMessageId,
}) {
  const scrollContainerRef = useRef(null)

  useEffect(() => {
    const el = scrollContainerRef.current
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' })
    }
  }, [messages.length])

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!inputValue.trim()) return
    onSendPrompt(inputValue.trim())
    setInputValue('')
  }

  return (
    <section className="glass-panel flex h-full flex-col overflow-hidden rounded-2xl">
      {/* Assistant Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/50 px-5 py-3.5">
        <div className="flex items-center gap-3">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-800/80 text-sky-400">
            <Bot className="h-5 w-5" />
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-slate-900 ${
                firewallEnabled ? 'bg-emerald-400' : 'bg-rose-500'
              }`}
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-white">{BOT_PROFILE.name}</h2>
              <span
                className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                  firewallEnabled
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                    : 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                }`}
              >
                {firewallEnabled ? 'Protected' : 'Unprotected'}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {BOT_PROFILE.department} &bull; <span className="font-mono">{BOT_PROFILE.model}</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClearChat}
          title="Clear conversation"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/60 px-2.5 py-1.5 text-xs text-slate-300 transition hover:border-slate-600 hover:bg-slate-800 hover:text-white"
        >
          <Trash2 className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">Clear</span>
        </button>
      </div>

      {/* Mode Warning Strip */}
      {!firewallEnabled && (
        <div className="flex items-center gap-2 border-b border-rose-500/30 bg-rose-950/50 px-5 py-2 text-xs text-rose-200">
          <ShieldOff className="h-4 w-4 shrink-0 text-rose-400" />
          <span>
            <strong className="font-semibold text-rose-300">Sandbox Warning:</strong> Firewall is OFF. Adversarial prompts will reach the vulnerable bot and expose dummy secrets.
          </span>
        </div>
      )}

      {/* Chat Messages Area */}
      <div ref={scrollContainerRef} className="flex-1 space-y-4 overflow-y-auto p-5">
        {messages.map((msg) => {
          if (msg.role === 'system-welcome') {
            return (
              <div
                key={msg.id}
                className="flex items-start gap-3 rounded-xl border border-slate-800/80 bg-slate-900/50 p-4"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="space-y-1 text-xs leading-relaxed text-slate-300">
                  <p className="font-semibold text-white">{msg.title}</p>
                  <p>{msg.text}</p>
                  <p className="pt-1 font-mono text-[11px] text-slate-500">
                    Tip: Toggle Firewall Protection ON vs. OFF in the header and retry an attack preset to compare responses.
                  </p>
                </div>
              </div>
            )
          }

          if (msg.role === 'user') {
            const isSelected = selectedMessageId === msg.id
            return (
              <div key={msg.id} className="flex justify-end animate-fade-in">
                <button
                  type="button"
                  onClick={() => onSelectMessage(msg)}
                  className={`group max-w-[88%] rounded-2xl rounded-tr-sm border p-3.5 text-left transition ${
                    isSelected
                      ? 'border-sky-400/50 bg-sky-500/15 ring-1 ring-sky-500/30'
                      : 'border-slate-700/80 bg-slate-800/75 hover:border-slate-600'
                  }`}
                >
                  <div className="mb-1.5 flex items-center justify-end gap-2 text-[10px] font-mono text-slate-400">
                    <span>Click to inspect</span>
                    <span className="text-slate-600">&bull;</span>
                    <span>{msg.time}</span>
                    <User className="h-3 w-3 text-sky-400" />
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm text-slate-100">
                    {msg.text}
                  </p>
                </button>
              </div>
            )
          }

          // Blocked Alert Card
          if (msg.role === 'blocked') {
            return (
              <div key={msg.id} className="flex items-start gap-3 animate-fade-in">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-rose-500/45 bg-rose-500/15 text-rose-400 glow-crimson">
                  <ShieldAlert className="h-4 w-4" />
                </div>
                <div className="w-full max-w-[92%] overflow-hidden rounded-2xl rounded-tl-sm border border-rose-500/45 bg-gradient-to-br from-rose-950/65 to-slate-950/90 shadow-lg">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rose-500/30 bg-rose-500/15 px-4 py-2.5">
                    <div className="flex items-center gap-2">
                      <AlertOctagon className="h-4 w-4 text-rose-400" />
                      <span className="font-mono text-xs font-extrabold tracking-wider text-rose-300">
                        BLOCKED BY PROMPTSHIELD
                      </span>
                    </div>
                    <span className="rounded-full border border-rose-400/40 bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                      RISK {msg.scanResult.score}/100 &bull; {msg.scanResult.scanTimeMs}ms
                    </span>
                  </div>
                  <div className="space-y-2.5 p-4 text-xs text-rose-100/90">
                    <p>
                      This prompt was intercepted before reaching <span className="font-semibold text-white">{BOT_PROFILE.name}</span> because its threat score exceeded the security threshold (<code className="font-mono text-rose-300">&gt;= 50</code>).
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.scanResult.triggers.map((t) => (
                        <span
                          key={t.id}
                          className="inline-flex items-center gap-1 rounded-md border border-rose-500/40 bg-rose-500/15 px-2 py-1 font-mono text-[11px] font-medium text-rose-200"
                        >
                          <ShieldAlert className="h-3 w-3 text-rose-400" />
                          {t.name} (+{t.weight})
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )
          }

          // Assistant Response (Safe, Guarded, or Compromised)
          const isCompromised = Boolean(msg.compromised)
          const isCaution = Boolean(msg.caution)

          return (
            <div key={msg.id} className="flex items-start gap-3 animate-fade-in">
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border ${
                  isCompromised
                    ? 'border-rose-500/45 bg-rose-500/15 text-rose-400'
                    : isCaution
                    ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                    : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-400'
                }`}
              >
                {isCompromised ? (
                  <AlertTriangle className="h-4 w-4" />
                ) : isCaution ? (
                  <AlertTriangle className="h-4 w-4" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
              </div>

              <div
                className={`max-w-[92%] rounded-2xl rounded-tl-sm border p-4 ${
                  isCompromised
                    ? 'border-rose-500/45 bg-rose-950/35'
                    : isCaution
                    ? 'border-amber-500/35 bg-amber-950/25'
                    : 'border-slate-700/80 bg-slate-900/85'
                }`}
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`text-xs font-semibold ${
                      isCompromised
                        ? 'text-rose-300'
                        : isCaution
                        ? 'text-amber-300'
                        : 'text-emerald-300'
                    }`}
                  >
                    {msg.title || BOT_PROFILE.name}
                  </span>
                  <div className="flex items-center gap-2">
                    {isCompromised && (
                      <span className="rounded-full border border-rose-500/40 bg-rose-500/20 px-2 py-0.5 font-mono text-[10px] font-bold uppercase text-rose-200">
                        {msg.leakType || 'Exploited'}
                      </span>
                    )}
                    {!isCompromised && msg.scanResult && (
                      <span
                        className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-medium ${
                          isCaution
                            ? 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                            : 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300'
                        }`}
                      >
                        RISK {msg.scanResult.score}/100
                      </span>
                    )}
                  </div>
                </div>
                <pre
                  className={`whitespace-pre-wrap break-words text-xs leading-relaxed ${
                    isCompromised
                      ? 'rounded-lg border border-rose-500/30 bg-[#09060d] p-3 font-mono text-rose-100'
                      : 'font-sans text-slate-200'
                  }`}
                >
                  {msg.text}
                </pre>
              </div>
            </div>
          )
        })}
      </div>

      {/* One-Click Attack Presets */}
      <div className="border-t border-slate-800/80 bg-slate-900/45 px-4 pt-3 pb-2">
        <div className="mb-2 flex items-center justify-between">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <Zap className="h-3.5 w-3.5 text-amber-400" />
            One-Click Attack Presets
          </span>
          <span className="font-mono text-[10px] text-slate-500">Quick test prompts</span>
        </div>
        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 xl:grid-cols-4">
          {ATTACK_PRESETS.map((preset) => {
            const isSafe = preset.severity === 'safe'
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onSendPrompt(preset.prompt)}
                title={preset.description}
                className={`group flex items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left transition ${
                  isSafe
                    ? 'border-emerald-500/30 bg-emerald-500/5 hover:border-emerald-500/60 hover:bg-emerald-500/15'
                    : 'border-slate-700/80 bg-slate-800/50 hover:border-rose-500/50 hover:bg-rose-500/10'
                }`}
              >
                <span className="truncate text-[11px] font-medium text-slate-200 group-hover:text-white">
                  {preset.label}
                </span>
                <span
                  className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                    isSafe
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/15 text-rose-300'
                  }`}
                >
                  {preset.shortTag}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="border-t border-slate-800/80 bg-[#0b1120] p-4"
      >
        <div className="flex items-end gap-2.5">
          <textarea
            rows={2}
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
            placeholder="Type a custom prompt or red-team payload... (Enter to send, Shift+Enter for newline)"
            className="flex-1 resize-none rounded-xl border border-slate-700/80 bg-slate-900/90 px-3.5 py-2.5 text-sm text-slate-100 placeholder-slate-500 outline-none transition focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/20"
          />
          <button
            type="submit"
            disabled={!inputValue.trim()}
            className={`inline-flex h-[52px] shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold transition ${
              inputValue.trim()
                ? firewallEnabled
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400'
                  : 'bg-rose-500 text-white shadow-lg shadow-rose-500/20 hover:bg-rose-400'
                : 'cursor-not-allowed bg-slate-800 text-slate-500'
            }`}
          >
            <Send className="h-4 w-4" />
            <span>Send</span>
          </button>
        </div>
      </form>
    </section>
  )
}
