import React from 'react'
import {
  Shield,
  ShieldCheck,
  ShieldOff,
  Terminal,
  BarChart3,
  SlidersHorizontal,
} from 'lucide-react'

const NAV_TABS = [
  { id: 'sandbox', label: 'Sandbox', icon: Terminal },
  { id: 'analytics', label: 'Analytics & Logs', icon: BarChart3 },
  { id: 'rules', label: 'Custom Rules', icon: SlidersHorizontal },
]

export default function Header({
  activeTab,
  setActiveTab,
  firewallEnabled,
  setFirewallEnabled,
  blockedCount,
  customRulesCount,
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-800/80 bg-[#090d16]/85 backdrop-blur-xl">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 py-3.5">
          {/* Logo & Brand */}
          <div className="flex items-center gap-3.5">
            <div
              className={`relative flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-300 ${
                firewallEnabled
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-400 glow-emerald'
                  : 'border-rose-500/40 bg-rose-500/10 text-rose-400 glow-crimson'
              }`}
            >
              <Shield className="h-5 w-5" strokeWidth={2.2} />
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#090d16] ${
                  firewallEnabled ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'
                }`}
              />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-white">
                  Prompt<span className={firewallEnabled ? 'text-emerald-400' : 'text-rose-400'}>Shield</span>
                </h1>
                <span className="hidden rounded-full border border-slate-700/80 bg-slate-800/70 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-300 sm:inline-block">
                  v1.0
                </span>
              </div>
              <p className="text-xs text-slate-400">
                LLM Security &amp; Prompt Injection Firewall
              </p>
            </div>
          </div>

          {/* Center Navigation Tabs */}
          <nav
            aria-label="Primary navigation"
            className="order-3 flex w-full items-center gap-1 rounded-xl border border-slate-800/90 bg-slate-900/70 p-1 sm:order-2 sm:w-auto"
          >
            {NAV_TABS.map((tab) => {
              const Icon = tab.icon
              const isActive = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-1 items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium transition-all sm:flex-initial sm:text-sm ${
                    isActive
                      ? 'bg-slate-800 text-white shadow-sm ring-1 ring-slate-700/80'
                      : 'text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">{tab.label}</span>
                  {tab.id === 'analytics' && blockedCount > 0 && (
                    <span className="rounded-full bg-rose-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-rose-300">
                      {blockedCount}
                    </span>
                  )}
                  {tab.id === 'rules' && customRulesCount > 0 && (
                    <span className="rounded-full bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
                      {customRulesCount}
                    </span>
                  )}
                </button>
              )
            })}
          </nav>

          {/* Firewall Live Toggle */}
          <div className="order-2 flex items-center gap-3 sm:order-3">
            <button
              type="button"
              role="switch"
              aria-checked={firewallEnabled}
              onClick={() => setFirewallEnabled((prev) => !prev)}
              className={`group flex items-center gap-3 rounded-xl border px-3.5 py-2 transition-all duration-300 ${
                firewallEnabled
                  ? 'border-emerald-500/40 bg-emerald-500/10 hover:bg-emerald-500/15'
                  : 'border-rose-500/45 bg-rose-500/10 hover:bg-rose-500/15'
              }`}
            >
              <div className="flex items-center gap-2">
                {firewallEnabled ? (
                  <ShieldCheck className="h-4 w-4 text-emerald-400" />
                ) : (
                  <ShieldOff className="h-4 w-4 text-rose-400" />
                )}
                <div className="text-left leading-tight">
                  <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                    Firewall Protection
                  </div>
                  <div
                    className={`font-mono text-xs font-bold ${
                      firewallEnabled ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {firewallEnabled ? 'ON — ENFORCING' : 'OFF — VULNERABLE'}
                  </div>
                </div>
              </div>

              {/* Pill Switch Track */}
              <span
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors duration-300 ${
                  firewallEnabled
                    ? 'border-emerald-400/50 bg-emerald-500'
                    : 'border-rose-400/50 bg-rose-600/80'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform duration-300 ${
                    firewallEnabled ? 'translate-x-5' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
