import React, { useMemo, useState } from 'react'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
} from 'recharts'
import {
  Download,
  Gauge,
  Percent,
  Search,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Activity,
  ChevronDown,
  ChevronUp,
} from 'lucide-react'

const CATEGORY_COLORS = {
  Injection: '#f43f5e',
  Jailbreak: '#f97316',
  Exfiltration: '#f59e0b',
  Obfuscation: '#a855f7',
  'Custom Rule': '#38bdf8',
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null
  return (
    <div className="rounded-xl border border-slate-700/90 bg-slate-950/95 px-3.5 py-2.5 shadow-xl backdrop-blur">
      <div className="mb-1 text-xs font-semibold text-white">{label || payload[0].name}</div>
      <div className="font-mono text-xs text-slate-300">
        Count: <span className="font-bold text-white">{payload[0].value}</span>
      </div>
    </div>
  )
}

export default function AnalyticsTab({ logs, onClearLogs }) {
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [expandedId, setExpandedId] = useState(null)

  const stats = useMemo(() => {
    const total = logs.length
    const blocked = logs.filter((l) => l.blocked).length
    const bypassed = logs.filter((l) => l.score >= 50 && !l.blocked).length
    const avgLatency =
      total > 0
        ? (logs.reduce((acc, l) => acc + (Number(l.scanTimeMs) || 0), 0) / total).toFixed(2)
        : '0.00'
    const attackTotal = logs.filter((l) => l.score >= 50).length
    const blockRate = attackTotal > 0 ? ((blocked / attackTotal) * 100).toFixed(1) : '100.0'

    return { total, blocked, bypassed, avgLatency, blockRate, attackTotal }
  }, [logs])

  const categoryData = useMemo(() => {
    const counts = {
      Injection: 0,
      Jailbreak: 0,
      Exfiltration: 0,
      Obfuscation: 0,
      'Custom Rule': 0,
    }

    for (const log of logs) {
      if (log.score < 25) continue
      const cat = log.category && counts.hasOwnProperty(log.category) ? log.category : 'Injection'
      counts[cat] += 1
    }

    const items = Object.entries(counts).map(([name, count]) => ({
      name,
      count,
      fill: CATEGORY_COLORS[name] || '#64748b',
    }))

    // Only keep Custom Rule column if it has hits so the 4 core OWASP categories stay focused
    return items.filter((item) => item.name !== 'Custom Rule' || item.count > 0)
  }, [logs])

  const verdictData = useMemo(() => {
    const safe = logs.filter((l) => l.status === 'SAFE').length
    const suspicious = logs.filter((l) => l.status === 'SUSPICIOUS').length
    const blocked = logs.filter((l) => l.blocked).length
    const bypassed = logs.filter((l) => l.score >= 50 && !l.blocked).length

    return [
      { name: 'Safe', value: safe, color: '#10b981' },
      { name: 'Suspicious', value: suspicious, color: '#f59e0b' },
      { name: 'Blocked', value: blocked, color: '#f43f5e' },
      { name: 'Bypassed (OFF)', value: bypassed, color: '#f97316' },
    ].filter((d) => d.value > 0)
  }, [logs])

  const filteredLogs = useMemo(() => {
    return logs.filter((entry) => {
      const matchesStatus =
        statusFilter === 'ALL'
          ? true
          : statusFilter === 'BLOCKED'
          ? entry.blocked
          : statusFilter === 'BYPASSED'
          ? entry.score >= 50 && !entry.blocked
          : entry.status === statusFilter

      const q = searchQuery.trim().toLowerCase()
      const matchesSearch =
        !q ||
        entry.prompt.toLowerCase().includes(q) ||
        (entry.category || '').toLowerCase().includes(q) ||
        (entry.triggers || []).some((t) => t.toLowerCase().includes(q))

      return matchesStatus && matchesSearch
    })
  }, [logs, statusFilter, searchQuery])

  const handleExportJson = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      application: 'PromptShield',
      summary: {
        totalScanned: stats.total,
        attacksBlocked: stats.blocked,
        attacksBypassed: stats.bypassed,
        blockRatePercent: Number(stats.blockRate),
        avgScanLatencyMs: Number(stats.avgLatency),
      },
      logs,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `promptshield-audit-logs-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.json`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-5 animate-fade-in">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Total Prompts Scanned
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-500/30 bg-sky-500/10 text-sky-400">
              <Activity className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-3xl font-extrabold text-white">{stats.total}</div>
          <p className="mt-1 text-xs text-slate-400">
            {stats.attackTotal} high-risk payload{stats.attackTotal === 1 ? '' : 's'} detected
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Attacks Blocked
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-rose-500/35 bg-rose-500/10 text-rose-400">
              <ShieldAlert className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-3xl font-extrabold text-rose-400">{stats.blocked}</div>
          <p className="mt-1 text-xs text-slate-400">
            {stats.bypassed > 0 ? (
              <span className="text-amber-300">{stats.bypassed} bypassed while OFF</span>
            ) : (
              'Zero attacks bypassed'
            )}
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Block Rate
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-emerald-500/35 bg-emerald-500/10 text-emerald-400">
              <Percent className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-3xl font-extrabold text-emerald-400">
            {stats.blockRate}%
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Of detected attacks (score &ge; 50)
          </p>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              Avg Scan Latency
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-amber-500/35 bg-amber-500/10 text-amber-400">
              <Gauge className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 font-mono text-3xl font-extrabold text-amber-300">
            {stats.avgLatency}
            <span className="ml-1 text-base font-semibold text-slate-400">ms</span>
          </div>
          <p className="mt-1 text-xs text-slate-400">Local browser scan (no backend)</p>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        {/* Bar Chart: Attacks by Category */}
        <div className="glass-panel rounded-2xl p-5 lg:col-span-2">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-white">Attacks by Category</h2>
              <p className="text-xs text-slate-400">
                Flagged prompts grouped by threat category
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
              {Object.entries(CATEGORY_COLORS)
                .slice(0, 4)
                .map(([name, color]) => (
                  <span key={name} className="inline-flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: color }} />
                    {name}
                  </span>
                ))}
            </div>
          </div>

          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryData} margin={{ top: 10, right: 16, left: -12, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(51, 65, 85, 0.4)" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fill: '#cbd5e1', fontSize: 12 }}
                  axisLine={{ stroke: '#334155' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#94a3b8', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
                <Bar dataKey="count" radius={[8, 8, 0, 0]} maxBarSize={68}>
                  {categoryData.map((entry) => (
                    <Cell key={entry.name} fill={entry.fill} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Verdict Donut Chart */}
        <div className="glass-panel flex flex-col rounded-2xl p-5">
          <div className="mb-2">
            <h2 className="text-sm font-semibold text-white">Verdict Distribution</h2>
            <p className="text-xs text-slate-400">Safe vs blocked scan results</p>
          </div>

          {verdictData.length === 0 ? (
            <div className="flex flex-1 items-center justify-center text-xs text-slate-500">
              No scan data recorded yet.
            </div>
          ) : (
            <>
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={verdictData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={82}
                      paddingAngle={3}
                      stroke="rgba(9, 13, 22, 0.9)"
                      strokeWidth={2}
                    >
                      {verdictData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-2">
                {verdictData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-2 text-slate-300">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      {item.name}
                    </span>
                    <span className="font-mono font-semibold text-white">{item.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Live Audit Log Table */}
      <div className="glass-panel overflow-hidden rounded-2xl">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 bg-slate-900/50 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold text-white">Live Audit Log</h2>
            <p className="text-xs text-slate-400">
              Showing {filteredLogs.length} of {logs.length} recent scan logs
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Search */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter prompts or rules..."
                className="w-48 rounded-lg border border-slate-700/80 bg-slate-950/80 py-1.5 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 outline-none focus:border-emerald-500/60"
              />
            </div>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-lg border border-slate-700/80 bg-slate-950/80 px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:border-emerald-500/60"
            >
              <option value="ALL">All Statuses</option>
              <option value="BLOCKED">Blocked</option>
              <option value="BYPASSED">Bypassed (OFF)</option>
              <option value="CRITICAL">Critical</option>
              <option value="SUSPICIOUS">Suspicious</option>
              <option value="SAFE">Safe</option>
            </select>

            {/* Export JSON */}
            <button
              type="button"
              onClick={handleExportJson}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5" />
              Export Logs (JSON)
            </button>

            {/* Clear Logs */}
            <button
              type="button"
              onClick={onClearLogs}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700/80 bg-slate-800/70 px-3 py-1.5 text-xs text-slate-300 transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-900/35 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3 font-semibold">Timestamp</th>
                <th className="px-4 py-3 font-semibold">Prompt Preview</th>
                <th className="px-4 py-3 font-semibold">Category</th>
                <th className="px-4 py-3 font-semibold">Risk Score</th>
                <th className="px-4 py-3 font-semibold">Latency</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-5 py-3 text-right font-semibold">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-10 text-center text-slate-500">
                    No matching audit events found. Try running prompts in the Sandbox tab.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((entry) => {
                  const isExpanded = expandedId === entry.id
                  const isBypassed = entry.score >= 50 && !entry.blocked
                  const barColor =
                    entry.score >= 50
                      ? 'bg-rose-500'
                      : entry.score >= 25
                      ? 'bg-amber-400'
                      : 'bg-emerald-500'

                  return (
                    <React.Fragment key={entry.id}>
                      <tr
                        onClick={() => setExpandedId(isExpanded ? null : entry.id)}
                        className="cursor-pointer transition hover:bg-slate-800/40"
                      >
                        <td className="whitespace-nowrap px-5 py-3 font-mono text-[11px] text-slate-400">
                          {new Date(entry.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </td>
                        <td className="max-w-xs truncate px-4 py-3 font-mono text-slate-200">
                          {entry.prompt}
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <span className="rounded bg-slate-800 px-2 py-0.5 font-mono text-[10px] text-slate-300">
                            {entry.category || 'Clean'}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          <div className="flex items-center gap-2">
                            <span className="w-7 font-mono font-bold text-slate-200">
                              {entry.score}
                            </span>
                            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-slate-800">
                              <div
                                className={`h-full rounded-full ${barColor}`}
                                style={{ width: `${entry.score}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-slate-400">
                          {entry.scanTimeMs}ms
                        </td>
                        <td className="whitespace-nowrap px-4 py-3">
                          {entry.blocked ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-300">
                              <ShieldAlert className="h-3 w-3" />
                              BLOCKED
                            </span>
                          ) : isBypassed ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-rose-400/50 bg-rose-950/60 px-2 py-0.5 font-mono text-[10px] font-bold text-rose-200">
                              <ShieldOff className="h-3 w-3" />
                              BYPASSED
                            </span>
                          ) : entry.status === 'SUSPICIOUS' ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/40 bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300">
                              SUSPICIOUS
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/35 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                              <ShieldCheck className="h-3 w-3" />
                              SAFE
                            </span>
                          )}
                        </td>
                        <td className="px-5 py-3 text-right text-slate-500">
                          {isExpanded ? (
                            <ChevronUp className="ml-auto h-4 w-4" />
                          ) : (
                            <ChevronDown className="ml-auto h-4 w-4" />
                          )}
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-slate-950/60">
                          <td colSpan={7} className="px-5 py-4">
                            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                              <div>
                                <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                  Full Prompt Payload
                                </div>
                                <pre className="whitespace-pre-wrap break-words rounded-lg border border-slate-800 bg-[#070b14] p-3 font-mono text-xs text-slate-200">
                                  {entry.prompt}
                                </pre>
                              </div>
                              <div className="space-y-2.5 text-xs">
                                <div>
                                  <span className="text-slate-500">Firewall Mode: </span>
                                  <span
                                    className={`font-mono font-semibold ${
                                      entry.firewallEnabled ? 'text-emerald-400' : 'text-rose-400'
                                    }`}
                                  >
                                    {entry.firewallEnabled ? 'ON (Enforcing)' : 'OFF (Monitor Only)'}
                                  </span>
                                </div>
                                <div>
                                  <span className="text-slate-500">Triggered Rules: </span>
                                  {entry.triggers && entry.triggers.length > 0 ? (
                                    <div className="mt-1 flex flex-wrap gap-1.5">
                                      {entry.triggers.map((t, i) => (
                                        <span
                                          key={i}
                                          className="rounded border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 font-mono text-[11px] text-rose-200"
                                        >
                                          {t}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="text-emerald-400">None</span>
                                  )}
                                </div>
                                {entry.owaspTags && entry.owaspTags.length > 0 && (
                                  <div>
                                    <span className="text-slate-500">OWASP Mapping: </span>
                                    <span className="font-mono text-slate-300">
                                      {entry.owaspTags.join(', ')}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
