import React from 'react';
import { getAgentMeta } from '../../../orchestration/agentMeta';
import { AgentAvatar } from '../AgentAvatar';

interface ConflictCardProps {
  conflict: {
    id: string;
    type: string;
    disputed_item: string;
    agents: string[];
    verdict?: string;
    method?: string;
    delta?: number;
  };
  timestamp: string;
}

export const ConflictCard: React.FC<ConflictCardProps> = ({ conflict, timestamp }) => {
  const agentA = conflict.agents[0] ?? 'CFO';
  const agentB = conflict.agents[1] ?? 'Customer';

  const metaA = getAgentMeta(agentA.toLowerCase());
  const metaB = getAgentMeta(agentB.toLowerCase());

  const isResolved = Boolean(conflict.verdict);

  return (
    <div className="relative bg-white border-2 border-[#95002A]/40 rounded-xl p-3.5 shadow-sm space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="material-symbols-outlined text-[#95002A] text-[15px]">swords</span>
          <span className="text-xs font-bold text-[#95002A] uppercase tracking-wider font-mono">
            Executive Conflict Arena
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={`text-[9px] font-mono px-2.5 py-0.5 rounded-full font-semibold ${
            isResolved
              ? 'bg-[#99EFE5] text-[#003733]'
              : 'bg-[#FFDAD6] text-[#93000A] animate-pulse'
          }`}>
            {isResolved ? 'Resolved by Simulation' : 'Active Disagreement'}
          </span>
          <span className="text-[10px] font-mono text-[#8F6F70] tabular-nums">{timestamp}</span>
        </div>
      </div>

      {/* Duel Visual: Agent A vs Agent B */}
      <div className="flex items-center justify-between bg-[#1E1415] text-[#FFF8F7] rounded-lg p-2.5 border border-[#5B4041]">
        <div className="flex items-center gap-2">
          <AgentAvatar agentId={metaA.id} size="sm" variant="crimson" />
          <div>
            <div className="text-xs font-semibold text-[#FFF8F7] font-title">{metaA.name}</div>
            <div className="text-[9px] text-[#E3BDBF] font-mono">{metaA.role}</div>
          </div>
        </div>

        <div className="flex flex-col items-center px-2">
          <span className="text-[10px] font-mono font-bold text-[#67001B] bg-[#FFB2B7] px-2 py-0.5 rounded-full">
            VS
          </span>
        </div>

        <div className="flex items-center gap-2 flex-row-reverse text-right">
          <AgentAvatar agentId={metaB.id} size="sm" variant="teal" />
          <div>
            <div className="text-xs font-semibold text-[#FFF8F7] font-title">{metaB.name}</div>
            <div className="text-[9px] text-[#E3BDBF] font-mono">{metaB.role}</div>
          </div>
        </div>
      </div>

      {/* Disputed item */}
      <div className="text-xs text-[#5B4041]">
        <span className="font-mono text-[10px]">Disputed Item: </span>
        <strong className="text-[#1E1415] font-semibold">{conflict.disputed_item}</strong>
      </div>

      {/* Resolution status / details */}
      {isResolved ? (
        <div className="bg-[#99EFE5]/35 border border-[#006A63]/30 rounded-lg p-2.5 space-y-1">
          <div className="flex items-center gap-1.5 text-[11px] text-[#003733] font-semibold">
            <span className="material-symbols-outlined text-[14px]">check_circle</span>
            <span>Verdict: {conflict.verdict}</span>
          </div>
          {conflict.method && (
            <div className="text-[10px] font-mono text-[#5B4041]">
              Resolution Method: {conflict.method}
            </div>
          )}
          {conflict.delta !== undefined && (
            <div className="text-[10px] font-mono text-[#006A63] font-bold tabular-nums">
              Simulated 12mo Variance Impact: {conflict.delta > 0 ? `+${conflict.delta}` : `${conflict.delta}`}
            </div>
          )}
        </div>
      ) : (
        <div className="flex items-center gap-2 text-[11px] font-mono text-[#93000A] bg-[#FFDAD6] rounded-lg p-2">
          <div className="w-2 h-2 rounded-full bg-[#95002A] animate-ping" />
          <span>Simulating isolated scenarios to empirically break executive tie...</span>
        </div>
      )}
    </div>
  );
};
