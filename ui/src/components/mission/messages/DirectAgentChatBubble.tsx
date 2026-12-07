import React from 'react';
import { AgentAvatar } from '../AgentAvatar';

interface DirectChatProps {
  chatItem: {
    role: 'user' | 'agent';
    agent_key?: string;
    agent_name?: string;
    avatar?: string;
    text: string;
    recommendation?: string;
    confidence?: number;
    key_metrics?: Record<string, any>;
  };
  timestamp: string;
}

export const DirectAgentChatBubble: React.FC<DirectChatProps> = ({ chatItem, timestamp }) => {
  const isUser = chatItem.role === 'user';

  if (isUser) {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] bg-[#95002A] text-white rounded-2xl rounded-tr-sm p-3.5 space-y-1 shadow-sm">
          <div className="flex items-center justify-between gap-3 text-[10px] text-[#FFD0D2] pb-1 border-b border-white/20">
            <span className="font-semibold flex items-center gap-1 font-label">
              <span className="material-symbols-outlined text-[13px]">person</span>
              <span>Executive Inquiry</span>
            </span>
            <span className="font-mono tabular-nums">{timestamp}</span>
          </div>
          <div className="text-xs text-white leading-relaxed whitespace-pre-wrap font-body">
            {chatItem.text}
          </div>
        </div>
      </div>
    );
  }

  const formattedMetrics = chatItem.key_metrics
    ? Object.entries(chatItem.key_metrics).filter(([_, v]) => typeof v === 'number' || typeof v === 'string')
    : [];

  return (
    <div className="flex justify-start">
      <div className="max-w-[95%] w-full bg-white border border-[#E3BDBF] hover:border-[#95002A] rounded-2xl rounded-tl-sm p-3.5 space-y-2.5 shadow-sm transition">
        {/* Header */}
        <div className="flex items-center justify-between text-xs pb-2 border-b border-[#E3BDBF]">
          <div className="flex items-center gap-2">
            {chatItem.agent_key && chatItem.agent_key !== 'board' ? (
              <AgentAvatar agentId={chatItem.agent_key} size="sm" variant="obsidian" />
            ) : (
              <span className="w-6 h-6 rounded-full bg-[#FFF0F0] border border-[#E3BDBF] flex items-center justify-center text-[#95002A]">
                <span className="material-symbols-outlined text-[15px]">public</span>
              </span>
            )}
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[#1E1415] tracking-tight font-title">
                  {chatItem.agent_name || 'Executive Agent'}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.2 rounded-full bg-[#99EFE5] text-[#003733] font-semibold">
                  1-on-1 Dialogue
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-mono text-[#5B4041] tabular-nums">
            {chatItem.confidence !== undefined && (
              <span className="text-[#006A63] font-bold">
                {(chatItem.confidence * 100).toFixed(0)}% conf
              </span>
            )}
            <span>{timestamp}</span>
          </div>
        </div>

        {/* Direct Agent Answer Text */}
        <div className="text-xs text-[#1E1415] leading-relaxed whitespace-pre-wrap font-body">
          {chatItem.text}
        </div>

        {/* Telemetry metrics chip bar */}
        {formattedMetrics.length > 0 && (
          <div className="pt-2 border-t border-[#E3BDBF] flex flex-wrap gap-1.5">
            {formattedMetrics.map(([k, v]) => {
              const displayVal = typeof v === 'number'
                ? Math.abs(v) >= 1000
                  ? v.toLocaleString()
                  : Number.isInteger(v)
                  ? v.toString()
                  : v.toFixed(2)
                : String(v);

              return (
                <div
                  key={k}
                  className="px-2 py-0.5 rounded-full bg-[#FFF8F7] border border-[#E3BDBF] text-[10px] font-mono text-[#5B4041] flex items-center gap-1"
                >
                  <span className="text-[#8F6F70] capitalize">{k.replace(/_/g, ' ')}:</span>
                  <span className="text-[#1E1415] font-bold tabular-nums">{displayVal}</span>
                </div>
              );
            })}
          </div>
        )}

        {/* Recommendation footer */}
        {chatItem.recommendation && (
          <div className="flex items-center justify-between text-[10px] pt-1 text-[#5B4041]">
            <span className="capitalize flex items-center gap-1">
              <span>Guidance:</span>
              <span className="text-[#006A63] font-bold">
                {chatItem.recommendation.replace(/_/g, ' ')}
              </span>
            </span>
            <span className="font-mono text-[#8F6F70]">Grounded from live telemetry</span>
          </div>
        )}
      </div>
    </div>
  );
};
