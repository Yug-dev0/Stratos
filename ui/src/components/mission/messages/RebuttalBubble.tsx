import React from 'react';
import { getAgentMeta } from '../../../orchestration/agentMeta';
import { AgentAvatar } from '../AgentAvatar';

interface RebuttalBubbleProps {
  rebuttal: {
    agent: string;
    parameter: string;
    stance: 'concede' | 'defend' | 'compromise' | string;
    updated_low?: number;
    updated_base?: number;
    updated_high?: number;
    rationale?: string;
  };
  timestamp: string;
}

export const RebuttalBubble: React.FC<RebuttalBubbleProps> = ({ rebuttal, timestamp }) => {
  const meta = getAgentMeta(rebuttal.agent);

  const stanceLower = (rebuttal.stance || '').toLowerCase();
  let stanceStyle = 'bg-[#FFF0F0] text-[#5B4041] border-[#E3BDBF]';
  let stanceIcon = 'chat_bubble';

  if (stanceLower.includes('concede')) {
    stanceStyle = 'bg-[#99EFE5] text-[#003733] border-[#006A63]/30';
    stanceIcon = 'handshake';
  } else if (stanceLower.includes('defend')) {
    stanceStyle = 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]/30';
    stanceIcon = 'shield';
  } else if (stanceLower.includes('compromise')) {
    stanceStyle = 'bg-amber-50 text-[#B45309] border-amber-300';
    stanceIcon = 'balance';
  }

  const isValidNumber = (val?: number | null): val is number => {
    return typeof val === 'number' && !isNaN(val) && val !== null;
  };

  const hasUpdatedBounds =
    isValidNumber(rebuttal.updated_base) ||
    isValidNumber(rebuttal.updated_low) ||
    isValidNumber(rebuttal.updated_high);

  const formatBound = (val?: number | null) => {
    if (!isValidNumber(val)) return '—';
    if (Math.abs(val) > 0 && Math.abs(val) < 1) {
      return `${(val * 100).toFixed(1)}%`;
    }
    return Number.isInteger(val) ? val.toString() : val.toFixed(2);
  };

  return (
    <div className="ml-4 border-l-2 border-[#006A63]/50 pl-3 py-1 space-y-1.5">
      <div className="bg-white border border-[#E3BDBF] rounded-xl p-3 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-2 flex-wrap">
            <AgentAvatar agentId={rebuttal.agent} size="sm" variant="obsidian" />
            <span className="text-xs font-bold text-[#1E1415] font-title">{meta.name}</span>
            <span className="text-[10px] text-[#5B4041] font-mono">rebuttal:</span>
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border uppercase tracking-wider font-semibold flex items-center gap-1 ${stanceStyle}`}>
              <span className="material-symbols-outlined text-[12px]">{stanceIcon}</span>
              <span>{rebuttal.stance}</span>
            </span>
          </div>
          <span className="text-[10px] font-mono text-[#8F6F70] tabular-nums">{timestamp}</span>
        </div>

        {/* Parameter Tag */}
        {rebuttal.parameter && (
          <div className="mb-2">
            <span className="text-[10px] font-mono bg-[#FFF8F7] px-2 py-0.5 rounded-full border border-[#E3BDBF] text-[#006A63] font-semibold">
              parameter: {rebuttal.parameter}
            </span>
          </div>
        )}

        {/* Rationale */}
        {rebuttal.rationale && (
          <p className="text-xs text-[#1E1415] leading-relaxed font-body mb-2">
            {rebuttal.rationale}
          </p>
        )}

        {/* Parameter bounds adjustment */}
        {hasUpdatedBounds && (
          <div className="flex items-center gap-2 text-[10px] font-mono bg-[#99EFE5]/35 px-2.5 py-1 rounded-md border border-[#006A63]/30 text-[#003733]">
            <span>Calibrated bounds:</span>
            <span className="font-bold tabular-nums">
              [{formatBound(rebuttal.updated_low)} &middot; {formatBound(rebuttal.updated_base)} &middot; {formatBound(rebuttal.updated_high)}]
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
