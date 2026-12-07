import React from 'react';
import { EventItem } from '../api';

interface Props {
  events: EventItem[];
  embedded?: boolean;
}

export const EventFeed: React.FC<Props> = ({ events, embedded = false }) => {
  const wrapperClass = embedded
    ? 'flex flex-col h-full min-h-[200px]'
    : 'bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-5 shadow-sm flex flex-col h-[340px]';

  return (
    <div className={wrapperClass}>
      <div className="flex items-center justify-between pb-3 border-b border-[#E3BDBF] shrink-0">
        <div>
          <h3 className="text-sm font-semibold text-[#1E1415] font-title">Live Event Stream</h3>
          <p className="text-xs text-[#5B4041] font-body">Real-time SSE event bus telemetry</p>
        </div>
        <span className="text-[11px] font-mono bg-white border border-[#E3BDBF] px-2.5 py-0.5 rounded-full text-[#1E1415] tabular-nums">
          {events.length} events
        </span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1.5 pt-3 font-mono text-xs pr-1">
        {events.length === 0 ? (
          <div className="text-[#8F6F70] text-center py-10 font-body text-xs">
            Awaiting orchestrator SSE events...
          </div>
        ) : (
          events.map((e, idx) => {
            const timeStr = new Date(e.ts).toLocaleTimeString();
            let color = 'text-[#1E1415]';
            let dotColor = 'bg-[#8F6F70]';
            if (e.type.includes('failed')) {
              color = 'text-[#BA1A1A]';
              dotColor = 'bg-[#BA1A1A]';
            } else if (e.type.includes('recovery') || e.type.includes('retry')) {
              color = 'text-[#B45309]';
              dotColor = 'bg-[#B45309]';
            } else if (e.type.includes('conflict')) {
              color = 'text-[#95002A]';
              dotColor = 'bg-[#95002A]';
            } else if (e.type.includes('ready') || e.type.includes('passed') || e.type.includes('completed')) {
              color = 'text-[#006A63]';
              dotColor = 'bg-[#006A63]';
            } else if (e.type.includes('started') || e.type.includes('dispatched')) {
              color = 'text-[#00524B]';
              dotColor = 'bg-[#006A63]';
            }

            return (
              <div
                key={idx}
                className="px-2.5 py-1.5 rounded-lg bg-white border border-[#E3BDBF] hover:border-[#95002A] transition flex flex-wrap items-center gap-2"
              >
                <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                <span className="text-[#8F6F70] text-[10px] shrink-0 tabular-nums">{timeStr}</span>
                <span className="px-2 py-0.2 text-[10px] bg-[#FFF0F0] border border-[#E3BDBF] rounded-full font-semibold text-[#95002A] shrink-0 uppercase">
                  {e.agent}
                </span>
                <span className={`text-[11px] font-semibold ${color}`}>
                  {e.type}
                </span>
                {e.payload?.task_id && (
                  <span className="text-[#5B4041] text-[10px] shrink-0">[{e.payload.task_id}]</span>
                )}
                {e.payload?.mode && (
                  <span className="text-[#B45309] text-[10px] font-mono shrink-0">
                    mode={e.payload.mode}
                  </span>
                )}
                {e.payload?.attempt && (
                  <span className="text-[#5B4041] text-[10px] shrink-0">
                    att #{e.payload.attempt}
                  </span>
                )}
                {e.payload?.error && (
                  <span className="inline-flex items-center gap-1 text-[#BA1A1A] text-[10px] truncate max-w-sm" title={e.payload.error}>
                    <span className="material-symbols-outlined text-[12px]">warning</span>
                    <span className="truncate">{e.payload.error}</span>
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
