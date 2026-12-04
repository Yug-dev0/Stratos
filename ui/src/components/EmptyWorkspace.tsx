import React from 'react';
import { VentureTwinLogo } from './auth/VentureTwinLogo';

interface EmptyWorkspaceProps {
  onConnectData: () => void;
  onQuickSimulate?: () => void;
}

export const EmptyWorkspace: React.FC<EmptyWorkspaceProps> = ({
  onConnectData,
  onQuickSimulate
}) => {
  return (
    <div className="min-h-[calc(100vh-140px)] w-full flex flex-col items-center justify-center p-6 select-none relative overflow-hidden">
      <div className="relative z-10 flex flex-col items-center text-center max-w-2xl mx-auto">
        <VentureTwinLogo size="hero" glow={true} pulsing={false} showText={false} />

        <div className="mt-5 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FFF0F0] border border-[#E3BDBF] text-[11px] font-mono text-[#5B4041] uppercase tracking-wider">
          <span className="w-2 h-2 rounded-full bg-[#006A63]" />
          <span>Operational Digital Twin</span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1E1415] mt-3 font-display">
          Stratos Executive Cockpit
        </h1>
        <p className="text-xs sm:text-sm text-[#5B4041] font-body mt-2 max-w-lg leading-relaxed">
          Stress-test pricing, growth, and infrastructure decisions across an adversarial AI executive board backed by deterministic SaaS simulations.
        </p>

        {/* 3-Step Workflow Cards */}
        <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-3.5 mt-7 text-left">
          <div className="p-4 rounded-xl bg-[#FFF8F7] border border-[#E3BDBF] hover:border-[#95002A] transition shadow-sm">
            <div className="text-[10px] font-mono text-[#95002A] font-bold uppercase tracking-wider mb-1">01 · Context</div>
            <div className="text-sm font-semibold text-[#1E1415] font-title">Onboard Telemetry</div>
            <p className="text-xs text-[#5B4041] mt-1 leading-relaxed">
              Upload Markdown memos, scrape your site, or load the calibrated baseline.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FFF8F7] border border-[#E3BDBF] hover:border-[#006A63] transition shadow-sm">
            <div className="text-[10px] font-mono text-[#006A63] font-bold uppercase tracking-wider mb-1">02 · Swarm DAG</div>
            <div className="text-sm font-semibold text-[#1E1415] font-title">Debate &amp; Simulate</div>
            <p className="text-xs text-[#5B4041] mt-1 leading-relaxed">
              Specialists propose bounds; Skeptic audits; Python runs Monte Carlo outcomes.
            </p>
          </div>
          <div className="p-4 rounded-xl bg-[#FFF8F7] border border-[#E3BDBF] hover:border-[#006A63] transition shadow-sm">
            <div className="text-[10px] font-mono text-[#006A63] font-bold uppercase tracking-wider mb-1">03 · Governance</div>
            <div className="text-sm font-semibold text-[#1E1415] font-title">Verify &amp; Sign Off</div>
            <p className="text-xs text-[#5B4041] mt-1 leading-relaxed">
              15 algorithmic checks validate math tie-outs before executive approval.
            </p>
          </div>
        </div>

        {/* Spec Strip */}
        <div className="w-full max-w-md mt-6 space-y-1.5 text-xs font-mono text-[#5B4041]">
          <div className="flex items-center justify-between py-2 border-b border-[#E3BDBF]">
            <span>Telemetry Status</span>
            <span className="text-[#95002A] font-semibold flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-[#95002A]" />
              <span>Awaiting Company Data</span>
            </span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#E3BDBF]">
            <span>Executive Board</span>
            <span className="text-[#1E1415] font-semibold">5 Specialists + 1 Skeptic + Backup</span>
          </div>
          <div className="flex items-center justify-between py-2 border-b border-[#E3BDBF]">
            <span>Verification Gate</span>
            <span className="text-[#006A63] font-semibold">15 Algorithmic Invariant Audits</span>
          </div>
        </div>

        {/* Primary & Secondary Actions */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onConnectData}
            className="px-6 py-2.5 bg-[#95002A] hover:bg-[#BE123C] text-white rounded-full text-xs font-semibold transition-all shadow-sm flex items-center gap-2 cursor-pointer font-label"
            title="Connect company telemetry to populate executive digital twin"
          >
            <span className="material-symbols-outlined text-[16px]">add</span>
            <span>Connect Company Data</span>
          </button>

          {onQuickSimulate && (
            <button
              onClick={onQuickSimulate}
              className="px-5 py-2.5 bg-[#FFF8F7] hover:bg-[#FFF0F0] text-[#1E1415] border border-[#E3BDBF] hover:border-[#95002A] rounded-full text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer font-label"
              title="Auto-connect NimbusDesk baseline and launch a sample simulation"
            >
              <span className="material-symbols-outlined text-[16px] text-[#95002A]">play_arrow</span>
              <span>Quick Start with Baseline</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
