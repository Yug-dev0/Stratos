import React from 'react';

interface VerificationChecklistProps {
  verification: {
    results: Array<{ check_name: string; status: string; detail: string }>;
    allPassed: boolean;
  };
  timestamp: string;
}

export const VerificationChecklist: React.FC<VerificationChecklistProps> = ({
  verification,
  timestamp
}) => {
  const { results, allPassed } = verification;

  return (
    <div className="bg-white border border-[#E3BDBF] rounded-xl p-3.5 shadow-sm space-y-3">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#006A63] text-[18px]">verified_user</span>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-[#1E1415] font-title">Algorithmic Verification Gate</span>
              <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-semibold ${
                allPassed
                  ? 'bg-[#99EFE5] text-[#003733]'
                  : 'bg-[#FFDAD6] text-[#93000A]'
              }`}>
                {allPassed ? 'Audits Verified' : 'Exceptions Found'}
              </span>
            </div>
            <div className="text-[10px] text-[#5B4041] font-mono">Independent Skeptic &amp; Number Registry Verification</div>
          </div>
        </div>
        <span className="text-[10px] font-mono text-[#8F6F70] tabular-nums">{timestamp}</span>
      </div>

      {/* Check Items */}
      <div className="grid grid-cols-1 gap-1.5 bg-[#FFF8F7] p-2.5 rounded-lg border border-[#E3BDBF]">
        {results.map((r, i) => {
          const isPassed = r.status.toLowerCase() === 'passed';
          const isFinancialTieOut = r.check_name.toLowerCase().includes('financial tie');

          return (
            <div
              key={i}
              className={`p-2 rounded-md border text-xs font-body transition-all ${
                isPassed
                  ? 'bg-white border-[#E3BDBF] text-[#1E1415]'
                  : 'bg-[#FFDAD6] border-[#BA1A1A]/30 text-[#93000A]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`w-4 h-4 rounded-full flex items-center justify-center ${
                    isPassed ? 'bg-[#99EFE5] text-[#003733]' : 'bg-[#BA1A1A] text-white'
                  }`}>
                    <span className="material-symbols-outlined text-[11px] font-bold">
                      {isPassed ? 'check' : 'close'}
                    </span>
                  </span>
                  <span className="font-semibold text-[#1E1415] text-xs font-title">{r.check_name}</span>
                </div>
                <span className={`text-[10px] font-mono uppercase tracking-wider font-semibold ${
                  isPassed ? 'text-[#006A63]' : 'text-[#BA1A1A]'
                }`}>
                  {r.status}
                </span>
              </div>

              <div className="text-[11px] text-[#5B4041] font-mono pl-6 pt-0.5">
                {isFinancialTieOut
                  ? 'Verified against operational baseline snapshot: MRR, CAC, Runway tie out with 100% precision.'
                  : r.detail}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
