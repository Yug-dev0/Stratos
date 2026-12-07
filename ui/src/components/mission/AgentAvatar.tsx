import React from 'react';
import { getAgentMeta } from '../../orchestration/agentMeta';

interface AgentAvatarProps {
  agentId: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'crimson' | 'teal' | 'obsidian' | 'muted';
  className?: string;
}

export const AgentAvatar: React.FC<AgentAvatarProps> = ({
  agentId,
  size = 'md',
  variant = 'obsidian',
  className = ''
}) => {
  const meta = getAgentMeta(agentId);

  const dims = {
    sm: 'w-6 h-6 text-[12px]',
    md: 'w-8 h-8 text-[15px]',
    lg: 'w-9 h-9 text-[16px]'
  }[size];

  const palette = {
    crimson: 'bg-[#95002A] text-white border-[#95002A]',
    teal: 'bg-[#006A63] text-white border-[#006A63]',
    obsidian: 'bg-[#1E1415] text-[#FFF8F7] border-[#5B4041]',
    muted: 'bg-[#FFF0F0] text-[#5B4041] border-[#E3BDBF]'
  }[variant];

  return (
    <span
      role="img"
      aria-label={`${meta.name} — ${meta.role}`}
      className={`inline-flex items-center justify-center rounded-full border shrink-0 select-none ${dims} ${palette} ${className}`}
      title={`${meta.name} (${meta.role})`}
    >
      <span className="material-symbols-outlined leading-none" style={{ fontSize: 'inherit' }} aria-hidden="true">
        {meta.materialIcon}
      </span>
    </span>
  );
};
