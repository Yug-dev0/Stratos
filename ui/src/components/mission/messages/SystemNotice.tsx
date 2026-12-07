import React from 'react';

interface SystemNoticeProps {
  title?: string;
  content?: string;
  agent?: string;
  timestamp: string;
}

export const SystemNotice: React.FC<SystemNoticeProps> = ({
  title,
  content,
  timestamp
}) => {
  const isChaos = title?.includes('⚡') || title?.toLowerCase().includes('fault') || title?.toLowerCase().includes('chaos');
  const isBackup = title?.includes('🛡️') || title?.toLowerCase().includes('backup');
  const isRetry = title?.toLowerCase().includes('recovery') || title?.toLowerCase().includes('retry');
  const isHealed = title?.toLowerCase().includes('healed');

  let bannerClass = 'bg-[#FFF8F7] border-[#E3BDBF] text-[#1E1415]';
  let badgeClass = 'bg-[#FFF0F0] text-[#5B4041] border-[#E3BDBF]';
  let badgeLabel = 'SYSTEM';

  if (isChaos) {
    bannerClass = 'bg-[#FFDAD6] border-[#BA1A1A]/30 text-[#93000A]';
    badgeClass = 'bg-[#BA1A1A] text-white border-[#BA1A1A]';
    badgeLabel = 'CHAOS INJECTION';
  } else if (isBackup) {
    bannerClass = 'bg-[#99EFE5]/35 border-[#006A63]/30 text-[#003733]';
    badgeClass = 'bg-[#006A63] text-white border-[#006A63]';
    badgeLabel = 'BACKUP SENTINEL';
  } else if (isRetry) {
    bannerClass = 'bg-amber-50 border-amber-300 text-[#B45309]';
    badgeClass = 'bg-[#B45309] text-white border-[#B45309]';
    badgeLabel = 'RECOVERY PROTOCOL';
  } else if (isHealed) {
    bannerClass = 'bg-[#99EFE5]/40 border-[#006A63]/40 text-[#003733]';
    badgeClass = 'bg-[#006A63] text-white border-[#006A63]';
    badgeLabel = 'HEALED & RESTORED';
  }

  return (
    <div className={`rounded-xl border p-3 font-mono text-xs shadow-sm ${bannerClass}`}>
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2">
          <span className={`text-[9px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-semibold ${badgeClass}`}>
            {badgeLabel}
          </span>
          {title && <span className="font-semibold text-[#1E1415]">{title.replace(/[⚡🛡️]/gu, '').trim()}</span>}
        </div>
        <span className="text-[10px] text-[#5B4041] tabular-nums">{timestamp}</span>
      </div>
      {content && (
        <div className="text-[11px] leading-relaxed font-body pl-1">
          {content}
        </div>
      )}
    </div>
  );
};
