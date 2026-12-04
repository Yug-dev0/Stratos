import React, { useState } from 'react';
import { EventItem, FindingItem, TaskItem } from '../../api';
import { useOrchestrationModel } from '../../orchestration/useOrchestrationModel';
import { PhaseStepper } from './PhaseStepper';
import { AgentRoster } from './AgentRoster';
import { OrchestrationGraph } from './OrchestrationGraph';
import { EventFeed } from '../EventFeed';
import { FailureInjector, StagedFault } from '../FailureInjectorModal';

export interface MissionControlProps {
  choreographedEvents: EventItem[];
  rawEvents: EventItem[];
  tasks: Record<string, TaskItem>;
  findings: FindingItem[];
  workflowStatus: string;
  playbackSpeed: 'cinematic' | 'instant';
  isChoreographing?: boolean;
  onTogglePlaybackSpeed: (speed: 'cinematic' | 'instant') => void;
  onSkipToReport: () => void;
  onOpenReport: () => void;
  onInspectFinding: (finding: FindingItem) => void;
  onInjectFault: (agent: string, mode: string, persist?: boolean, failAttempts?: number) => Promise<void> | void;
  stagedFault: StagedFault | null;
  onSetStagedFault: (fault: StagedFault | null) => void;
  model?: ReturnType<typeof useOrchestrationModel>;
}

export const MissionControl: React.FC<MissionControlProps> = ({
  choreographedEvents,
  rawEvents,
  tasks,
  findings,
  workflowStatus,
  playbackSpeed,
  isChoreographing = false,
  onTogglePlaybackSpeed,
  onSkipToReport,
  onInspectFinding,
  onInjectFault,
  stagedFault,
  onSetStagedFault,
  model: externalModel
}) => {
  const [controlTab, setControlTab] = useState<'chaos' | 'telemetry'>('chaos');
  const [isSplitView, setIsSplitView] = useState(false);

  const internalModel = useOrchestrationModel(choreographedEvents, tasks, findings, workflowStatus);
  const model = externalModel || internalModel;

  const isIdle = workflowStatus === 'idle';
  const isComplete = (workflowStatus === 'completed' || workflowStatus === 'degraded') && !isChoreographing;

  const handleInspectAgent = (agentId: string) => {
    const finding = findings.find((f) => (f.agent || '').toLowerCase() === agentId.toLowerCase());
    if (finding) {
      onInspectFinding(finding);
    }
  };

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* 1. Top Phase Stepper & Live Narration Ticker */}
      <PhaseStepper
        currentPhase={model.phase}
        narration={model.narration}
        activeAgentsCount={model.activeAgentsCount}
        playbackSpeed={playbackSpeed}
        onTogglePlaybackSpeed={onTogglePlaybackSpeed}
        onSkipToReport={onSkipToReport}
        isComplete={isComplete}
      />

      {/* 2. Primary Canvas: Obsidian Flight-Deck Orchestration DAG Blueprint */}
      <div className="w-full min-h-[390px] lg:h-[430px]">
        <OrchestrationGraph
          tasks={tasks}
          findings={findings}
          nodeStatusOverrides={model.nodeStatusOverrides}
          completedNodeIds={model.completedNodeIds}
          activePackets={model.activePackets}
          onSelectFinding={onInspectFinding}
          isIdleStandby={isIdle}
          isChoreographing={isChoreographing}
          selectedSpecialists={model.selectedSpecialists}
        />
      </div>

      {/* 3. Bottom Row: Agent Roster (Left) + Chaos Fault Injector & Event Telemetry (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left Column: Agent Roster */}
        <div className="lg:col-span-5 xl:col-span-4 max-h-[420px] lg:h-[465px] lg:max-h-[465px]">
          <AgentRoster
            agentStates={model.agentStates}
            showBackup={model.showBackup}
            backupState={model.backupState}
            onInspectAgent={handleInspectAgent}
            selectedSpecialists={model.selectedSpecialists}
          />
        </div>

        {/* Right Column: Chaos Engine & Live Telemetry Stream */}
        <div className="lg:col-span-7 xl:col-span-8 min-h-[360px] lg:h-[465px] flex flex-col bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl overflow-hidden shadow-sm">
          {/* Header Bar with Mode Switcher & Armed Status */}
          <div className="px-4 py-2.5 bg-white border-b border-[#E3BDBF] flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => {
                  setIsSplitView(false);
                  setControlTab('chaos');
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold transition cursor-pointer ${
                  controlTab === 'chaos' && !isSplitView
                    ? 'bg-[#95002A] text-white shadow-sm'
                    : 'text-[#5B4041] hover:text-[#95002A] hover:bg-[#FFF0F0]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">bolt</span>
                <span>Fault Injection</span>
                {stagedFault && (
                  <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                )}
              </button>

              <button
                onClick={() => {
                  setIsSplitView(false);
                  setControlTab('telemetry');
                }}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono font-semibold transition cursor-pointer ${
                  controlTab === 'telemetry' && !isSplitView
                    ? 'bg-[#006A63] text-white shadow-sm'
                    : 'text-[#5B4041] hover:text-[#006A63] hover:bg-[#FFF0F0]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">terminal</span>
                <span>Event Stream</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold tabular-nums ${
                  controlTab === 'telemetry' && !isSplitView
                    ? 'bg-white/20 text-white'
                    : 'bg-[#FFF0F0] text-[#1E1415]'
                }`}>
                  {rawEvents.length}
                </span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              {stagedFault && (
                <span className="text-[9px] font-mono text-[#93000A] bg-[#FFDAD6] border border-[#BA1A1A]/30 px-2.5 py-0.5 rounded-full font-bold uppercase animate-pulse">
                  Armed: {stagedFault.agent}
                </span>
              )}
              <button
                onClick={() => setIsSplitView(!isSplitView)}
                className={`text-[10px] font-mono px-3 py-1 rounded-full border transition cursor-pointer font-semibold ${
                  isSplitView
                    ? 'bg-[#1E1415] text-white border-[#1E1415]'
                    : 'bg-white text-[#5B4041] border-[#E3BDBF] hover:text-[#1E1415] hover:bg-[#FFF0F0]'
                }`}
                title="Toggle split view to show Fault Injection and Event Telemetry simultaneously"
              >
                {isSplitView ? 'Tab View' : 'Split View'}
              </button>
            </div>
          </div>

          {/* Content Pane: Split view (both stacked) or Tabbed view */}
          {isSplitView ? (
            <div className="flex-1 flex flex-col overflow-y-auto divide-y divide-[#E3BDBF]">
              <div className="p-4 bg-[#FFF8F7]">
                <FailureInjector
                  onInject={onInjectFault}
                  stagedFault={stagedFault}
                  onSetStagedFault={onSetStagedFault}
                  workflowStatus={workflowStatus}
                  embedded={true}
                />
              </div>
              <div className="p-4 bg-[#FFF8F7] flex-1 min-h-[220px]">
                <EventFeed events={rawEvents} embedded={true} />
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 bg-[#FFF8F7]">
              {controlTab === 'chaos' ? (
                <FailureInjector
                  onInject={onInjectFault}
                  stagedFault={stagedFault}
                  onSetStagedFault={onSetStagedFault}
                  workflowStatus={workflowStatus}
                  embedded={true}
                />
              ) : (
                <EventFeed events={rawEvents} embedded={true} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
