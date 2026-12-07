import React, { useState } from 'react';
import { CompanySnapshot } from '../api';

interface Props {
  snapshot: CompanySnapshot | null;
  compact?: boolean;
  onSwitchCompany?: () => void;
  onDisconnect?: () => void;
}

export const CompanySnapshotCard: React.FC<Props> = ({
  snapshot,
  compact = false,
  onSwitchCompany,
  onDisconnect
}) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!snapshot) {
    return (
      <div className="p-3.5 bg-[#FFF8F7] rounded-xl border border-[#E3BDBF] animate-pulse text-[#5B4041] text-xs font-mono">
        Loading company baseline snapshot...
      </div>
    );
  }

  const ltvCacRatio = snapshot.cac > 0 ? snapshot.ltv / snapshot.cac : 0;
  const grossMarginPct = Math.round(snapshot.gross_margin * 100);
  const runwayHealthy = snapshot.runway_months >= 12;
  const runwayWarning = snapshot.runway_months < 10;

  // Run mode slim high-contrast Obsidian telemetry ticker
  if (compact && !isExpanded) {
    return (
      <div className="bg-[#1E1415] border border-[#5B4041] rounded-xl px-4 py-2.5 shadow-sm flex items-center justify-between gap-3 text-xs font-mono text-[#FFF8F7]">
        <div className="flex items-center flex-wrap gap-x-3 gap-y-1 min-w-0">
          <div className="flex items-center gap-2 font-bold text-[#FFF8F7] font-title text-xs shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#80D5CB]" />
            <span>{snapshot.company_name}</span>
            <span className="text-[9px] px-2 py-0.5 rounded-full uppercase bg-[#372626] text-[#FFB2B7] border border-[#5B4041] font-mono">
              {snapshot.stage}
            </span>
          </div>

          <span className="text-[#5B4041]">&middot;</span>

          <span className="text-[#E3BDBF] tabular-nums">
            MRR <strong className="text-[#80D5CB]">${snapshot.mrr.toLocaleString()}</strong>
          </span>

          <span className="text-[#5B4041]">&middot;</span>

          <span className="text-[#E3BDBF] tabular-nums">
            Runway{' '}
            <strong className={runwayWarning ? 'text-[#FFB4AB]' : runwayHealthy ? 'text-[#80D5CB]' : 'text-[#FFB2B7]'}>
              {snapshot.runway_months.toFixed(1)} mo
            </strong>
          </span>

          <span className="text-[#5B4041]">&middot;</span>

          <span className="text-[#E3BDBF] tabular-nums">
            Customers <strong className="text-[#FFF8F7]">{snapshot.paying_customers}</strong>
          </span>

          <span className="text-[#5B4041] hidden sm:inline">&middot;</span>

          <span className="text-[#E3BDBF] hidden sm:inline tabular-nums">
            LTV:CAC <strong className="text-[#80D5CB]">{ltvCacRatio.toFixed(1)}x</strong>
          </span>

          <span className="text-[#5B4041] hidden md:inline">&middot;</span>

          <span className="text-[#E3BDBF] hidden md:inline tabular-nums">
            Infra <strong className="text-[#FFF8F7]">${(snapshot.infra_cost_monthly / 1000).toFixed(1)}k/mo</strong>
          </span>
        </div>

        <button
          type="button"
          aria-expanded={false}
          onClick={() => setIsExpanded(true)}
          className="text-[11px] font-label font-semibold text-[#FFB2B7] hover:text-white px-2.5 py-0.5 rounded-full bg-[#2B1B1C] hover:bg-[#372626] border border-[#5B4041] transition shrink-0 cursor-pointer"
        >
          Expand &darr;
        </button>
      </div>
    );
  }

  return (
    <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-5 shadow-sm relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E3BDBF]">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-2.5 h-2.5 rounded-full bg-[#006A63]" />
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-[#1E1415] font-headline">{snapshot.company_name}</h2>
            <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF] rounded-full font-mono">
              {snapshot.stage}
            </span>
            {snapshot.synthetic_data_badge && (
              <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-[#F9E2E3] text-[#5B4041] border border-[#E3BDBF] rounded-full font-mono">
                Baseline Telemetry
              </span>
            )}
            <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider bg-[#99EFE5] text-[#003733] rounded-full font-mono">
              {grossMarginPct}% Gross Margin
            </span>
          </div>
          <p className="text-xs text-[#5B4041] mt-1 font-body">
            Operational Digital Twin Baseline &middot; LTV:CAC {ltvCacRatio.toFixed(1)}x &middot; Net Burn ${(snapshot.monthly_burn_net / 1000).toFixed(1)}k/mo
          </p>
        </div>

        <div className="flex items-center gap-2">
          {onSwitchCompany && (
            <button
              onClick={onSwitchCompany}
              className="px-3.5 py-1.5 rounded-full bg-white hover:bg-[#FFF0F0] border border-[#E3BDBF] hover:border-[#95002A] text-[11px] font-semibold text-[#1E1415] transition cursor-pointer font-label"
            >
              Switch / Edit Data
            </button>
          )}
          {onDisconnect && !compact && (
            <button
              onClick={onDisconnect}
              className="px-3 py-1.5 rounded-full bg-white hover:bg-[#FFDAD6] border border-[#E3BDBF] hover:border-[#BA1A1A] text-[11px] font-semibold text-[#5B4041] hover:text-[#93000A] transition cursor-pointer font-label"
              title="Disconnect active company telemetry"
            >
              Disconnect
            </button>
          )}
          {compact && isExpanded && (
            <button
              type="button"
              aria-expanded={true}
              onClick={() => setIsExpanded(false)}
              className="px-3 py-1.5 rounded-full bg-[#1E1415] text-[#FFF8F7] text-[11px] font-semibold transition cursor-pointer font-label"
            >
              Collapse &uarr;
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 pt-4">
        <div className="bg-white p-3.5 rounded-lg border border-[#E3BDBF] hover:border-[#95002A] transition">
          <div className="flex items-center justify-between text-[11px] text-[#5B4041] font-label">
            <span>Monthly Recurring</span>
            <span className="text-[10px] font-mono text-[#006A63] font-bold">MRR</span>
          </div>
          <div className="text-lg font-bold text-[#1E1415] mt-1.5 font-mono tabular-nums">${snapshot.mrr.toLocaleString()}</div>
          <div className="text-[11px] text-[#8F6F70] mt-0.5 font-mono tabular-nums">ARR ${(snapshot.arr / 1000).toFixed(0)}k</div>
        </div>

        <div className="bg-white p-3.5 rounded-lg border border-[#E3BDBF] hover:border-[#006A63] transition">
          <div className="flex items-center justify-between text-[11px] text-[#5B4041] font-label">
            <span>Cash Runway</span>
            <span className={`text-[10px] font-mono font-bold ${runwayWarning ? 'text-[#BA1A1A]' : 'text-[#006A63]'}`}>
              {runwayWarning ? 'ALERT' : 'SAFE'}
            </span>
          </div>
          <div className={`text-lg font-bold mt-1.5 font-mono tabular-nums ${runwayWarning ? 'text-[#BA1A1A]' : runwayHealthy ? 'text-[#006A63]' : 'text-[#B45309]'}`}>
            {snapshot.runway_months.toFixed(1)} mo
          </div>
          <div className="text-[11px] text-[#8F6F70] mt-0.5 font-mono tabular-nums">${(snapshot.cash_balance / 1000000).toFixed(2)}M cash</div>
        </div>

        <div className="bg-white p-3.5 rounded-lg border border-[#E3BDBF] hover:border-[#95002A] transition">
          <div className="flex items-center justify-between text-[11px] text-[#5B4041] font-label">
            <span>Paying Customers</span>
            <span className="text-[10px] font-mono text-[#006A63] font-bold">LOGO</span>
          </div>
          <div className="text-lg font-bold text-[#1E1415] mt-1.5 font-mono tabular-nums">{snapshot.paying_customers.toLocaleString()}</div>
          <div className="text-[11px] text-[#8F6F70] mt-0.5 font-mono tabular-nums">Churn {(snapshot.monthly_churn_rate * 100).toFixed(1)}%/mo</div>
        </div>

        <div className="bg-white p-3.5 rounded-lg border border-[#E3BDBF] hover:border-[#95002A] transition">
          <div className="flex items-center justify-between text-[11px] text-[#5B4041] font-label">
            <span>Unit Economics</span>
            <span className="text-[10px] font-mono text-[#95002A] font-bold">{ltvCacRatio.toFixed(1)}x</span>
          </div>
          <div className="text-lg font-bold text-[#1E1415] mt-1.5 font-mono tabular-nums">${snapshot.cac.toLocaleString()} CAC</div>
          <div className="text-[11px] text-[#8F6F70] mt-0.5 font-mono tabular-nums">LTV ${snapshot.ltv.toLocaleString()}</div>
        </div>

        <div className="bg-white p-3.5 rounded-lg border border-[#E3BDBF] hover:border-[#95002A] transition">
          <div className="flex items-center justify-between text-[11px] text-[#5B4041] font-label">
            <span>Cloud Infra</span>
            <span className="text-[10px] font-mono text-[#B45309] font-bold">AWS</span>
          </div>
          <div className="text-lg font-bold text-[#1E1415] mt-1.5 font-mono tabular-nums">${(snapshot.infra_cost_monthly / 1000).toFixed(1)}k/mo</div>
          <div className="text-[11px] text-[#8F6F70] mt-0.5 font-mono tabular-nums">
            {(snapshot.monthly_visitors / 1000).toFixed(0)}k visitors/mo
          </div>
        </div>

        <div className="bg-white p-3.5 rounded-lg border border-[#E3BDBF] hover:border-[#95002A] transition">
          <div className="flex items-center justify-between text-[11px] text-[#5B4041] font-label">
            <span>Support Ops</span>
            <span className="text-[10px] font-mono text-[#006A63] font-bold">TEAM</span>
          </div>
          <div className="text-lg font-bold text-[#1E1415] mt-1.5 font-mono tabular-nums">{snapshot.support_headcount} FTEs</div>
          <div className="text-[11px] text-[#8F6F70] mt-0.5 font-mono tabular-nums">${(snapshot.support_cost_monthly / 1000).toFixed(0)}k/mo spend</div>
        </div>
      </div>
    </div>
  );
};
