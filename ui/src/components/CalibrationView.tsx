import React, { useEffect, useState } from 'react';
import { fetchHistory } from '../api';

export const CalibrationView: React.FC = () => {
  const [historyData, setHistoryData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory()
      .then((data) => {
        setHistoryData(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="p-8 text-center text-[#5B4041] font-mono text-xs bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl">
        Loading decision calibration memory...
      </div>
    );
  }

  const seeded = historyData?.seeded_decisions || [];
  const live = historyData?.live_approved_decisions || [];
  const summary = historyData?.calibration_summary || {};

  return (
    <div className="space-y-6">
      {/* Overview Card */}
      <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E3BDBF]">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-[#1E1415] font-headline">Decision Calibration &amp; Outcome Memory</h2>
              <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF] rounded-full font-mono">
                Seeded Telemetry
              </span>
            </div>
            <p className="text-xs text-[#5B4041] mt-1">
              Comparing predicted model projections against actual historical outcomes to diagnose forecast drift
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
          <div className="p-4 bg-[#FFF8F7] rounded-xl border border-[#E3BDBF]">
            <div className="text-xs text-[#5B4041] font-label">Total Evaluated Past Decisions</div>
            <div className="text-2xl font-bold text-[#1E1415] mt-1 font-mono tabular-nums">{summary.total_evaluated_past_decisions ?? 0}</div>
            <div className="text-[11px] text-[#8F6F70] mt-0.5">Benchmarked over 24 months</div>
          </div>
          <div className="p-4 bg-[#FFF8F7] rounded-xl border border-[#E3BDBF]">
            <div className="text-xs text-[#5B4041] font-label">Mean Revenue Variance (MAPE)</div>
            <div className="text-2xl font-bold text-[#95002A] mt-1 font-mono tabular-nums">{summary.mean_arr_error_pct ?? 0}%</div>
            <div className="text-[11px] text-[#8F6F70] mt-0.5">Average prediction delta</div>
          </div>
          <div className="p-4 bg-[#FFF8F7] rounded-xl border border-[#E3BDBF]">
            <div className="text-xs text-[#5B4041] font-label">Primary Variance Driver</div>
            <div className="text-base font-bold text-[#006A63] mt-1 font-title">{summary.most_common_drift_factor || 'None'}</div>
            <div className="text-[11px] text-[#8F6F70] mt-0.5">Most common assumption error</div>
          </div>
        </div>
      </div>

      {/* Live Reviewed Decisions */}
      {live.length > 0 && (
        <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
          <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Live Strategic Decision Records (Executive Sign-Off)</h3>
          <p className="text-xs text-[#5B4041] mb-4">Decisions reviewed by leadership (Approved, Changes Requested, or Rejected)</p>
          <div className="space-y-3">
            {live.map((item: any, idx: number) => {
              const action = item.action || 'approve';
              const isApproved = action === 'approve';
              const isRejected = action === 'reject';
              return (
                <div key={idx} className="p-4 bg-[#FFF8F7] rounded-xl border border-[#E3BDBF] flex items-center justify-between gap-4">
                  <div>
                    <div className="text-xs font-mono text-[#8F6F70]">ID: {item.decision_id}</div>
                    <div className="text-sm font-bold text-[#1E1415] mt-0.5 font-title">Strategy: {item.chosen_strategy}</div>
                    {item.notes && <div className="text-xs text-[#5B4041] mt-1">Notes: "{item.notes}"</div>}
                  </div>
                  <div className="text-right shrink-0">
                    <span
                      className={`px-3 py-1 text-xs font-semibold uppercase rounded-full font-mono ${
                        isApproved
                          ? 'bg-[#99EFE5] text-[#003733]'
                          : isRejected
                          ? 'bg-[#FFDAD6] text-[#93000A]'
                          : 'bg-amber-50 text-[#B45309] border border-amber-300'
                      }`}
                    >
                      {isApproved ? 'Approved (Awaiting Outcome)' : isRejected ? 'Rejected by Executive' : 'Changes Requested'}
                    </span>
                    <div className="text-[10px] text-[#8F6F70] mt-1 font-mono">
                      {isApproved ? 'Approved' : isRejected ? 'Rejected' : 'Reviewed'} {new Date(item.approved_at).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Seeded Past Decisions */}
      <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm">
        <h3 className="text-lg font-bold text-[#1E1415] mb-1 font-headline">Historical Decision Log</h3>
        <p className="text-xs text-[#5B4041] mb-4">Audited outcomes showing where simulation models were accurate vs where assumptions drifted</p>

        <div className="space-y-4">
          {seeded.length === 0 ? (
            <div className="p-6 bg-[#FFF8F7] rounded-xl border border-[#E3BDBF] text-center text-xs text-[#5B4041] font-mono">
              No historical decision calibration records available yet.
            </div>
          ) : seeded.map((dec: any) => (
            <div key={dec.id} className="p-4 bg-[#FFF8F7] rounded-xl border border-[#E3BDBF]">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2 pb-2 border-b border-[#E3BDBF]">
                <div>
                  <div className="text-[11px] font-bold text-[#95002A] uppercase tracking-wider font-mono">{dec.type.replace(/_/g, ' ')}</div>
                  <div className="text-sm font-bold text-[#1E1415] mt-0.5 font-title">{dec.question}</div>
                </div>
                <div className="text-right text-[11px] text-[#5B4041]">
                  Chosen: <span className="text-[#1E1415] font-semibold">{dec.chosen_strategy}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs mt-3">
                <div className="p-3 bg-white rounded-lg border border-[#E3BDBF]">
                  <div className="text-[#5B4041] text-[11px] font-label">Predicted Metrics</div>
                  <div className="font-mono text-[#1E1415] mt-1.5 space-y-0.5 tabular-nums">
                    {Object.entries(dec.predicted_metrics).map(([k, v]: any) => (
                      <div key={k}>{k.replace(/_/g, ' ')}: {typeof v === 'number' && v > 1000 ? `$${v.toLocaleString()}` : v}</div>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-white rounded-lg border border-[#E3BDBF]">
                  <div className="text-[#5B4041] text-[11px] font-label">Actual Observed Outcome</div>
                  <div className="font-mono text-[#006A63] font-bold mt-1.5 space-y-0.5 tabular-nums">
                    {Object.entries(dec.actual_metrics).map(([k, v]: any) => (
                      <div key={k}>{k.replace(/_/g, ' ')}: {typeof v === 'number' && v > 1000 ? `$${v.toLocaleString()}` : v}</div>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-white rounded-lg border border-[#E3BDBF]">
                  <div className="text-[#5B4041] text-[11px] font-label">Calibration Error &amp; Drift</div>
                  <div className="text-[#1E1415] mt-1.5">
                    {dec.calibration_error && (
                      <>
                        <div className="text-[#95002A] font-mono font-bold tabular-nums">Error: {String(Object.values(dec.calibration_error)[0])}%</div>
                        <div className="text-[#5B4041] text-[11px] mt-1">
                          Most wrong assumption: <span className="text-[#1E1415] font-semibold">{dec.calibration_error.most_wrong_assumption}</span>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )))}
        </div>
      </div>
    </div>
  );
};
