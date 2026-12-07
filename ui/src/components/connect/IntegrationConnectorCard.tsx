import React, { useState } from 'react';
import { ConnectorStatusInfo, ConnectorStatus } from '../../api';

interface IntegrationConnectorCardProps {
  connectorId: string;
  displayName: string;
  description: string;
  status: ConnectorStatusInfo | null;
  onConnect: () => void;
  onDisconnect: () => void;
  onSync: () => void;
  onGenerate: () => void;
  isLoading: boolean;
}

function formatRelativeTime(isoString: string | null): string {
  if (!isoString) return 'Never';
  const diff = Date.now() - new Date(isoString).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

interface StatusBadgeProps {
  status: ConnectorStatus;
  errorMsg: string | null;
  missingVars: string[];
}

const StatusBadge: React.FC<StatusBadgeProps> = ({ status, errorMsg }) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const configs: Record<ConnectorStatus, { label: string; icon: string; cls: string }> = {
    not_connected:        { label: 'Not Connected', icon: 'radio_button_unchecked', cls: 'bg-[#FFF0F0] text-[#5B4041] border-[#E3BDBF]' },
    connecting:           { label: 'Connecting...', icon: 'sync', cls: 'bg-amber-50 text-[#B45309] border-amber-300' },
    connected:            { label: 'Connected',     icon: 'check_circle', cls: 'bg-[#99EFE5] text-[#003733] border-[#006A63]/30' },
    sandbox_connected:    { label: 'Sandbox',       icon: 'science', cls: 'bg-[#99EFE5] text-[#003733] border-[#006A63]/30' },
    syncing:              { label: 'Syncing',       icon: 'sync', cls: 'bg-[#FFF0F0] text-[#95002A] border-[#95002A]/30' },
    error:                { label: 'Error',         icon: 'error', cls: 'bg-[#FFDAD6] text-[#93000A] border-[#BA1A1A]/30' },
    awaiting_credentials: { label: 'Not Connected', icon: 'radio_button_unchecked', cls: 'bg-[#FFF0F0] text-[#5B4041] border-[#E3BDBF]' },
  };

  const cfg = configs[status];
  const hasTooltip = status === 'error';
  const tooltipContent = errorMsg ?? '';

  return (
    <div className="relative inline-flex flex-shrink-0">
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono border select-none whitespace-nowrap ${cfg.cls} ${hasTooltip ? 'cursor-help' : ''}`}
        onMouseEnter={() => hasTooltip && setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <span className="material-symbols-outlined text-[12px]">{cfg.icon}</span>
        <span>{cfg.label}</span>
      </span>
      {showTooltip && tooltipContent && (
        <div className="absolute bottom-full right-0 mb-2 z-50 w-max max-w-xs bg-[#1E1415] border border-[#5B4041] rounded-lg px-3 py-2 text-[10px] font-mono text-[#FFF8F7] shadow-xl whitespace-pre-wrap">
          {tooltipContent}
        </div>
      )}
    </div>
  );
};

const EnvChip: React.FC<{ env: string }> = ({ env }) => {
  const upper = env.toUpperCase();
  const cls: Record<string, string> = {
    PRODUCTION: 'text-[#003733] border-[#006A63]/30 bg-[#99EFE5]',
    SANDBOX:    'text-[#006A63] border-[#006A63]/30 bg-[#99EFE5]/40',
    TEST:       'text-[#B45309] border-amber-300 bg-amber-50',
    DEVELOPER:  'text-[#95002A] border-[#E3BDBF] bg-[#FFF0F0]',
  };
  return (
    <span className={`px-1.5 py-0.5 rounded-full text-[9px] font-mono border whitespace-nowrap ${cls[upper] ?? 'text-[#5B4041] border-[#E3BDBF] bg-[#FFF8F7]'}`}>
      {upper}
    </span>
  );
};

const Spinner: React.FC = () => (
  <svg className="animate-spin h-3 w-3" viewBox="0 0 24 24" fill="none">
    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
  </svg>
);

export const IntegrationConnectorCard: React.FC<IntegrationConnectorCardProps> = ({
  connectorId: _connectorId,
  displayName,
  description,
  status,
  onConnect,
  onDisconnect,
  onSync,
  onGenerate,
  isLoading,
}) => {
  const st: ConnectorStatus = status?.status ?? 'not_connected';
  const isConnected = st === 'connected' || st === 'sandbox_connected';
  const isSyncing = st === 'syncing';

  return (
    <div className="bg-white border border-[#E3BDBF] rounded-xl p-3 space-y-2 hover:border-[#95002A] transition-colors">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0 flex-wrap">
          <span className="text-xs font-bold text-[#1E1415] whitespace-nowrap font-title">{displayName}</span>
          {status?.environment && <EnvChip env={status.environment} />}
        </div>
        <StatusBadge
          status={st}
          errorMsg={status?.error ?? null}
          missingVars={status?.missing_env_vars ?? []}
        />
      </div>

      <p className="text-[11px] text-[#5B4041] leading-snug line-clamp-2">
        {description}
      </p>

      {isConnected && status?.last_sync !== undefined && (
        <div className="text-[10px] text-[#8F6F70] font-mono">
          Last sync: {formatRelativeTime(status.last_sync)}
        </div>
      )}

      {!status && !isLoading && (
        <div className="text-[10px] text-[#8F6F70] italic">Backend unavailable — status unknown</div>
      )}

      <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
        {!isConnected && st !== 'connecting' && (
          <button
            onClick={onConnect}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3.5 py-1 text-[11px] font-semibold rounded-full bg-[#95002A] hover:bg-[#BE123C] disabled:opacity-50 disabled:cursor-not-allowed text-white transition cursor-pointer shadow-sm font-label"
          >
            {isLoading ? <Spinner /> : null}
            Connect
          </button>
        )}

        {st === 'connecting' && (
          <span className="flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold rounded-full bg-amber-50 text-[#B45309] border border-amber-300">
            <Spinner /> Connecting…
          </span>
        )}

        {isConnected && (
          <button
            onClick={onSync}
            disabled={isLoading || isSyncing}
            className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold rounded-full bg-[#FFF8F7] hover:bg-[#FFF0F0] border border-[#E3BDBF] disabled:opacity-50 disabled:cursor-not-allowed text-[#1E1415] transition cursor-pointer font-label"
          >
            {isLoading && isSyncing ? <Spinner /> : null}
            ↻ Sync Now
          </button>
        )}

        {isConnected && status?.supports_synthetic_generation && (
          <button
            onClick={onGenerate}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold rounded-full bg-[#99EFE5] hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-[#003733] transition cursor-pointer font-label"
          >
            {isLoading ? <Spinner /> : null}
            ⚗ Generate Synthetic
          </button>
        )}

        {isConnected && (
          <button
            onClick={onDisconnect}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-semibold rounded-full bg-[#FFDAD6] hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed text-[#93000A] transition cursor-pointer ml-auto font-label"
          >
            Disconnect
          </button>
        )}
      </div>
    </div>
  );
};
