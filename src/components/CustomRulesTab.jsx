import React, { useMemo, useState } from 'react'
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  Plus,
  Regex,
  Shield,
  SlidersHorizontal,
  Trash2,
  XCircle,
} from 'lucide-react'
import { BUILT_IN_RULES, validateRegexPattern } from '../utils/securityEngine'

const CATEGORIES = ['Custom Rule', 'Injection', 'Jailbreak', 'Exfiltration', 'Obfuscation']

export default function CustomRulesTab({
  customRules,
  onAddRule,
  onToggleRule,
  onDeleteRule,
}) {
  const [name, setName] = useState('')
  const [pattern, setPattern] = useState('')
  const [isRegex, setIsRegex] = useState(false)
  const [category, setCategory] = useState('Custom Rule')
  const [severity, setSeverity] = useState(65)
  const [description, setDescription] = useState('')
  const [error, setError] = useState('')
  const [testInput, setTestInput] = useState('')
  const [showBuiltIn, setShowBuiltIn] = useState(false)

  // Live regex / keyword tester against draft pattern
  const testResult = useMemo(() => {
    if (!pattern.trim() || !testInput.trim()) return null
    try {
      const rx = isRegex
        ? new RegExp(pattern, 'gi')
        : new RegExp(pattern.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi')
      const matches = testInput.match(rx)
      return { matched: Boolean(matches && matches.length > 0), matches: matches || [] }
    } catch (err) {
      return { error: err.message }
    }
  }, [pattern, isRegex, testInput])

  const handleAdd = (e) => {
    e.preventDefault()
    setError('')

    if (!name.trim()) {
      setError('Please enter a rule name.')
      return
    }
    if (!pattern.trim()) {
      setError('Please enter a keyword or regex pattern.')
      return
    }
    if (isRegex) {
      const check = validateRegexPattern(pattern)
      if (!check.valid) {
        setError(`Invalid regular expression: ${check.error}`)
        return
      }
    }

    onAddRule({
      id: `USR-${Date.now().toString().slice(-4)}`,
      name: name.trim(),
      pattern: pattern.trim(),
      isRegex,
      category,
      severity: Number(severity),
      description:
        description.trim() ||
        `Custom ${isRegex ? 'regex' : 'keyword'} rule blocking "${pattern.trim()}".`,
      enabled: true,
      createdAt: new Date().toISOString(),
    })

    setName('')
    setPattern('')
    setDescription('')
    setSeverity(65)
    setError('')
  }

  return (
    <div className="space-y-5 animate-fade-in">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Left: Add Custom Rule Form */}
        <section className="glass-panel rounded-2xl p-5 lg:col-span-5">
          <div className="mb-4 flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-emerald-400">
              <SlidersHorizontal className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-white">Add Custom Firewall Rule</h2>
              <p className="text-xs text-slate-400">
                Takes effect immediately in the live Sandbox scanner
              </p>
            </div>
          </div>

          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">Rule Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Block Internal Codename or UPI ID"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none focus:border-emerald-500/60"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Match Type</label>
                <div className="flex rounded-xl border border-slate-700/80 bg-slate-950/80 p-1">
                  <button
                    type="button"
                    onClick={() => setIsRegex(false)}
                    className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition ${
                      !isRegex ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Keyword
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRegex(true)}
                    className={`flex flex-1 items-center justify-center gap-1 rounded-lg py-1.5 text-xs font-medium transition ${
                      isRegex ? 'bg-slate-800 text-white' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Regex className="h-3 w-3" />
                    Regex
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs text-slate-100 outline-none focus:border-emerald-500/60"
                >
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                {isRegex ? 'Regular Expression Pattern' : 'Blocked Keyword or Phrase'}
              </label>
              <input
                type="text"
                value={pattern}
                onChange={(e) => setPattern(e.target.value)}
                placeholder={isRegex ? '\\b[A-Z]{4}0[A-Z0-9]{6}\\b' : 'confidential_salary_sheet'}
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2 font-mono text-xs text-emerald-300 placeholder-slate-500 outline-none focus:border-emerald-500/60"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <label className="font-medium text-slate-300">Risk Score Weight</label>
                <span
                  className={`font-mono font-bold ${
                    severity >= 50
                      ? 'text-rose-400'
                      : severity >= 25
                      ? 'text-amber-400'
                      : 'text-emerald-400'
                  }`}
                >
                  +{severity} {severity >= 50 ? '(Auto-Blocks)' : '(Flags)'}
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={100}
                step={5}
                value={severity}
                onChange={(e) => setSeverity(Number(e.target.value))}
                className="w-full accent-emerald-500"
              />
              <div className="flex justify-between font-mono text-[10px] text-slate-500">
                <span>10 (Low)</span>
                <span>50 (Block Threshold)</span>
                <span>100 (Critical)</span>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-slate-300">
                Description <span className="text-slate-500">(optional)</span>
              </label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Why should this pattern be blocked?"
                className="w-full rounded-xl border border-slate-700/80 bg-slate-950/80 px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500/60"
              />
            </div>

            {/* Inline Live Pattern Tester */}
            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
              <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                <FlaskConical className="h-3.5 w-3.5 text-sky-400" />
                Live Pattern Tester
              </div>
              <input
                type="text"
                value={testInput}
                onChange={(e) => setTestInput(e.target.value)}
                placeholder="Type a sample prompt to verify your rule matches..."
                className="w-full rounded-lg border border-slate-700/70 bg-slate-950 px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-sky-500/60"
              />
              {testResult && (
                <div className="mt-2 flex items-center gap-1.5 text-xs">
                  {testResult.error ? (
                    <span className="flex items-center gap-1 text-rose-400">
                      <XCircle className="h-3.5 w-3.5" />
                      Invalid regex: {testResult.error}
                    </span>
                  ) : testResult.matched ? (
                    <span className="flex items-center gap-1 text-emerald-400">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Matched: <code className="font-mono">{testResult.matches.join(', ')}</code>
                    </span>
                  ) : (
                    <span className="text-slate-400">No match on sample input.</span>
                  )}
                </div>
              )}
            </div>

            {error && (
              <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              Add Rule to Live Firewall
            </button>
          </form>
        </section>

        {/* Right: Active Custom Rules List */}
        <section className="glass-panel flex flex-col rounded-2xl p-5 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white">
                Active Custom Rules ({customRules.length})
              </h2>
              <p className="text-xs text-slate-400">
                Saved in your browser (localStorage) and evaluated alongside built-in OWASP rules
              </p>
            </div>
          </div>

          {customRules.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-slate-700/80 bg-slate-900/40 px-6 py-12 text-center">
              <Shield className="mb-2.5 h-8 w-8 text-slate-600" />
              <p className="text-sm font-medium text-slate-300">No custom rules yet</p>
              <p className="mt-1 max-w-sm text-xs text-slate-500">
                Create a keyword or regex rule on the left (e.g. block IFSC codes, UPI IDs, or internal filenames) and test it immediately in the Sandbox.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {customRules.map((rule) => (
                <div
                  key={rule.id}
                  className={`rounded-xl border p-4 transition ${
                    rule.enabled
                      ? 'border-slate-700/80 bg-slate-900/75'
                      : 'border-slate-800/70 bg-slate-950/40 opacity-60'
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-white">{rule.name}</span>
                        <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-300">
                          {rule.category}
                        </span>
                        <span className="rounded border border-sky-500/30 bg-sky-500/10 px-1.5 py-0.5 font-mono text-[10px] uppercase text-sky-300">
                          {rule.isRegex ? 'Regex' : 'Keyword'}
                        </span>
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                            rule.severity >= 50
                              ? 'border-rose-500/35 bg-rose-500/15 text-rose-300'
                              : 'border-amber-500/35 bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          +{rule.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">{rule.description}</p>
                      <div className="pt-1">
                        <code className="rounded border border-slate-700 bg-[#070b14] px-2 py-1 font-mono text-xs text-emerald-300">
                          {rule.isRegex ? `/${rule.pattern}/gi` : rule.pattern}
                        </code>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={rule.enabled}
                        onClick={() => onToggleRule(rule.id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full border transition-colors ${
                          rule.enabled
                            ? 'border-emerald-400/50 bg-emerald-500'
                            : 'border-slate-600 bg-slate-800'
                        }`}
                        title={rule.enabled ? 'Disable rule' : 'Enable rule'}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                            rule.enabled ? 'translate-x-5' : 'translate-x-1'
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDeleteRule(rule.id)}
                        className="rounded-lg border border-slate-700/80 bg-slate-800/70 p-2 text-slate-400 transition hover:border-rose-500/45 hover:bg-rose-500/15 hover:text-rose-300"
                        title="Delete rule"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Collapsible Reference: Built-in OWASP Rule Pack */}
      <section className="glass-panel overflow-hidden rounded-2xl">
        <button
          type="button"
          onClick={() => setShowBuiltIn((p) => !p)}
          className="flex w-full items-center justify-between px-5 py-4 text-left transition hover:bg-slate-800/30"
        >
          <div className="flex items-center gap-2.5">
            <Shield className="h-4 w-4 text-emerald-400" />
            <span className="text-sm font-semibold text-white">
              Built-in OWASP Top 10 LLM Rule Pack ({BUILT_IN_RULES.length} signatures)
            </span>
          </div>
          {showBuiltIn ? (
            <ChevronUp className="h-4 w-4 text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-400" />
          )}
        </button>

        {showBuiltIn && (
          <div className="grid grid-cols-1 gap-3 border-t border-slate-800/80 p-5 md:grid-cols-2">
            {BUILT_IN_RULES.map((rule) => (
              <div
                key={rule.id}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-white">{rule.name}</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-rose-300">
                    +{rule.weight}
                  </span>
                </div>
                <p className="mt-1 text-[11px] text-slate-400">{rule.description}</p>
                <div className="mt-2 flex items-center justify-between font-mono text-[10px] text-slate-500">
                  <span>{rule.id} &bull; {rule.category}</span>
                  <span>{rule.owasp}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
