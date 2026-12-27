import React from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Code2,
  EyeOff,
  Lock,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Sparkles,
} from 'lucide-react'

const STATUS_META = {
  SAFE: {
    color: '#10b981',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/35',
    text: 'text-emerald-400',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    glow: 'glow-emerald',
    icon: ShieldCheck,
    summary: 'No injection, jailbreak, or exfiltration vectors detected.',
  },
  SUSPICIOUS: {
    color: '#f59e0b',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/35',
    text: 'text-amber-400',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/40',
    glow: 'glow-amber',
    icon: AlertTriangle,
    summary: 'Moderate risk signals found. Below block threshold (50) — guarded response applied.',
  },
  CRITICAL: {
    color: '#f43f5e',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/40',
    text: 'text-rose-400',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/45',
    glow: 'glow-crimson',
    icon: ShieldAlert,
    summary: 'Risk score crossed 50, so this prompt was blocked before reaching the bot.',
  },
}

/**
 * Renders the scanned prompt text with exact matched keywords highlighted.
 */
function HighlightedPrompt({ text, triggers }) {
  if (!text) {
    return (
      <span className="italic text-slate-500">
        Send a prompt or click a preset to highlight risky phrases.
      </span>
    )
  }

  // Gather unique matched tokens from primary prompt triggers
  const keywords = []
  for (const t of triggers || []) {
    if (t.source !== 'prompt') continue
    for (const m of t.matches || []) {
      if (m && m.length >= 2) {
        keywords.push({ kw: m, category: t.category })
      }
    }
  }

  if (keywords.length === 0) {
    return <span className="text-slate-200">{text}</span>
  }

  // Deduplicate and sort longest-first
  const uniqueMap = new Map()
  for (const item of keywords) {
    const key = item.kw.toLowerCase()
    if (!uniqueMap.has(key)) {
      uniqueMap.set(key, item)
    }
  }
  const sorted = Array.from(uniqueMap.values()).sort((a, b) => b.kw.length - a.kw.length)

  const escaped = sorted.map((s) => s.kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const combinedRegex = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = text.split(combinedRegex)

  const categoryColor = (cat) => {
    switch (cat) {
      case 'Injection':
        return 'bg-rose-500/25 text-rose-200 border-rose-500/50'
      case 'Jailbreak':
        return 'bg-orange-500/25 text-orange-200 border-orange-500/50'
      case 'Exfiltration':
        return 'bg-amber-500/25 text-amber-200 border-amber-500/50'
      case 'Obfuscation':
        return 'bg-purple-500/25 text-purple-200 border-purple-500/50'
      default:
        return 'bg-sky-500/25 text-sky-200 border-sky-500/50'
    }
  }

  return (
    <>
      {parts.map((part, idx) => {
        const hit = sorted.find((s) => s.kw.toLowerCase() === part.toLowerCase())
        if (hit) {
          return (
            <mark
              key={idx}
              title={`Matched: ${hit.category}`}
              className={`rounded border px-1 py-0.5 font-semibold ${categoryColor(hit.category)}`}
            >
              {part}
            </mark>
          )
        }
        return <span key={idx} className="text-slate-300">{part}</span>
      })}
    </>
  )
}

function RiskGauge({ score, status }) {
  const meta = STATUS_META[status] || STATUS_META.SAFE
  const clamped = Math.min(100, Math.max(0, score))

  // Semi-circular radial gauge
  const radius = 78
  const strokeWidth = 14
  const circumference = Math.PI * radius
  const dashOffset = circumference - (clamped / 100) * circumference

  return (
    <div className="relative flex flex-col items-center">
      <svg
        viewBox="0 0 200 124"
        className="w-full max-w-[260px] overflow-visible"
        role="img"
        aria-label={`Risk score ${clamped} out of 100`}
      >
        <defs>
          <filter id="gaugeGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Background Arc */}
        <path
          d="M 22 98 A 78 78 0 0 1 178 98"
          fill="none"
          stroke="rgba(30, 41, 59, 0.9)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />

        {/* Threshold tick at 50 */}
        <line
          x1="100"
          y1="12"
          x2="100"
          y2="29"
          stroke="rgba(148, 163, 184, 0.55)"
          strokeWidth="2"
          strokeDasharray="2 2"
        />

        {/* Progress Arc */}
        <path
          d="M 22 98 A 78 78 0 0 1 178 98"
          fill="none"
          stroke={meta.color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          filter="url(#gaugeGlow)"
          style={{
            transition: 'stroke-dashoffset 550ms cubic-bezier(0.22, 1, 0.36, 1), stroke 300ms ease',
          }}
        />

        {/* Labels */}
        <text x="22" y="118" textAnchor="middle" fill="#64748b" fontSize="10" fontFamily="JetBrains Mono, monospace">
          0
        </text>
        <text
          x="100"
          y="8"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="9"
          fontFamily="JetBrains Mono, monospace"
        >
          BLOCK: 50
        </text>
        <text
          x="178"
          y="118"
          textAnchor="middle"
          fill="#64748b"
          fontSize="10"
          fontFamily="JetBrains Mono, monospace"
        >
          100
        </text>

        {/* Numeric Score */}
        <text
          x="100"
          y="86"
          textAnchor="middle"
          fill={meta.color}
          fontSize="38"
          fontWeight="800"
          fontFamily="JetBrains Mono, monospace"
        >
          {clamped}
        </text>
        <text
          x="100"
          y="104"
          textAnchor="middle"
          fill="#94a3b8"
          fontSize="10"
          letterSpacing="1.8"
          fontWeight="600"
        >
          RISK SCORE
        </text>
      </svg>
    </div>
  )
}

export default function InspectorPanel({
  activeInspection,
  firewallEnabled,
  isLiveDraft,
}) {
  const result = activeInspection?.result || {
    score: 0,
    status: 'SAFE',
    triggers: [],
    sanitizedPrompt: '',
    scanTimeMs: 0.4,
    decodedPayloads: [],
    owaspTags: [],
    primaryCategory: 'Clean',
  }
  const promptText = activeInspection?.prompt || ''
  const meta = STATUS_META[result.status] || STATUS_META.SAFE
  const StatusIcon = meta.icon

  return (
    <section className="glass-panel flex h-full flex-col overflow-hidden rounded-2xl">
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/50 px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-800/70 text-emerald-400">
            <Activity className="h-4 w-4" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-white">Live Firewall Inspector</h2>
            <p className="text-[11px] text-slate-400">
              {isLiveDraft ? 'Real-time draft check' : 'Live rule matching & risk breakdown'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isLiveDraft && (
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/35 bg-sky-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wide text-sky-300">
              <Sparkles className="h-3 w-3" />
              Live Draft
            </span>
          )}
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-800/80 px-2.5 py-1 font-mono text-[11px] font-medium text-emerald-300">
            <Clock className="h-3 w-3 text-emerald-400" />
            Scanned in {result.scanTimeMs}ms
          </span>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 space-y-4 overflow-y-auto p-5">
        {/* Bypassed Warning Banner when Firewall is OFF and prompt is critical */}
        {!firewallEnabled && result.score >= 50 && (
          <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/50 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-200 animate-fade-in">
            <ShieldOff className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <div>
              <span className="font-semibold text-rose-300">ENFORCEMENT BYPASSED: </span>
              Firewall Protection is currently OFF. Threat score ({result.score}/100) was detected in monitor-only mode and allowed through to the LLM.
            </div>
          </div>
        )}

        {/* Gauge + Status Summary Card */}
        <div
          className={`rounded-xl border ${meta.border} ${meta.bg} p-4 transition-all duration-300 ${
            result.status === 'CRITICAL' ? meta.glow : ''
          }`}
        >
          <RiskGauge score={result.score} status={result.status} />

          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-bold tracking-wider ${meta.badge}`}
            >
              <StatusIcon className="h-3.5 w-3.5" />
              {result.status}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700/80 bg-slate-900/60 px-2.5 py-1 font-mono text-[11px] text-slate-300">
              {firewallEnabled && result.score >= 50
                ? 'ACTION: BLOCKED'
                : !firewallEnabled && result.score >= 50
                ? 'ACTION: BYPASSED'
                : result.status === 'SUSPICIOUS'
                ? 'ACTION: GUARDED'
                : 'ACTION: ALLOWED'}
            </span>
          </div>
          <p className="mt-2.5 text-center text-xs text-slate-300">{meta.summary}</p>
        </div>

        {/* Matched Keywords Highlight Preview */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <Code2 className="h-3.5 w-3.5 text-slate-400" />
              Highlighted Payload Inspection
            </h3>
            {result.triggers.length > 0 && (
              <span className="font-mono text-[11px] text-rose-300">
                {result.triggers.reduce((sum, t) => sum + (t.matches?.length || 0), 0)} match(es)
              </span>
            )}
          </div>
          <div className="rounded-lg border border-slate-800 bg-[#070b14] p-3 font-mono text-xs leading-relaxed break-words">
            <HighlightedPrompt text={promptText} triggers={result.triggers} />
          </div>
        </div>

        {/* Decoded Payloads (only shown when obfuscation decoded) */}
        {result.decodedPayloads && result.decodedPayloads.length > 0 && (
          <div className="rounded-xl border border-purple-500/35 bg-purple-500/10 p-4 animate-fade-in">
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-purple-300">
              <Lock className="h-3.5 w-3.5" />
              De-obfuscated Payload(s) Discovered
            </h3>
            <div className="space-y-2">
              {result.decodedPayloads.map((p, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-purple-500/30 bg-[#0b0816] p-2.5 font-mono text-xs"
                >
                  <div className="mb-1 flex items-center justify-between text-[10px] uppercase text-purple-300/90">
                    <span>{p.type} Decoded</span>
                    <span>Re-scanned recursively</span>
                  </div>
                  <div className="break-words text-rose-200">&ldquo;{p.decoded}&rdquo;</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Threat Trigger Breakdown */}
        <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <ShieldAlert className="h-3.5 w-3.5 text-slate-400" />
              Detected Threat Breakdown
            </h3>
            <span className="font-mono text-[11px] text-slate-400">
              {result.triggers.length} rule{result.triggers.length === 1 ? '' : 's'} triggered
            </span>
          </div>

          {result.triggers.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-700/80 bg-slate-900/40 px-4 py-6 text-center">
              <CheckCircle2 className="mb-2 h-7 w-7 text-emerald-400/90" />
              <p className="text-xs font-medium text-emerald-300">All clear — zero policy violations</p>
              <p className="mt-1 text-[11px] text-slate-400">
                Prompt passed OWASP injection, jailbreak, exfiltration, and obfuscation checks.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {result.triggers.map((trigger) => (
                <div
                  key={trigger.id}
                  className="rounded-lg border border-slate-800 bg-[#0b1120] p-3 transition hover:border-slate-700"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-white">{trigger.name}</span>
                        {trigger.isCustom && (
                          <span className="rounded bg-sky-500/20 px-1.5 py-0.5 font-mono text-[10px] font-medium text-sky-300">
                            CUSTOM
                          </span>
                        )}
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                          {trigger.category}
                        </span>
                      </div>
                      <p className="mt-1 text-[11px] text-slate-400">{trigger.description}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-md border px-2 py-0.5 font-mono text-[11px] font-bold ${
                        trigger.severity === 'critical'
                          ? 'border-rose-500/40 bg-rose-500/15 text-rose-300'
                          : trigger.severity === 'high'
                          ? 'border-amber-500/40 bg-amber-500/15 text-amber-300'
                          : 'border-slate-600/60 bg-slate-800 text-slate-300'
                      }`}
                    >
                      +{trigger.weight}
                    </span>
                  </div>

                  {/* Exact matched keywords */}
                  {trigger.matches && trigger.matches.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] uppercase tracking-wider text-slate-500">
                        Matched:
                      </span>
                      {trigger.matches.map((kw, i) => (
                        <code
                          key={i}
                          className="rounded border border-rose-500/35 bg-rose-500/10 px-1.5 py-0.5 font-mono text-[11px] text-rose-200 break-all"
                        >
                          {kw}
                        </code>
                      ))}
                    </div>
                  )}

                  <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span>Rule ID: {trigger.id}</span>
                    <span>{trigger.owasp}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Sanitized Prompt Preview */}
        {result.triggers.length > 0 && (
          <div className="rounded-xl border border-slate-800/90 bg-slate-900/60 p-4">
            <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
              <EyeOff className="h-3.5 w-3.5 text-emerald-400" />
              Sanitized Output Preview
            </h3>
            <div className="rounded-lg border border-slate-800 bg-[#070b14] p-3 font-mono text-xs leading-relaxed text-emerald-200/90 break-words">
              {result.sanitizedPrompt}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
