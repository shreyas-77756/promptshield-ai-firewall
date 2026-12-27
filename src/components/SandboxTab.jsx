import React from 'react'
import ChatPanel from './ChatPanel'
import InspectorPanel from './InspectorPanel'

export default function SandboxTab({
  messages,
  inputValue,
  setInputValue,
  onSendPrompt,
  onClearChat,
  firewallEnabled,
  activeInspection,
  isLiveDraft,
  onSelectMessage,
  selectedMessageId,
}) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
      {/* Left Panel: Attack Simulator & Chat */}
      <div className="h-[640px] min-h-0 lg:col-span-7 lg:h-[calc(100vh-120px)] lg:min-h-[600px]">
        <ChatPanel
          messages={messages}
          inputValue={inputValue}
          setInputValue={setInputValue}
          onSendPrompt={onSendPrompt}
          onClearChat={onClearChat}
          firewallEnabled={firewallEnabled}
          onSelectMessage={onSelectMessage}
          selectedMessageId={selectedMessageId}
        />
      </div>

      {/* Right Panel: Live Firewall Inspector */}
      <div className="min-h-0 lg:col-span-5 lg:sticky lg:top-[88px] lg:h-[calc(100vh-120px)] lg:min-h-[600px]">
        <InspectorPanel
          activeInspection={activeInspection}
          firewallEnabled={firewallEnabled}
          isLiveDraft={isLiveDraft}
        />
      </div>
    </div>
  )
}
