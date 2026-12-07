import React from 'react';
import { FindingItem } from '../../../api';
import { getAgentMeta } from '../../../orchestration/agentMeta';
import { AgentAvatar } from '../AgentAvatar';
import { useTypewriter } from '../useTypewriter';

interface FindingBubbleProps {
  finding: FindingItem;
  agent: string;
  timestamp: string;
  isInstant?: boolean;
  onInspect?: () => void;
}

export const FindingBubble: React.FC<FindingBubbleProps> = ({
  finding,
  agent,
  timestamp,
  isInstant = false,
  onInspect
}) => {
  const meta = getAgentMeta(agent);
  const streamedClaim = useTypewriter(finding.claim, 14, isInstant);

  const rec = (finding.recommendation || '').toLowerCase();
  let recStyle = 'bg-[#FFF0F0] text-[#5B4041] border-[#E3BDBF]';
  let recLabel = finding.recommendation || 'Evaluated';

  if (rec.includes('proceed_with_limits') || rec.includes('limits')) {
    recStyle = 'bg-[#99EFE5] text-[#003733] border-[#006A63]/30';
    recLabel = 'Proceed with Limits';
  } else if (rec.includes('proceed')) {
    recStyle = 'bg-[#99EFE5] text-[#003733] border-[#006A63]/30';
    recLabel = 'Proceed';
  } else if (rec.includes('reject')) {
    recStyle = 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]/30';
    recLabel = 'Reject';
  } else if (rec.includes('needs_more_info') || rec.includes('info')) {
    recStyle = 'bg-amber-50 text-[#B45309] border-amber-300';
    recLabel = 'Needs More Info';
  }

  const confidencePct = Math.round((finding.confidence ?? 0.8) * 100);

  return (
    <div
      onClick={onInspect}
      className="group relative bg-white hover:bg-[#FFF8F7] border border-[#E3BDBF] hover:border-[#95002A] rounded-xl p-3.5 transition-all shadow-sm cursor-pointer"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <AgentAvatar agentId={finding.agent} size="sm" variant="obsidian" />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-[#1E1415] font-title">{meta.name}</span>
              <span className="text-[10px] text-[#5B4041] font-mono">({meta.role})</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-mono text-[#8F6F70] tabular-nums">{timestamp}</span>
        </div>
      </div>

      {/* Rec & Confidence bar */}
      <div className="flex items-center gap-2 mb-2.5 flex-wrap">
        <span className={`text-[10px] font-mono px-2.5 py-0.5 rounded-full border uppercase tracking-wider font-semibold ${recStyle}`}>
          {recLabel}
        </span>
        <div className="flex items-center gap-1.5 bg-[#FFF8F7] px-2 py-0.5 rounded-full border border-[#E3BDBF]">
          <span className="text-[10px] text-[#5B4041] font-mono">Conf:</span>
          <span className="text-[10px] font-mono font-bold text-[#006A63] tabular-nums">{confidencePct}%</span>
          <div className="w-10 h-1.5 bg-[#FFF0F0] rounded-full overflow-hidden ml-1 border border-[#E3BDBF]">
            <div
              className="h-full bg-[#006A63] rounded-full transition-all"
              style={{ width: `${confidencePct}%` }}
            />
          </div>
        </div>

        {finding.recovered_via_backup && (
          <span className="inline-flex items-center gap-1 text-[9px] font-mono px-2 py-0.5 rounded-full border border-[#006A63]/30 bg-[#99EFE5]/40 text-[#003733] font-semibold">
            <span className="material-symbols-outlined text-[12px]">shield</span>
            <span>Backup Telemetry</span>
          </span>
        )}
      </div>

      {/* Claim Body */}
      <p className="text-xs text-[#1E1415] leading-relaxed font-body mb-3">
        {streamedClaim}
      </p>

      {/* Key Assumptions Pills */}
      {finding.assumptions && finding.assumptions.length > 0 && (
        <div className="space-y-1 pt-2 border-t border-[#E3BDBF]">
          <div className="text-[10px] font-mono text-[#5B4041] uppercase tracking-wider mb-1 flex items-center justify-between">
            <span>Model Assumptions ({finding.assumptions.length})</span>
            <span className="text-[9px] text-[#8F6F70]">bounds [low - base - high]</span>
          </div>
          <div className="grid grid-cols-1 gap-1">
            {finding.assumptions.slice(0, 3).map((a, i) => {
              const prov = a.provenance || 'ai_assumption';
              const isVerified = prov === 'verified_data';
              const isResearch = prov === 'external_research';

              const badgeColor = isVerified
                ? 'border-[#006A63]/30 bg-[#99EFE5] text-[#003733]'
                : isResearch
                ? 'border-[#E3BDBF] bg-[#FFF0F0] text-[#95002A]'
                : 'border-amber-300 bg-amber-50 text-[#B45309]';

              return (
                <div
                  key={i}
                  className="flex items-center justify-between gap-1 text-[11px] font-mono bg-[#FFF8F7] px-2.5 py-1 rounded-md border border-[#E3BDBF]"
                >
                  <span className="text-[#1E1415] truncate font-mono text-[10px] max-w-[140px]" title={a.name}>
                    {a.name}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[#5B4041] text-[10px] tabular-nums">
                      [{a.low} &middot; <strong className="text-[#1E1415]">{a.base}</strong> &middot; {a.high}{a.unit ? ` ${a.unit}` : ''}]
                    </span>
                    <span className={`text-[8px] px-1.5 py-0.2 rounded-full border font-label uppercase font-semibold ${badgeColor}`}>
                      {prov.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              );
            })}
            {finding.assumptions.length > 3 && (
              <div className="text-[9px] text-[#95002A] font-mono text-right pt-0.5 font-semibold">
                +{finding.assumptions.length - 3} more assumptions &rarr;
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
