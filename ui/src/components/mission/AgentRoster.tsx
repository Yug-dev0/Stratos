import React from 'react';
import { AgentRosterState } from '../../orchestration/useOrchestrationModel';
import { getAgentMeta } from '../../orchestration/agentMeta';
import { AgentAvatar } from './AgentAvatar';

interface AgentRosterProps {
  agentStates: Record<string, AgentRosterState>;
  showBackup: boolean;
  backupState: AgentRosterState;
  onInspectAgent?: (agentId: string) => void;
  selectedSpecialists?: string[];
}

const ROSTER_ORDER = ['supervisor', 'cfo', 'growth', 'cto', 'customer', 'product', 'skeptic'];

export const AgentRoster: React.FC<AgentRosterProps> = ({
  agentStates,
  showBackup,
  backupState,
  onInspectAgent,
  selectedSpecialists
}) => {
  const totalAgents = showBackup ? 8 : 7;
  const activeSpecialists = selectedSpecialists && selectedSpecialists.length > 0
    ? selectedSpecialists
    : ['cfo', 'growth', 'cto', 'customer', 'product'];
  const activeCount = 2 + activeSpecialists.length + (showBackup ? 1 : 0);

  return (
    <div className="flex flex-col h-full bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl overflow-hidden shadow-sm">
      {/* Roster Header */}
      <div className="px-4 py-2.5 border-b border-[#E3BDBF] bg-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#95002A]" />
          <span className="text-[11px] font-bold text-[#1E1415] tracking-wider font-mono uppercase">
            Executive Roster
          </span>
          <span className="text-[10px] text-[#5B4041] font-mono tabular-nums">
            ({activeCount}/{totalAgents})
          </span>
        </div>
        <span className="text-[9px] font-mono text-[#003733] bg-[#99EFE5] px-2 py-0.5 rounded-full uppercase tracking-wider font-semibold">
          Autonomous
        </span>
      </div>

      {/* Roster List Scroll */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-2">
        {ROSTER_ORDER.map((agentId) => {
          const agent = agentStates[agentId];
          if (!agent) return null;
          const meta = getAgentMeta(agentId);
          const isSpecialist = ['cfo', 'growth', 'cto', 'customer', 'product'].includes(agentId);
          const isExcluded = isSpecialist && !activeSpecialists.includes(agentId);

          return (
            <AgentCard
              key={agentId}
              agent={agent}
              meta={meta}
              isExcluded={isExcluded}
              onClick={() => onInspectAgent && onInspectAgent(agentId)}
            />
          );
        })}

        {/* 8th Failover Backup Analyst if engaged */}
        {showBackup && (
          <div className="pt-1.5 border-t border-[#E3BDBF]">
            <AgentCard
              agent={backupState}
              meta={getAgentMeta('backup')}
              isBackup
              onClick={() => onInspectAgent && onInspectAgent('backup')}
            />
          </div>
        )}
      </div>
    </div>
  );
};

interface AgentCardProps {
  agent: AgentRosterState;
  meta: ReturnType<typeof getAgentMeta>;
  isBackup?: boolean;
  isExcluded?: boolean;
  onClick?: () => void;
}

const AgentCard: React.FC<AgentCardProps> = ({
  agent,
  meta,
  isBackup = false,
  isExcluded = false,
  onClick
}) => {
  const { status, currentTool, elapsedSeconds, recommendation, confidence, attempts, directive } = agent;

  let haloClass = isExcluded ? 'border-[#E3BDBF] bg-[#FFF8F7] opacity-55' : 'border-[#E3BDBF] bg-[#FFF0F0]';
  let badgeText = isExcluded ? 'Excluded' : 'Standby';
  let badgeColor = isExcluded
    ? 'text-[#8F6F70] bg-[#FFF8F7] border-[#E3BDBF]'
    : 'text-[#5B4041] bg-[#FFF0F0] border-[#E3BDBF]';

  if (!isExcluded) {
    if (status === 'working') {
      haloClass = 'border-[#95002A] shadow-sm bg-[#FFF0F0]';
      badgeText = 'Working';
      badgeColor = 'text-white bg-[#95002A] border-[#95002A]';
    } else if (status === 'retrying') {
      haloClass = 'border-[#B45309] bg-amber-50';
      badgeText = `Retry ${attempts}/3`;
      badgeColor = 'text-[#B45309] bg-amber-50 border-amber-300';
    } else if (status === 'failed') {
      haloClass = 'border-[#BA1A1A] bg-[#FFDAD6]';
      badgeText = 'Fault';
      badgeColor = 'text-[#93000A] bg-[#FFDAD6] border-[#BA1A1A]/40';
    } else if (status === 'backup') {
      haloClass = 'border-[#006A63] bg-[#99EFE5]/40';
      badgeText = 'Backup';
      badgeColor = 'text-[#003733] bg-[#99EFE5] border-[#006A63]/30';
    } else if (status === 'done') {
      haloClass = 'border-[#006A63] bg-[#99EFE5]/30';
      badgeText = 'Verified';
      badgeColor = 'text-[#003733] bg-[#99EFE5] border-[#006A63]/20';
    }
  }

  const confidencePct = confidence !== undefined ? Math.round(confidence * 100) : undefined;

  return (
    <div
      onClick={onClick}
      className={`group relative p-2.5 rounded-lg border transition-colors duration-150 cursor-pointer overflow-hidden ${
        isBackup
          ? 'bg-[#99EFE5]/20 border-[#006A63]/40 hover:border-[#006A63]'
          : isExcluded
          ? 'bg-[#FFF8F7] border-[#E3BDBF] opacity-60'
          : 'bg-white border-[#E3BDBF] hover:border-[#95002A] hover:shadow-sm'
      }`}
    >
      {/* Left accent indicator */}
      {!isExcluded && (
        <div
          className="absolute left-0 top-2 bottom-2 w-[3px] rounded-r-full"
          style={{ backgroundColor: status === 'done' ? '#006A63' : '#95002A' }}
        />
      )}

      <div className="flex items-start gap-2.5 pl-1.5">
        {/* Avatar with dynamic halo */}
        <div className="relative shrink-0">
          <div className={`rounded-full p-0.5 border-2 transition-all ${haloClass}`}>
            <AgentAvatar
              agentId={agent.id}
              size="md"
              variant={status === 'done' || status === 'backup' ? 'teal' : status === 'working' || status === 'failed' || status === 'retrying' ? 'crimson' : 'obsidian'}
            />
          </div>
          {status === 'done' && (
            <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full bg-[#006A63] border border-white flex items-center justify-center text-white">
              <span className="material-symbols-outlined text-[9px] font-bold">check</span>
            </div>
          )}
          {status === 'working' && (
            <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-[#95002A] animate-ping opacity-75" />
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-1.5 mb-0.5">
            <span className="text-xs font-bold text-[#1E1415] truncate font-title">{agent.name}</span>
            <span className={`text-[9px] font-mono px-2 py-0.2 rounded-full border uppercase font-semibold shrink-0 ${badgeColor}`}>
              {badgeText}
            </span>
          </div>

          <div className="text-[10px] text-[#5B4041] font-body truncate mb-1">
            {agent.role}
          </div>

          {status === 'working' && (
            <div className="flex items-center justify-between text-[10px] font-mono bg-[#FFF0F0] px-2 py-0.5 rounded-md border border-[#E3BDBF] text-[#95002A]">
              <span className="truncate max-w-[130px] flex items-center gap-1.5">
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#95002A] animate-spin" />
                {currentTool}()
              </span>
              <span className="text-[#95002A] font-bold shrink-0 tabular-nums">{elapsedSeconds}s</span>
            </div>
          )}

          {status === 'retrying' && (
            <div className="text-[10px] font-mono text-[#B45309] bg-amber-50 px-2 py-0.5 rounded-md border border-amber-300">
              Recovering: attempt {attempts} of 3...
            </div>
          )}

          {status === 'failed' && (
            <div className="text-[10px] font-mono text-[#93000A] bg-[#FFDAD6] px-2 py-0.5 rounded-md border border-[#BA1A1A]/30">
              Process crash &middot; Failover armed
            </div>
          )}

          {status === 'done' && (
            <div className="space-y-1 pt-0.5">
              <div className="flex items-center justify-between text-[9px] font-mono">
                <span className="text-[#5B4041] uppercase truncate max-w-[125px]">
                  {recommendation ? recommendation.replace(/_/g, ' ') : 'Analyzed'}
                </span>
                <div className="flex items-center gap-1.5">
                  {confidencePct !== undefined && (
                    <span className="text-[#006A63] font-bold tabular-nums">{confidencePct}%</span>
                  )}
                  <span className="text-[#8F6F70] group-hover:text-[#95002A] transition hidden sm:inline font-semibold">
                    Inspect &rarr;
                  </span>
                </div>
              </div>
              {confidencePct !== undefined && (
                <div className="w-full h-1.5 bg-[#FFF0F0] rounded-full overflow-hidden border border-[#E3BDBF]">
                  <div
                    className="h-full bg-[#006A63] rounded-full"
                    style={{ width: `${confidencePct}%` }}
                  />
                </div>
              )}
            </div>
          )}

          {isExcluded && (
            <div className="text-[10px] font-mono text-[#8F6F70] italic">
              Excluded from active DAG
            </div>
          )}

          {!isExcluded && status === 'standby' && (
            <div className="text-[10px] font-mono text-[#8F6F70]">
              Awaiting dispatch
            </div>
          )}

          {directive && !isExcluded && (
            <div className="mt-1.5 text-[9.5px] font-body text-[#1E1415] bg-[#FFF0F0] border border-[#E3BDBF] rounded-md px-2 py-1 leading-snug">
              <span className="font-semibold text-[#95002A] font-mono text-[8.5px] uppercase tracking-wider block">Directive</span>
              {directive}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
