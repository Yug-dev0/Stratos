import React from 'react';
import { SimulationCell } from '../../../orchestration/useOrchestrationModel';

interface SimulationMatrixProps {
  matrix: SimulationCell[];
  completedCount: number;
}

const STRATEGIES = ['A', 'B', 'C'];
const SCENARIOS = [
  'Conservative',
  'Expected',
  'Optimistic',
  'Stress Infra',
  'Stress Conv',
  'Stress Churn'
];

export const SimulationMatrix: React.FC<SimulationMatrixProps> = ({
  matrix,
  completedCount
}) => {
  const total = matrix.length > 0 ? matrix.length : 18;
  const isAllDone = completedCount >= total;

  return (
    <div className="bg-white border border-[#E3BDBF] rounded-xl p-3.5 shadow-sm space-y-2.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-[#006A63] text-[18px]">casino</span>
          <div>
            <span className="text-xs font-bold text-[#1E1415] font-title">Simulation Engine Matrix</span>
            <div className="text-[10px] text-[#5B4041] font-mono">12-Month Monte Carlo &amp; Discrete Solvers</div>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-[#FFF8F7] px-2.5 py-0.5 rounded-full border border-[#E3BDBF]">
          <span className="text-[10px] font-mono font-bold text-[#006A63] tabular-nums">
            {completedCount} / {total}
          </span>
          <span className="text-[9px] text-[#5B4041] font-mono">evaluated</span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 bg-[#FFF0F0] rounded-full overflow-hidden border border-[#E3BDBF]">
        <div
          className={`h-full transition-all duration-300 rounded-full ${
            isAllDone ? 'bg-[#006A63]' : 'bg-gradient-to-r from-[#95002A] to-[#006A63]'
          }`}
          style={{ width: `${Math.min(100, (completedCount / total) * 100)}%` }}
        />
      </div>

      {/* 3x6 Grid */}
      <div className="bg-[#FFF8F7] rounded-lg p-2.5 border border-[#E3BDBF] overflow-x-auto">
        <table className="w-full text-center border-collapse">
          <thead>
            <tr>
              <th className="text-[9px] font-mono text-[#5B4041] text-left pb-1.5 pl-1 w-10">Strat</th>
              {SCENARIOS.map((scen, idx) => (
                <th key={idx} className="text-[9px] font-mono text-[#5B4041] pb-1.5 px-1 truncate max-w-[55px]">
                  {scen}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {STRATEGIES.map((strat) => (
              <tr key={strat} className="border-t border-[#E3BDBF]">
                <td className="text-[10px] font-mono font-bold text-[#1E1415] text-left py-1 pl-1">
                  {strat}
                </td>
                {SCENARIOS.map((scen, sIdx) => {
                  const cell = matrix.find(
                    (c) => c.strategy === strat && (c.scenario === scen || (sIdx < 3 && c.scenario.includes(scen.split(' ')[0])))
                  );
                  const isDone = cell?.completed ?? false;

                  return (
                    <td key={sIdx} className="py-1 px-1">
                      <div
                        className={`h-6 rounded border transition-all duration-200 flex items-center justify-center font-mono text-[9px] ${
                          isDone
                            ? 'bg-[#99EFE5] border-[#006A63]/40 text-[#003733] font-bold'
                            : 'bg-white border-[#E3BDBF] text-[#8F6F70]'
                        }`}
                        title={`${strat} - ${scen}: ${isDone ? 'Completed' : 'Pending'}`}
                      >
                        {isDone ? '✓' : '·'}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
