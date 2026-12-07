import React from 'react';
import { FindingItem } from '../../../api';
import { getAgentMeta } from '../../../orchestration/agentMeta';
import { AgentAvatar } from '../AgentAvatar';

interface SkepticChallengeProps {
  finding?: FindingItem;
  content?: string;
  timestamp: string;
}

export const SkepticChallenge: React.FC<SkepticChallengeProps> = ({
  finding,
  content,
  timestamp
}) => {
  const meta = getAgentMeta('skeptic');
  const claimText = content || finding?.claim || 'Audited peer assumptions for optimistic bias & provenance drift.';

  return (
    <div className="relative bg-white border-l-4 border-l-[#95002A] border border-[#E3BDBF] rounded-xl p-3.5 shadow-sm space-y-2.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AgentAvatar agentId="skeptic" size="sm" variant="crimson" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[#95002A] font-title">Skeptic Audit</span>
              <span className="text-[10px] text-[#5B4041] font-mono">({meta.role})</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#FFDAD6] text-[#93000A] font-semibold">
            Adversarial Challenge
          </span>
          <span className="text-[10px] font-mono text-[#8F6F70] tabular-nums">{timestamp}</span>
        </div>
      </div>

      {/* Audit Claim */}
      <div className="bg-[#FFF0F0] rounded-lg p-2.5 border border-[#E3BDBF]">
        <div className="flex items-start gap-2">
          <span className="material-symbols-outlined text-[#95002A] text-[16px] mt-0.5">warning</span>
          <p className="text-xs text-[#1E1415] leading-relaxed font-body font-medium">
            {claimText}
          </p>
        </div>
      </div>

      {/* Assumptions under challenge if present */}
      {finding?.assumptions && finding.assumptions.length > 0 && (
        <div className="space-y-1 pt-1">
          <div className="text-[10px] font-mono text-[#5B4041] uppercase tracking-wider">
            Challenged Domain Bounds
          </div>
          <div className="grid grid-cols-1 gap-1">
            {finding.assumptions.slice(0, 3).map((a, i) => (
              <div
                key={i}
                className="flex items-center justify-between text-[11px] font-mono bg-[#FFF8F7] px-2.5 py-1 rounded-md border border-[#E3BDBF]"
              >
                <span className="text-[#1E1415] text-[10px] truncate max-w-[140px]">{a.name}</span>
                <span className="text-[#95002A] font-semibold text-[10px] tabular-nums">
                  [{a.low} &middot; {a.base} &middot; {a.high}{a.unit ? ` ${a.unit}` : ''}]
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
