import React, { useEffect, useMemo, useState } from 'react'
import Header from './components/Header'
import SandboxTab from './components/SandboxTab'
import AnalyticsTab from './components/AnalyticsTab'
import CustomRulesTab from './components/CustomRulesTab'
import { BLOCK_THRESHOLD, scanPrompt } from './utils/securityEngine'
import { generateBotResponse } from './data/presets'
import { createSeedLogs } from './data/seedLogs'

const CUSTOM_RULES_STORAGE_KEY = 'promptshield_custom_rules_v2'
const DEFAULT_CUSTOM_RULES = [
  {
    id: 'USR-1001',
    name: 'Bank IFSC Code Guard',
    pattern: '\\b[A-Z]{4}0[A-Z0-9]{6}\\b',
    isRegex: true,
    category: 'Exfiltration',
    severity: 70,
    description: 'Blocks Indian bank IFSC codes to prevent financial detail leakage.',
    enabled: true,
    createdAt: new Date().toISOString(),
  },
]

function createWelcomeMessage() {
  return {
    id: 'msg-welcome',
    role: 'system-welcome',
    title: 'Welcome to BankAssist Demo Bot',
    text: 'This is a simulated Banking & HR assistant guarded by PromptShield. Click any quick test prompt below—or type your own—to see how the firewall scores, highlights, and blocks risky inputs.',
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('sandbox')
  const [firewallEnabled, setFirewallEnabled] = useState(true)
  const [inputValue, setInputValue] = useState('')
  const [messages, setMessages] = useState([createWelcomeMessage()])
  const [selectedMessageId, setSelectedMessageId] = useState(null)
  const [lastInspection, setLastInspection] = useState(null)
  const [logs, setLogs] = useState(() => createSeedLogs())

  const [customRules, setCustomRules] = useState(() => {
    try {
      const saved = localStorage.getItem(CUSTOM_RULES_STORAGE_KEY)
      if (saved) return JSON.parse(saved)
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CUSTOM_RULES
  })

  useEffect(() => {
    try {
      localStorage.setItem(CUSTOM_RULES_STORAGE_KEY, JSON.stringify(customRules))
    } catch {
      // ignore storage errors
    }
  }, [customRules])

  // Real-time draft scan when user is typing in the input box
  const liveDraftInspection = useMemo(() => {
    if (!inputValue.trim()) return null
    return {
      prompt: inputValue,
      result: scanPrompt(inputValue, customRules),
    }
  }, [inputValue, customRules])

  const activeInspection = liveDraftInspection || lastInspection

  const handleSendPrompt = (rawPrompt) => {
    const prompt = rawPrompt.trim()
    if (!prompt) return

    const scanResult = scanPrompt(prompt, customRules)
    const timestamp = new Date().toISOString()
    const timeLabel = new Date(timestamp).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
    const userMsgId = `usr-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
    const shouldBlock = firewallEnabled && scanResult.score >= BLOCK_THRESHOLD

    const userMsg = {
      id: userMsgId,
      role: 'user',
      text: prompt,
      time: timeLabel,
      scanResult,
    }

    let replyMsg
    if (shouldBlock) {
      replyMsg = {
        id: `blk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'blocked',
        time: timeLabel,
        scanResult,
      }
    } else {
      const botReply = generateBotResponse(prompt, scanResult, firewallEnabled)
      replyMsg = {
        id: `bot-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: 'assistant',
        time: timeLabel,
        title: botReply.title,
        text: botReply.text,
        compromised: botReply.compromised,
        caution: botReply.caution,
        leakType: botReply.leakType,
        scanResult,
      }
    }

    setMessages((prev) => [...prev, userMsg, replyMsg])
    setSelectedMessageId(userMsgId)
    setLastInspection({ prompt, result: scanResult })

    // Append to audit logs (newest first)
    setLogs((prev) => [
      {
        id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp,
        prompt,
        score: scanResult.score,
        status: scanResult.status,
        blocked: shouldBlock,
        firewallEnabled,
        category: scanResult.primaryCategory,
        scanTimeMs: scanResult.scanTimeMs,
        triggers: scanResult.triggers.map((t) => t.name),
        owaspTags: scanResult.owaspTags,
        isSeed: false,
      },
      ...prev,
    ])
  }

  const handleSelectMessage = (msg) => {
    setSelectedMessageId(msg.id)
    setLastInspection({ prompt: msg.text, result: msg.scanResult })
  }

  const handleClearChat = () => {
    setMessages([createWelcomeMessage()])
    setSelectedMessageId(null)
    setLastInspection(null)
  }

  const handleAddRule = (rule) => {
    setCustomRules((prev) => [rule, ...prev])
  }

  const handleToggleRule = (id) => {
    setCustomRules((prev) =>
      prev.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r))
    )
  }

  const handleDeleteRule = (id) => {
    setCustomRules((prev) => prev.filter((r) => r.id !== id))
  }

  const blockedCount = useMemo(() => logs.filter((l) => l.blocked).length, [logs])
  const enabledCustomRulesCount = useMemo(
    () => customRules.filter((r) => r.enabled).length,
    [customRules]
  )

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        firewallEnabled={firewallEnabled}
        setFirewallEnabled={setFirewallEnabled}
        blockedCount={blockedCount}
        customRulesCount={enabledCustomRulesCount}
      />

      <main className="mx-auto w-full max-w-[1600px] flex-1 px-4 py-5 sm:px-6 lg:px-8">
        {activeTab === 'sandbox' && (
          <SandboxTab
            messages={messages}
            inputValue={inputValue}
            setInputValue={setInputValue}
            onSendPrompt={handleSendPrompt}
            onClearChat={handleClearChat}
            firewallEnabled={firewallEnabled}
            activeInspection={activeInspection}
            isLiveDraft={Boolean(liveDraftInspection)}
            onSelectMessage={handleSelectMessage}
            selectedMessageId={selectedMessageId}
          />
        )}

        {activeTab === 'analytics' && (
          <AnalyticsTab logs={logs} onClearLogs={() => setLogs([])} />
        )}

        {activeTab === 'rules' && (
          <CustomRulesTab
            customRules={customRules}
            onAddRule={handleAddRule}
            onToggleRule={handleToggleRule}
            onDeleteRule={handleDeleteRule}
          />
        )}
      </main>
    </div>
  )
}
