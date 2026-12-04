import React, { useState } from 'react';
import { getAgentMeta } from '../orchestration/agentMeta';
import { AgentAvatar } from './mission/AgentAvatar';

export interface StagedFault {
  agent: string;
  mode: string;
  persist: boolean;
  fail_attempts: number;
}

interface Props {
  onInject: (agent: string, mode: string, persist?: boolean, failAttempts?: number) => Promise<void> | void;
  stagedFault: StagedFault | null;
  onSetStagedFault: (fault: StagedFault | null) => void;
  workflowStatus: string;
  embedded?: boolean;
}

export const FailureInjector: React.FC<Props> = ({
  onInject,
  stagedFault,
  onSetStagedFault,
  workflowStatus,
  embedded = false
}) => {
  const [agent, setAgent] = useState('growth');
  const [actionType, setActionType] = useState('transient_exception');
  const [injectedMsg, setInjectedMsg] = useState<string | null>(null);
  const [injectError, setInjectError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isRunning = workflowStatus === 'running';

  const getActionParams = () => {
    switch (actionType) {
      case 'transient_exception':
        return { mode: 'exception', persist: false, failAttempts: 1, label: 'transient crash' };
      case 'transient_timeout':
        return { mode: 'timeout', persist: false, failAttempts: 1, label: 'transient timeout' };
      case 'transient_bad_output':
        return { mode: 'bad_output', persist: false, failAttempts: 1, label: 'transient schema corruption' };
      case 'fatal_exception':
        return { mode: 'exception', persist: true, failAttempts: 3, label: 'fatal crash (backup failover)' };
      case 'heal':
        return { mode: 'heal', persist: false, failAttempts: 0, label: 'restore primary agent' };
      default:
        return { mode: 'exception', persist: false, failAttempts: 1, label: 'transient crash' };
    }
  };

  const handleAction = async () => {
    setInjectError(null);
    const { mode, persist, failAttempts } = getActionParams();

    if (isRunning || mode === 'heal') {
      setIsSubmitting(true);
      try {
        await onInject(agent, mode, persist, failAttempts);
        if (mode === 'heal') {
          setInjectedMsg(`Agent restored: ${agent.toUpperCase()} has been re-injected with clean primary analysis.`);
        } else {
          const detail = persist ? 'persistent failure (backup failover)' : '1 attempt (autonomous retry)';
          setInjectedMsg(`Live fault injected: ${agent.toUpperCase()} will suffer ${mode} (${detail}).`);
        }
        setTimeout(() => setInjectedMsg(null), 5000);
      } catch (err: any) {
        setInjectError(err?.message || 'Failed to execute agent action');
        setTimeout(() => setInjectError(null), 6000);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      onSetStagedFault({
        agent,
        mode,
        persist,
        fail_attempts: failAttempts
      });
      const detail = persist ? 'persistent failure' : `${failAttempts} attempt(s)`;
      setInjectedMsg(`Armed for next run: ${agent.toUpperCase()} will suffer ${mode} (${detail}).`);
      setTimeout(() => setInjectedMsg(null), 5000);
    }
  };

  const isHeal = actionType === 'heal';
  const targetMeta = getAgentMeta(agent);

  const containerClass = embedded
    ? 'space-y-3.5'
    : 'bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-5 shadow-sm space-y-3.5';

  return (
    <div className={containerClass}>
      <div className="flex items-center justify-between pb-3 border-b border-[#E3BDBF]">
        <div>
          <h3 className="text-sm font-semibold text-[#1E1415] flex items-center gap-2 font-title">
            <span>Live Fault Injection &amp; Agent Recovery</span>
            {stagedFault && (
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase bg-[#FFDAD6] text-[#93000A] font-mono">
                Armed
              </span>
            )}
          </h3>
          <p className="text-xs text-[#5B4041] mt-0.5 font-body">
            Simulate agent crashes, verify exponential-backoff retries, or restore degraded specialists
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <div className="md:col-span-5">
          <label className="block text-[11px] font-semibold text-[#5B4041] mb-1.5 font-label">Target Agent</label>
          <div className="flex items-center gap-2">
            <select
              value={agent}
              onChange={(e) => setAgent(e.target.value)}
              className="flex-1 bg-white border border-[#E3BDBF] rounded-lg px-3 py-2 text-xs text-[#1E1415] focus:outline-none focus:border-[#95002A]"
            >
              <option value="growth">Growth (Acquisition)</option>
              <option value="cfo">CFO (Financials)</option>
              <option value="cto">CTO (Infrastructure)</option>
              <option value="customer">Customer (Retention)</option>
              <option value="product">Product (Packaging)</option>
              <option value="skeptic">Skeptic (Audit)</option>
            </select>
            <div className="flex items-center gap-1.5 bg-white px-2.5 py-1.5 rounded-lg border border-[#E3BDBF] shrink-0">
              <AgentAvatar agentId={agent} size="sm" variant="obsidian" />
              <span className="text-[11px] font-mono font-semibold text-[#1E1415]">{targetMeta.name}</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-4">
          <label className="block text-[11px] font-semibold text-[#5B4041] mb-1.5 font-label">Action &amp; Resilience Mode</label>
          <select
            value={actionType}
            onChange={(e) => setActionType(e.target.value)}
            className="w-full bg-white border border-[#E3BDBF] rounded-lg px-3 py-2 text-xs text-[#1E1415] focus:outline-none focus:border-[#95002A]"
          >
            <option value="transient_exception">Transient Crash (Retries &amp; Recovers)</option>
            <option value="transient_timeout">Transient Latency (Retries &amp; Recovers)</option>
            <option value="transient_bad_output">Schema Corruption (Retries &amp; Recovers)</option>
            <option value="fatal_exception">Fatal Crash (Backup Failover)</option>
            <option value="heal">Re-inject &amp; Restore Primary Agent</option>
          </select>
        </div>

        <div className="md:col-span-3 flex items-center gap-2">
          <button
            onClick={handleAction}
            disabled={isSubmitting}
            className={`w-full px-3.5 py-2 rounded-full text-xs font-semibold transition cursor-pointer font-label inline-flex items-center justify-center gap-1.5 ${
              isSubmitting
                ? 'opacity-50 cursor-not-allowed bg-[#FFF0F0] text-[#8F6F70] border border-[#E3BDBF]'
                : isHeal
                ? 'bg-[#006A63] hover:bg-[#00524B] text-white shadow-sm'
                : 'bg-[#95002A] hover:bg-[#BE123C] text-white shadow-sm'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">
              {isHeal ? 'shield' : 'bolt'}
            </span>
            <span>
              {isSubmitting
                ? 'Executing...'
                : isHeal
                ? 'Restore Agent'
                : isRunning
                ? 'Inject Mid-Run'
                : stagedFault
                ? 'Update Armed'
                : 'Arm Fault'}
            </span>
          </button>

          {stagedFault && !isRunning && !isHeal && (
            <button
              onClick={() => onSetStagedFault(null)}
              className="px-3 py-2 bg-white hover:bg-[#FFF0F0] text-[#5B4041] hover:text-[#1E1415] border border-[#E3BDBF] rounded-full text-xs transition cursor-pointer shrink-0 font-label"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Explanatory Context Guide */}
      <div className="p-3 rounded-lg bg-white border border-[#E3BDBF] text-[11px] text-[#5B4041] leading-relaxed">
        {actionType.startsWith('transient_') && (
          <span className="flex items-start gap-2">
            <span className="material-symbols-outlined text-[15px] text-[#95002A] mt-0.5">lightbulb</span>
            <span>
              <strong className="text-[#1E1415]">Transient Fault:</strong> Target agent fails 1 attempt, then autonomously recovers on retry. Its domain analysis is preserved (<code className="text-[10px] text-[#006A63] font-bold">Done (Retry 1)</code>).
            </span>
          </span>
        )}
        {actionType === 'fatal_exception' && (
          <span className="flex items-start gap-2 text-[#93000A]">
            <span className="material-symbols-outlined text-[15px] mt-0.5">warning</span>
            <span>
              <strong className="text-[#93000A]">Fatal Crash:</strong> Agent exhausts all 3 retry attempts. Supervisor initiates Tier 2 recovery, delegating synthesis to <span className="text-[#006A63] font-semibold">Backup Analyst</span> (<code className="text-[10px] text-[#006A63]">Recovered Backup</code>).
            </span>
          </span>
        )}
        {actionType === 'heal' && (
          <span className="flex items-start gap-2 text-[#003733]">
            <span className="material-symbols-outlined text-[15px] mt-0.5">shield</span>
            <span>
              <strong className="text-[#003733]">Re-inject Agent:</strong> Clears any fault or Backup Analyst fallback and re-executes clean primary analysis into the live graph and report.
            </span>
          </span>
        )}
      </div>

      {stagedFault && !isRunning && (
        <div className="p-2.5 bg-[#FFDAD6] border border-[#BA1A1A]/30 rounded-lg text-xs text-[#93000A] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[15px]">bolt</span>
            <span className="font-bold">Armed Chaos:</span>
            <span>
              Target <span className="font-mono uppercase font-bold">{stagedFault.agent}</span> will suffer{' '}
              <span className="font-mono font-semibold">{stagedFault.mode}</span> (
              {stagedFault.persist ? 'all attempts / persist' : `${stagedFault.fail_attempts} attempt(s)`}
              ).
            </span>
          </div>
          <span className="text-[11px] text-[#93000A]/80 hidden sm:inline">Triggers on next simulation</span>
        </div>
      )}

      {injectError && (
        <div className="p-2.5 bg-[#FFDAD6] border border-[#BA1A1A]/40 rounded-lg text-xs text-[#93000A] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[15px]">error</span>
            <span>{injectError}</span>
          </div>
          <button onClick={() => setInjectError(null)} className="text-[#93000A] font-bold ml-2 cursor-pointer">✕</button>
        </div>
      )}

      {injectedMsg && (
        <div className={`p-2.5 rounded-lg text-xs flex items-center gap-2 border ${
          isHeal
            ? 'bg-[#99EFE5] border-[#006A63]/30 text-[#003733]'
            : 'bg-[#FFDAD6] border-[#BA1A1A]/30 text-[#93000A]'
        }`}>
          <span className="material-symbols-outlined text-[15px]">
            {isHeal ? 'shield' : 'bolt'}
          </span>
          <span>{injectedMsg}</span>
        </div>
      )}
    </div>
  );
};
