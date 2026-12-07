import React, { useState, useEffect } from 'react';

interface SealedCardProps {
  sealed?: {
    decisionId: string;
    recommendation: string;
    verificationHash?: string;
  };
  timestamp: string;
  onOpenReport: () => void;
}

export const SealedCard: React.FC<SealedCardProps> = ({
  sealed,
  timestamp,
  onOpenReport
}) => {
  const [showPrompt, setShowPrompt] = useState(false);
  const hash = sealed?.verificationHash ?? '7f9a12c8...d3e4b891';
  const rec = sealed?.recommendation ?? 'Proceed with limits';

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowPrompt(true);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative overflow-hidden bg-[#1E1415] text-[#FFF8F7] border border-[#5B4041] rounded-xl p-4 shadow-md space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-[#006A63] flex items-center justify-center text-white">
            <span className="material-symbols-outlined text-[16px]">verified</span>
          </div>
          <div>
            <div className="text-sm font-bold text-[#FFF8F7] flex items-center gap-2 flex-wrap font-title">
              <span>Decision Report Verified &amp; Sealed</span>
              <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-[#99EFE5] text-[#003733] uppercase font-bold">
                Ready for Sign-Off
              </span>
            </div>
            <div className="text-[10px] text-[#E3BDBF] font-mono">
              10-Section Board-Ready Executive Intelligence Package
            </div>
          </div>
        </div>
        <span className="text-[10px] font-mono text-[#AA888A] tabular-nums">{timestamp}</span>
      </div>

      {/* Verification SHA-256 and Executive Summary */}
      <div className="bg-[#271718] rounded-lg p-3 border border-[#5B4041] space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#E3BDBF] font-mono text-[11px]">Consensus Recommendation:</span>
          <span className="font-bold text-[#80D5CB] uppercase tracking-wide px-2.5 py-0.5 rounded-full bg-[#00504A] text-[10px] font-mono">
            {rec}
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] font-mono pt-1.5 border-t border-[#5B4041]">
          <span className="text-[#AA888A]">Cryptographic Seal (SHA-256):</span>
          <span className="text-[#FFF8F7] font-bold bg-[#180A0B] px-2.5 py-0.5 rounded-full border border-[#5B4041] tabular-nums">
            {hash.length > 24 ? `${hash.slice(0, 16)}...${hash.slice(-8)}` : hash}
          </span>
        </div>
      </div>

      {/* Action CTA */}
      <div className="pt-0.5 flex flex-col items-stretch gap-2">
        <button
          onClick={onOpenReport}
          className="w-full flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#95002A] hover:bg-[#BE123C] text-white font-semibold text-xs shadow-sm transition-all cursor-pointer group font-label"
        >
          <span>Open Decision Report</span>
          <span className="group-hover:translate-x-1 transition-transform">&rarr;</span>
        </button>

        {showPrompt && (
          <div className="text-[11px] text-center font-mono text-[#E3BDBF]">
            Click above to review executive synthesis, sensitivity tornado, and sign-off gate &darr;
          </div>
        )}
      </div>
    </div>
  );
};
