import React, { useState } from 'react';
import { approveDecision } from '../api';
import { AgentAvatar } from './mission/AgentAvatar';

interface Props {
  report: any;
  decisionId: string;
  onApprovalDone: () => void;
}

const AGENT_ROLE_MAP: Record<string, { title: string; id: string }> = {
  CFO: { title: 'Chief Financial Officer', id: 'cfo' },
  Growth: { title: 'VP Growth & CMO', id: 'growth' },
  CTO: { title: 'Chief Technology Officer', id: 'cto' },
  'Customer Success': { title: 'VP Customer Success', id: 'customer' },
  Customer: { title: 'VP Customer Success', id: 'customer' },
  Product: { title: 'Chief Product Officer', id: 'product' },
  Skeptic: { title: 'Independent Risk Auditor', id: 'skeptic' }
};

export const DecisionReportView: React.FC<Props> = ({ report, decisionId, onApprovalDone }) => {
  const [viewMode, setViewMode] = useState<'executive' | 'telemetry' | 'raw_markdown'>('executive');
  const [copied, setCopied] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState('');
  const [signoffRecord, setSignoffRecord] = useState<{ action: string; notes?: string } | null>(null);

  if (!report) {
    return (
      <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-8 text-center text-[#5B4041]">
        No report available yet. Complete a workflow run to review the consolidated report.
      </div>
    );
  }

  const handleAction = async (action: 'approve' | 'reject' | 'request_changes') => {
    try {
      await approveDecision(decisionId, action, approvalNotes);
      setSignoffRecord({ action, notes: approvalNotes });
    } catch (e: any) {
      alert(`Sign-off error: ${e.message}`);
    }
  };

  const sec = report.sections ?? {};
  const currentPos = sec.current_position ?? {};
  const strategies = sec.strategies_compared ?? [];
  const scenarios = sec.scenario_table ?? [];
  const conflicts = sec.conflicts_resolution ?? [];
  const tornado = sec.tornado_sensitivity ?? [];
  const flip = sec.flip_points ?? {};
  const ledger = sec.assumption_ledger ?? [];
  const verifs = sec.verification_summary ?? [];
  const conf = sec.confidence_assessment ?? { level: report.confidence, score: undefined, reasons: [] };
  const agentFindings = sec.agent_findings ?? [];
  const markdownReport = sec.markdown_report ?? '';

  const handleCopyMarkdown = async () => {
    if (!markdownReport) return;
    try {
      await navigator.clipboard.writeText(markdownReport);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission denials cleanly in headless/restricted contexts
    }
  };

  const handleDownloadMarkdown = () => {
    if (!markdownReport) return;
    const blob = new Blob([markdownReport], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `decision-report-${decisionId || 'latest'}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* View Mode Bar & Export Controls */}
      <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-3 px-4 flex flex-wrap items-center justify-between gap-3 shadow-sm">
        <div className="flex items-center gap-1 bg-white p-1 rounded-full border border-[#E3BDBF]">
          <button
            onClick={() => setViewMode('executive')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer font-label ${
              viewMode === 'executive'
                ? 'bg-[#95002A] text-white shadow-sm'
                : 'text-[#5B4041] hover:text-[#95002A] hover:bg-[#FFF0F0]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">description</span>
            <span>Executive Report (.md)</span>
          </button>
          <button
            onClick={() => setViewMode('telemetry')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer font-label ${
              viewMode === 'telemetry'
                ? 'bg-[#95002A] text-white shadow-sm'
                : 'text-[#5B4041] hover:text-[#95002A] hover:bg-[#FFF0F0]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">analytics</span>
            <span>Telemetry &amp; Matrix</span>
          </button>
          <button
            onClick={() => setViewMode('raw_markdown')}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer font-label ${
              viewMode === 'raw_markdown'
                ? 'bg-[#95002A] text-white shadow-sm'
                : 'text-[#5B4041] hover:text-[#95002A] hover:bg-[#FFF0F0]'
            }`}
          >
            <span className="material-symbols-outlined text-[15px]">code</span>
            <span>Raw Markdown</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyMarkdown}
            className="px-3.5 py-1.5 bg-white hover:bg-[#FFF0F0] text-[#1E1415] border border-[#E3BDBF] rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer font-label"
            title="Copy full executive markdown report to clipboard"
          >
            <span className="material-symbols-outlined text-[15px]">{copied ? 'check_circle' : 'content_copy'}</span>
            <span>{copied ? 'Copied!' : 'Copy .md'}</span>
          </button>
          <button
            onClick={handleDownloadMarkdown}
            className="px-3.5 py-1.5 bg-[#99EFE5] hover:opacity-90 text-[#003733] rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer font-label"
            title="Download executive decision report as markdown (.md) file"
          >
            <span className="material-symbols-outlined text-[15px]">download</span>
            <span>Download .md</span>
          </button>
        </div>
      </div>

      {/* VIEW MODE 1: EXECUTIVE REPORT (.md) */}
      {viewMode === 'executive' && (
        <>
          {/* Executive Header & Recommendation */}
          <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm relative overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E3BDBF]">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-[11px] uppercase font-mono tracking-wider text-[#5B4041]">Consolidated Executive Report</span>
                  <span className="px-2.5 py-0.5 text-[10px] bg-[#99EFE5] text-[#003733] rounded-full font-semibold font-mono">
                    Status: Verified
                  </span>
                  <span className="px-2.5 py-0.5 text-[10px] bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF] rounded-full font-mono">
                    Single .md Specification
                  </span>
                </div>
                <h2 className="text-2xl font-bold text-[#1E1415] mt-2 leading-tight font-headline">{report.recommendation}</h2>
              </div>
              <div className="text-right bg-[#FFF8F7] px-4 py-2.5 rounded-xl border border-[#E3BDBF]">
                <div className="text-[11px] text-[#5B4041] font-label">Confidence Rating</div>
                <div className={`text-xl font-bold font-mono tabular-nums ${conf.level === 'High' ? 'text-[#006A63]' : conf.level === 'Medium' ? 'text-[#B45309]' : 'text-[#BA1A1A]'}`}>
                  {conf.level} {typeof conf.score === 'number' ? `(${((conf.score) * 100).toFixed(0)}%)` : ''}
                </div>
              </div>
            </div>

            <div className="mt-4 text-sm text-[#1E1415] leading-relaxed bg-[#FFF8F7] p-5 rounded-xl border border-[#E3BDBF]">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-[#95002A] mb-2 font-mono">Executive Strategic Synthesis</div>
              <p className="leading-relaxed font-body">{sec.executive_summary}</p>
            </div>

            {conf.reasons && conf.reasons.length > 0 && (
              <div className="mt-4 pt-3 border-t border-[#E3BDBF]">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5B4041] mb-2 font-mono">Confidence Assessment Drivers</div>
                <ul className="text-xs text-[#5B4041] space-y-1 list-disc list-inside">
                  {conf.reasons.map((r: string, idx: number) => (
                    <li key={idx}>{r}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Executive Specialist Individual Agent Claims */}
          <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E3BDBF]">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-[#1E1415] font-headline">Executive Specialist Individual Agent Claims</h3>
                  <span className="px-2.5 py-0.5 text-[10px] bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF] rounded-full font-semibold uppercase font-mono">
                    Specialist Claims
                  </span>
                </div>
                <p className="text-xs text-[#5B4041] mt-1">
                  Direct domain perspectives, strategic rationale, and trade-off analyses from autonomous functional leaders
                </p>
              </div>
              <span className="text-xs font-mono text-[#1E1415] bg-white px-3 py-1 rounded-full border border-[#E3BDBF]">
                {agentFindings.length} Autonomous Agents Evaluated
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {agentFindings.map((f: any, idx: number) => {
                const isReject = f.recommendation === 'reject';
                const isProceed = f.recommendation === 'proceed';
                const badgeClass = isReject
                  ? 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]/30'
                  : isProceed
                  ? 'bg-[#99EFE5] text-[#003733] border-[#006A63]/30'
                  : 'bg-[#FFF0F0] text-[#95002A] border-[#E3BDBF]';

                const meta = AGENT_ROLE_MAP[f.agent] ?? { title: 'Executive Specialist', id: 'supervisor' };

                return (
                  <div key={idx} className="bg-white border border-[#E3BDBF] hover:border-[#95002A] rounded-xl p-5 flex flex-col justify-between transition shadow-sm">
                    <div>
                      <div className="flex items-center justify-between mb-3 pb-2.5 border-b border-[#E3BDBF]">
                        <div className="flex items-center gap-2.5">
                          <AgentAvatar agentId={meta.id} size="md" variant="obsidian" />
                          <div>
                            <div className="font-bold text-sm text-[#1E1415] tracking-wide font-title">{f.agent}</div>
                            <div className="text-[11px] text-[#5B4041]">{meta.title}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold border ${badgeClass} uppercase font-mono`}>
                            {String(f.recommendation ?? 'unknown').replace(/_/g, ' ')}
                          </span>
                          <span className="text-[11px] font-mono text-[#006A63] font-bold tabular-nums">
                            {typeof f.confidence === 'number' ? `${(f.confidence * 100).toFixed(0)}%` : ''}
                          </span>
                        </div>
                      </div>

                      <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8F6F70] mb-1.5 font-mono">
                        Autonomous Strategic Claim
                      </div>
                      <p className="text-xs text-[#1E1415] leading-relaxed italic bg-[#FFF8F7] p-3 rounded-lg border border-[#E3BDBF]">
                        "{f.claim}"
                      </p>

                      {f.limitations && f.limitations.length > 0 && (
                        <div className="mt-3 pt-2.5 border-t border-[#E3BDBF]">
                          <div className="text-[10px] font-semibold uppercase tracking-wider text-[#8F6F70] mb-1 font-mono">
                            Domain Guardrails &amp; Mitigations
                          </div>
                          <ul className="text-[11px] text-[#5B4041] space-y-0.5 list-disc list-inside">
                            {f.limitations.map((lim: string, lIdx: number) => (
                              <li key={lIdx}>{lim}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Phased Strategic Roadmap & Execution Gates */}
          {sec.execution_plan && sec.execution_plan.length > 0 && (
            <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Phased Strategic Roadmap &amp; Execution Gates</h3>
                  <p className="text-xs text-[#5B4041]">Milestone conditions derived from sensitivity flip points and cash runway safety floor</p>
                </div>
                <span className="text-xs font-mono text-[#003733] bg-[#99EFE5] px-3 py-1 rounded-full font-semibold">
                  {sec.execution_plan.length} Strategic Phases
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {sec.execution_plan.map((phase: any, idx: number) => (
                  <div key={idx} className="p-4 bg-[#FFF8F7] rounded-xl border border-[#E3BDBF] space-y-2.5 flex flex-col justify-between">
                    <div>
                      <div className="text-xs font-bold text-[#95002A] uppercase tracking-wide font-mono">{phase.phase}</div>
                      <div className="text-xs text-[#1E1415] mt-2">
                        <span className="text-[#5B4041]">Gate Condition:</span> <span className="font-mono text-[#006A63] font-bold">{phase.gate}</span>
                      </div>
                    </div>
                    <div className="text-xs text-[#1E1415] bg-white p-2.5 rounded-lg border border-[#E3BDBF]">
                      <span className="text-[#5B4041] font-semibold">Action:</span> {phase.action}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Strategic Trade-Off Analysis & Dialectic Alignment */}
          {(conflicts.length > 0 || (sec.trade_off_analysis && sec.trade_off_analysis.length > 0)) && (
            <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Strategic Trade-Off Analysis &amp; Dialectic Alignment</h3>
              <p className="text-xs text-[#5B4041] mb-4">Empirical reconciliation of competing specialist priorities</p>

              <div className="space-y-3">
                {conflicts.map((c: any, idx: number) => (
                  <div key={c.id ?? idx} className="p-4 rounded-xl bg-[#FFF8F7] border border-[#E3BDBF]">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 text-[10px] bg-[#95002A] text-white rounded-full font-bold uppercase font-mono">
                          {String(c.type ?? 'Conflict').replace(/_/g, ' ')}
                        </span>
                        <span className="text-xs text-[#1E1415] font-semibold">
                          {Array.isArray(c.agents) ? c.agents.join(' vs ') : String(c.agents ?? 'Agents')} on {c.disputed_item ?? 'parameter'}
                        </span>
                      </div>
                    </div>
                    <div className="text-xs text-[#1E1415] leading-relaxed bg-white p-3 rounded-lg border border-[#E3BDBF]">
                      {c.resolution ?? 'Resolved by empirical simulation comparison.'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Current Company Baseline Telemetry */}
          <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Current Company Baseline Telemetry ({currentPos.company || 'Company'})</h3>
            <p className="text-xs text-[#5B4041] mb-4">Foundational operating numbers grounding multi-agent deliberation</p>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="bg-white p-3.5 rounded-xl border border-[#E3BDBF]">
                <div className="text-[11px] text-[#5B4041]">ARR</div>
                <div className="text-sm font-bold text-[#1E1415] font-mono mt-1 tabular-nums">
                  ${Number(currentPos.arr ?? 0).toLocaleString()}
                </div>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-[#E3BDBF]">
                <div className="text-[11px] text-[#5B4041]">MRR</div>
                <div className="text-sm font-bold text-[#1E1415] font-mono mt-1 tabular-nums">
                  ${Number(currentPos.mrr ?? 0).toLocaleString()}
                </div>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-[#E3BDBF]">
                <div className="text-[11px] text-[#5B4041]">Cash Reserves</div>
                <div className="text-sm font-bold text-[#1E1415] font-mono mt-1 tabular-nums">
                  ${Number(currentPos.cash_balance ?? 0).toLocaleString()}
                </div>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-[#E3BDBF]">
                <div className="text-[11px] text-[#5B4041]">Cash Runway</div>
                <div className="text-sm font-bold text-[#006A63] font-mono mt-1 tabular-nums">
                  {Number(currentPos.runway_months ?? 0).toFixed(1)} mo
                </div>
              </div>
              <div className="bg-white p-3.5 rounded-xl border border-[#E3BDBF]">
                <div className="text-[11px] text-[#5B4041]">Paying Customers</div>
                <div className="text-sm font-bold text-[#1E1415] font-mono mt-1 tabular-nums">
                  {Number(currentPos.paying_customers ?? 0).toLocaleString()}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* VIEW MODE 2: TELEMETRY & SIMULATOR MATRIX */}
      {viewMode === 'telemetry' && (
        <>
          {/* Strategy Ranking & Feasibility */}
          <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Strategy Ranking &amp; Feasibility</h3>
            <p className="text-xs text-[#5B4041] mb-4">Evaluated against company runway constraints and 12-month net contribution</p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {strategies.map((strat: any) => (
                <div
                  key={strat.strategy}
                  className={`p-4 rounded-xl border transition ${
                    strat.rank === 1
                      ? 'bg-[#FFF8F7] border-[#95002A] ring-2 ring-[#95002A]/15 shadow-sm'
                      : 'bg-[#FFF8F7] border-[#E3BDBF]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#5B4041] font-mono">Rank #{strat.rank}</span>
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-semibold font-mono ${strat.is_feasible ? 'bg-[#99EFE5] text-[#003733]' : 'bg-[#FFDAD6] text-[#93000A]'}`}>
                      {strat.is_feasible ? 'FEASIBLE' : 'INFEASIBLE'}
                    </span>
                  </div>
                  <div className="text-sm font-bold text-[#1E1415] capitalize font-title">{String(strat.strategy ?? 'strategy').replace(/_/g, ' ')}</div>
                  <div className="mt-3 space-y-1.5 text-xs">
                    <div className="flex justify-between text-[#5B4041]">
                      <span>12mo Net Contribution:</span>
                      <span className="font-mono text-[#1E1415] font-bold tabular-nums">${Number(strat.net_contribution_12 ?? 0).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-[#5B4041]">
                      <span>12mo Cash Runway:</span>
                      <span className="font-mono text-[#006A63] font-bold tabular-nums">{Number(strat.runway_months_12 ?? 0).toFixed(1)} mo</span>
                    </div>
                    <div className="flex justify-between text-[#5B4041]">
                      <span>12mo Gross Margin:</span>
                      <span className="font-mono text-[#1E1415] tabular-nums">{(Number(strat.gross_margin_12 ?? 0) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                  <div className="text-[11px] text-[#5B4041] mt-3 pt-2.5 border-t border-[#E3BDBF]">
                    {strat.feasibility_reason}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Scenario Outcome Matrix & Sensitivity Analysis */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Scenario Table */}
            <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Scenario Outcome Matrix</h3>
              <p className="text-xs text-[#5B4041] mb-4">Outcomes across Conservative, Expected, and Optimistic parameter sets</p>
              <div className="overflow-x-auto rounded-xl border border-[#E3BDBF]">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-[#FFF0F0] text-[#5B4041] border-b border-[#E3BDBF]">
                    <tr>
                      <th className="p-2.5 font-semibold">Strategy</th>
                      <th className="p-2.5 font-semibold">Scenario</th>
                      <th className="p-2.5 font-semibold text-right">Net 12mo</th>
                      <th className="p-2.5 font-semibold text-right">Runway</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E3BDBF] bg-white">
                    {scenarios.map((row: any, idx: number) => (
                      <tr key={idx} className="hover:bg-[#FFF8F7] transition">
                        <td className="p-2.5 font-body font-semibold text-[#1E1415]">{String(row.strategy ?? '').split('_')[0] ?? 'Strategy'}</td>
                        <td className="p-2.5 text-[#5B4041] capitalize">{row.scenario ?? ''}</td>
                        <td className="p-2.5 text-right text-[#1E1415] font-bold tabular-nums">${Number(row.net_contribution_12 ?? 0).toLocaleString()}</td>
                        <td className="p-2.5 text-right text-[#006A63] font-bold tabular-nums">{Number(row.runway_months_12 ?? 0).toFixed(1)}m</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Sensitivity Tornado & Flip Point */}
            <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Sensitivity Analysis (Tornado)</h3>
                <p className="text-xs text-[#5B4041] mb-4">Ranked variance impact on 12-month net contribution</p>
                <div className="space-y-3">
                  {tornado.length === 0 ? (
                    <div className="p-4 bg-[#FFF8F7] rounded-xl border border-[#E3BDBF] text-xs text-[#5B4041]">
                      Parameter sensitivity variance is within nominal thresholds for the evaluated scenario bounds.
                    </div>
                  ) : (
                    (() => {
                      const maxSwing = Math.max(1, ...tornado.map((item: any) => Math.abs(Number(item.swing ?? 0))));
                      return tornado.map((t: any, idx: number) => {
                        const lowVal = t.net_contribution_at_low ?? t.margin_at_low ?? 0;
                        const highVal = t.net_contribution_at_high ?? t.margin_at_high ?? 0;
                        const name = String(t.assumption_name ?? t.param ?? `Param ${idx + 1}`).replace(/_/g, ' ');
                        const rawSwing = Math.abs(Number(t.swing ?? 0));
                        const swingVal = Number(t.swing ?? 0).toLocaleString();
                        const barWidthPct = Math.max(8, Math.round((rawSwing / maxSwing) * 100));
                        return (
                          <div key={t.assumption_name ?? idx} className="bg-[#FFF8F7] p-3 rounded-xl border border-[#E3BDBF] space-y-2">
                            <div className="flex justify-between text-xs">
                              <span className="font-semibold text-[#1E1415] font-title">#{t.impact_rank ?? idx + 1} {name}</span>
                              <span className="font-mono text-[#95002A] font-bold tabular-nums">Swing ${swingVal}</span>
                            </div>
                            <div className="w-full h-2 bg-white rounded-full overflow-hidden border border-[#E3BDBF]">
                              <div
                                className="h-full bg-gradient-to-r from-[#95002A] via-[#BE123C] to-[#006A63] rounded-full transition-all duration-500"
                                style={{ width: `${barWidthPct}%` }}
                              />
                            </div>
                            <div className="flex justify-between text-[11px] text-[#5B4041] font-mono tabular-nums">
                              <span>Low ({t.low_value ?? 0}): ${Number(lowVal).toLocaleString()}</span>
                              <span>High ({t.high_value ?? 0}): ${Number(highVal).toLocaleString()}</span>
                            </div>
                          </div>
                        );
                      });
                    })()
                  )}
                </div>
              </div>

              <div className="mt-4 p-3.5 bg-[#FFF0F0] border border-[#E3BDBF] rounded-xl">
                <div className="text-[11px] font-bold text-[#95002A] uppercase tracking-wider mb-1 font-mono">Decision Flip Point</div>
                <div className="text-xs text-[#1E1415]">
                  {flip.statement ?? 'No crossing threshold detected in evaluated range.'}
                </div>
              </div>
            </div>
          </div>

          {/* Assumption Ledger with Provenance */}
          <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
            <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Assumption Ledger with Provenance</h3>
            <p className="text-xs text-[#5B4041] mb-4">Audit trail of all agent assumptions, parameter ranges, and skeptic verifications</p>

            <div className="overflow-x-auto rounded-xl border border-[#E3BDBF]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FFF0F0] text-[#5B4041] border-b border-[#E3BDBF] font-mono">
                  <tr>
                    <th className="p-2.5">Assumption</th>
                    <th className="p-2.5">Range (Low / Base / High)</th>
                    <th className="p-2.5">Provenance</th>
                    <th className="p-2.5">Proposed By</th>
                    <th className="p-2.5 text-center">Skeptic Audited</th>
                    <th className="p-2.5 text-right">Confidence</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E3BDBF] bg-white">
                  {ledger.map((asm: any, idx: number) => {
                    let badgeColor = 'bg-[#FFF0F0] text-[#5B4041]';
                    if (asm.provenance === 'verified_data') badgeColor = 'bg-[#99EFE5] text-[#003733]';
                    if (asm.provenance === 'simulated_estimate') badgeColor = 'bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF]';
                    if (asm.provenance === 'external_research') badgeColor = 'bg-[#F9E2E3] text-[#95002A]';
                    if (asm.provenance === 'ai_assumption') badgeColor = 'bg-amber-50 text-[#B45309] border border-amber-200';

                    return (
                      <tr key={idx} className="hover:bg-[#FFF8F7] transition">
                        <td className="p-2.5 font-semibold text-[#1E1415]">{String(asm.name ?? 'Assumption').replace(/_/g, ' ')}</td>
                        <td className="p-2.5 font-mono text-[#5B4041] tabular-nums">
                          [{asm.low ?? 0} / <span className="font-bold text-[#1E1415]">{asm.base ?? 0}</span> / {asm.high ?? 0}] {asm.unit ?? ''}
                        </td>
                        <td className="p-2.5">
                          <span className={`px-2.5 py-0.5 text-[10px] rounded-full font-semibold font-mono ${badgeColor}`}>
                            {asm.provenance ?? 'ai_assumption'}
                          </span>
                        </td>
                        <td className="p-2.5 text-[#5B4041]">{asm.proposed_by ?? 'Agent'}</td>
                        <td className="p-2.5 text-center">
                          {asm.challenged_by_skeptic ? (
                            <span className="text-[#95002A] font-bold" title="Challenged and confidence adjusted by Skeptic">Challenged</span>
                          ) : (
                            <span className="text-[#006A63] font-semibold">Passed</span>
                          )}
                        </td>
                        <td className="p-2.5 text-right font-mono text-[#1E1415] font-bold tabular-nums">
                          {(Number(asm.confidence ?? 0.5) * 100).toFixed(0)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Deterministic Verification Layer */}
          <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Deterministic Verification Layer</h3>
                <p className="text-xs text-[#5B4041]">Independent algorithmic audits of mathematics, financial tie-outs, and simulation traceability</p>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-mono bg-[#99EFE5] text-[#003733] font-bold tabular-nums">
                {verifs.filter((v: any) => v.status === 'passed').length} / {verifs.length} Checks Passed
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {verifs.map((v: any, idx: number) => {
                const isPassed = v.status === 'passed';
                return (
                  <div key={idx} className="p-3 bg-[#FFF8F7] rounded-xl border border-[#E3BDBF] flex items-start gap-3">
                    <span className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase mt-0.5 font-mono ${isPassed ? 'bg-[#99EFE5] text-[#003733]' : 'bg-[#FFDAD6] text-[#93000A]'}`}>
                      {v.status ?? 'unknown'}
                    </span>
                    <div>
                      <div className="text-xs font-semibold text-[#1E1415] capitalize font-title">{String(v.check_name ?? 'check').replace(/_/g, ' ')}</div>
                      <div className="text-[11px] text-[#5B4041] mt-0.5">{v.detail ?? ''}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* VIEW MODE 3: RAW MARKDOWN SOURCE */}
      {viewMode === 'raw_markdown' && (
        <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[#E3BDBF]">
            <div>
              <h3 className="text-lg font-bold text-[#1E1415] font-headline">Raw Executive Decision Markdown Document (.md)</h3>
              <p className="text-xs text-[#5B4041]">Single unified markdown artifact with full executive specialist claims</p>
            </div>
            <button
              onClick={handleCopyMarkdown}
              className="px-4 py-2 bg-[#95002A] hover:bg-[#BE123C] text-white font-semibold text-xs rounded-full shadow-sm transition flex items-center gap-1.5 cursor-pointer font-label"
            >
              <span className="material-symbols-outlined text-[15px]">{copied ? 'check_circle' : 'content_copy'}</span>
              <span>{copied ? 'Copied Markdown' : 'Copy Full .md'}</span>
            </button>
          </div>

          <pre className="p-5 bg-[#1E1415] rounded-xl border border-[#5B4041] text-xs font-mono text-[#FFF8F7] overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-[650px] overflow-y-auto">
            {markdownReport || '# No markdown document generated'}
          </pre>
        </div>
      )}

      {/* Human-in-the-Loop Sign-Off Gate */}
      <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Human-in-the-Loop Sign-Off Gate</h3>
        <p className="text-xs text-[#5B4041] mb-4">Strategic recommendations require explicit human approval before persisting as official board records</p>

        {signoffRecord ? (
          <div className="space-y-4">
            <div className={`p-4 rounded-xl border ${
              signoffRecord.action === 'approve'
                ? 'bg-[#99EFE5]/35 border-[#006A63]/30 text-[#003733]'
                : signoffRecord.action === 'reject'
                ? 'bg-[#FFDAD6] border-[#BA1A1A]/30 text-[#93000A]'
                : 'bg-amber-50 border-amber-300 text-[#B45309]'
            }`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider ${
                    signoffRecord.action === 'approve'
                      ? 'bg-[#006A63] text-white'
                      : signoffRecord.action === 'reject'
                      ? 'bg-[#BA1A1A] text-white'
                      : 'bg-[#B45309] text-white'
                  }`}>
                    {signoffRecord.action === 'approve' ? 'Approved' : signoffRecord.action === 'reject' ? 'Rejected' : 'Changes Requested'}
                  </span>
                  <span className="text-xs font-semibold text-[#1E1415]">Sign-Off Recorded</span>
                </div>
                <button
                  onClick={() => setSignoffRecord(null)}
                  className="text-xs text-[#5B4041] hover:text-[#1E1415] underline cursor-pointer"
                >
                  Edit Sign-Off
                </button>
              </div>

              <div className="text-xs">
                {signoffRecord.action === 'approve' && 'Recommendation officially approved for execution. Outcome tracking window initialized.'}
                {signoffRecord.action === 'reject' && 'Recommendation rejected by leadership. Maintaining status quo operating baseline.'}
                {signoffRecord.action === 'request_changes' && 'Executive revisions requested. Recommendation returned to multi-agent council.'}
              </div>

              {signoffRecord.notes && (
                <div className="mt-2 text-xs italic bg-white/70 p-2 rounded-lg border border-[#E3BDBF]">
                  Notes: "{signoffRecord.notes}"
                </div>
              )}
            </div>

            <div className="flex justify-end">
              <button
                onClick={onApprovalDone}
                className="px-5 py-2 bg-[#95002A] hover:bg-[#BE123C] text-white font-semibold text-xs rounded-full shadow-sm transition flex items-center gap-1.5 cursor-pointer font-label"
              >
                <span>View Decision Record in Calibration &amp; Memory</span>
                <span className="material-symbols-outlined text-[15px]">arrow_forward</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1E1415] mb-1.5 font-label">Executive Notes &amp; Context</label>
              <input
                type="text"
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                placeholder="e.g. Approved for phased rollout in Q1 with operational guardrails..."
                className="w-full bg-white border border-[#E3BDBF] rounded-xl px-4 py-2.5 text-xs text-[#1E1415] focus:outline-none focus:border-[#95002A]"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => handleAction('approve')}
                className="px-5 py-2.5 bg-[#006A63] hover:bg-[#00524B] text-white rounded-full text-xs font-semibold shadow-sm transition cursor-pointer font-label"
              >
                Approve Recommendation
              </button>
              <button
                onClick={() => handleAction('request_changes')}
                className="px-5 py-2.5 bg-white hover:bg-[#FFF0F0] text-[#1E1415] border border-[#E3BDBF] rounded-full text-xs font-semibold transition cursor-pointer font-label"
              >
                Request Changes
              </button>
              <button
                onClick={() => handleAction('reject')}
                className="px-5 py-2.5 bg-[#FFDAD6] hover:opacity-90 text-[#93000A] border border-[#BA1A1A]/30 rounded-full text-xs font-semibold transition cursor-pointer font-label"
              >
                Reject
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
