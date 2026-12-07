import React from 'react';
import { OrchestrationPhase } from '../../orchestration/useOrchestrationModel';

interface PhaseStepperProps {
  currentPhase: OrchestrationPhase;
  narration: string;
  activeAgentsCount: number;
  playbackSpeed?: 'cinematic' | 'instant';
  onTogglePlaybackSpeed?: (speed: 'cinematic' | 'instant') => void;
  onSkipToReport: () => void;
  isComplete: boolean;
}

interface StepMeta {
  key: OrchestrationPhase;
  label: string;
  num: number;
}

const PHASES: StepMeta[] = [
  { key: 'plan', label: 'Plan', num: 1 },
  { key: 'analyze', label: 'Analyze', num: 2 },
  { key: 'challenge', label: 'Challenge', num: 3 },
  { key: 'resolve', label: 'Resolve', num: 4 },
  { key: 'simulate', label: 'Simulate', num: 5 },
  { key: 'verify', label: 'Verify', num: 6 },
  { key: 'seal', label: 'Seal', num: 7 }
];

export const PhaseStepper: React.FC<PhaseStepperProps> = ({
  currentPhase,
  narration,
  activeAgentsCount,
  playbackSpeed,
  onTogglePlaybackSpeed,
  onSkipToReport,
  isComplete
}) => {
  const currentIdx = PHASES.findIndex((p) => p.key === currentPhase);
  const completedCount = isComplete ? PHASES.length : Math.max(0, currentIdx);
  const progressPct = Math.round((completedCount / PHASES.length) * 100);

  return (
    <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-3.5 shadow-sm space-y-2.5 relative overflow-hidden">
      {/* Continuous thin progress bar along top edge */}
      <div className="absolute inset-x-0 top-0 h-[3px] bg-[#FFF0F0]">
        <div
          className="h-full bg-gradient-to-r from-[#95002A] via-[#BE123C] to-[#006A63] transition-all duration-500"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Top Bar: Stepper & Controls */}
      <div className="flex items-center justify-between gap-3 flex-wrap pt-1">
        {/* 7-Step Stepper */}
        <div className="flex items-center gap-1 flex-wrap">
          {PHASES.map((step, idx) => {
            const isCompleted = isComplete || idx < currentIdx;
            const isCurrent = !isComplete && idx === currentIdx;

            return (
              <React.Fragment key={step.key}>
                <div
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono transition-all ${
                    isCurrent
                      ? 'bg-[#95002A] text-white shadow-sm font-semibold'
                      : isCompleted
                      ? 'bg-[#99EFE5] text-[#003733] font-semibold'
                      : 'bg-white border border-[#E3BDBF] text-[#8F6F70]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                      isCurrent
                        ? 'bg-white text-[#95002A]'
                        : isCompleted
                        ? 'bg-[#006A63] text-white'
                        : 'bg-[#FFF0F0] text-[#8F6F70]'
                    }`}
                  >
                    {isCompleted ? (
                      <span className="material-symbols-outlined text-[11px]">check</span>
                    ) : (
                      step.num
                    )}
                  </span>
                  <span>{step.label}</span>
                </div>

                {idx < PHASES.length - 1 && (
                  <span
                    className={`text-[11px] font-mono select-none ${
                      idx < currentIdx || isComplete ? 'text-[#006A63]' : 'text-[#E3BDBF]'
                    }`}
                  >
                    ›
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        {/* Right Controls: Active Agent Badge & Playback Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {onTogglePlaybackSpeed && playbackSpeed && (
            <div className="flex items-center bg-white p-0.5 rounded-full border border-[#E3BDBF] text-[10px] font-mono">
              <button
                type="button"
                onClick={() => onTogglePlaybackSpeed('cinematic')}
                title="Watch or replay wave-by-wave orchestration animation"
                className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                  playbackSpeed === 'cinematic'
                    ? 'bg-[#1E1415] text-white font-semibold'
                    : 'text-[#5B4041] hover:text-[#1E1415]'
                }`}
              >
                Cinematic
              </button>
              <button
                type="button"
                onClick={() => onTogglePlaybackSpeed('instant')}
                title="Skip wave animation and jump to sealed state"
                className={`px-2.5 py-0.5 rounded-full transition cursor-pointer ${
                  playbackSpeed === 'instant'
                    ? 'bg-[#95002A] text-white font-semibold'
                    : 'text-[#5B4041] hover:text-[#1E1415]'
                }`}
              >
                Instant
              </button>
            </div>
          )}

          {/* Active Agents Badge */}
          <div className="flex items-center gap-1.5 bg-white px-2.5 py-1 rounded-full border border-[#E3BDBF] text-[11px] font-mono">
            <span
              className={`w-2 h-2 rounded-full ${
                activeAgentsCount > 0 ? 'bg-[#006A63] animate-ping' : 'bg-[#8F6F70]'
              }`}
            />
            <span className="text-[#5B4041]">Agents:</span>
            <span className="font-bold text-[#006A63] tabular-nums">{activeAgentsCount}/7</span>
          </div>

          {/* Skip to Report Button */}
          {!isComplete && (
            <button
              onClick={onSkipToReport}
              className="px-3 py-1 rounded-full bg-white hover:bg-[#FFF0F0] border border-[#E3BDBF] hover:border-[#95002A] text-[11px] font-mono text-[#1E1415] transition-all cursor-pointer font-semibold"
              title="Skip choreography animation and view complete findings"
            >
              Skip &rarr;
            </button>
          )}
        </div>
      </div>

      {/* High-Contrast Obsidian Narration Strip */}
      <div className="flex items-center justify-between gap-3 px-3.5 py-2 bg-[#1E1415] rounded-lg text-xs font-mono text-[#FFF8F7]">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="text-[#67001B] bg-[#FFB2B7] font-bold shrink-0 text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full">
            Supervisor
          </span>
          <span className="text-[#FFF8F7] truncate font-body text-xs">{narration}</span>
        </div>
        <span className="text-[10px] text-[#80D5CB] shrink-0 hidden sm:inline tabular-nums font-bold">
          {progressPct}%
        </span>
      </div>
    </div>
  );
};
