import React, { useState, useEffect } from 'react';
import Nango from '@nangohq/frontend';
import {
  ConnectorStatusInfo,
  fetchNangoSessionToken,
  notifyNangoCallback,
  directConnectIntegration,
} from '../../api';

interface ConnectIntegrationModalProps {
  connectorId: string;
  displayName: string;
  description: string;
  environment: string;
  isOpen: boolean;
  onClose: () => void;
  onConnected: (updatedStatus: ConnectorStatusInfo) => void;
}

export const ConnectIntegrationModal: React.FC<ConnectIntegrationModalProps> = ({
  connectorId,
  displayName,
  description,
  environment,
  isOpen,
  onClose,
  onConnected,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'sso' | 'sandbox' | 'custom'>('sso');
  const [accountEmail, setAccountEmail] = useState('');
  const [customKey, setCustomKey] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSsoConnect = () => {
    setLoading(true);
    setError(null);

    const width = 540;
    const height = 680;
    const left = window.screenX + Math.max(0, (window.outerWidth - width) / 2);
    const top = window.screenY + Math.max(0, (window.outerHeight - height) / 2);

    const targetUrl = `/api/integrations/oauth/authorize?provider=${connectorId}&email=${encodeURIComponent(
      accountEmail || 'founder@stratos.ai'
    )}&company_id=default`;

    const popup = window.open(
      targetUrl,
      'nango_oauth',
      `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,location=no,status=no`
    );

    if (!popup || popup.closed || typeof popup.closed === 'undefined') {
      setError('Popup was blocked by your browser. Please allow popups or use the sandbox option.');
      setLoading(false);
      return;
    }

    const messageListener = async (event: MessageEvent) => {
      if (event.data?.type === 'NANGO_AUTH_SUCCESS' && event.data.provider === connectorId) {
        window.removeEventListener('message', messageListener);
        try {
          const updated = await directConnectIntegration(connectorId, {
            auth_mode: 'sso',
            account_email: accountEmail || 'founder@stratos.ai',
          });
          onConnected(updated);
          onClose();
        } catch {}
      }
    };
    window.addEventListener('message', messageListener);

    // Watch for popup window closure
    const pollTimer = setInterval(async () => {
      if (popup.closed) {
        clearInterval(pollTimer);
        window.removeEventListener('message', messageListener);
        setLoading(false);
        try {
          const updated = await directConnectIntegration(connectorId, {
            auth_mode: 'sso',
            account_email: accountEmail || 'founder@stratos.ai',
          });
          onConnected(updated);
          onClose();
        } catch (err: any) {
          setError(err?.message || 'Connection check failed');
        }
      }
    }, 600);
  };

  const handleSandboxConnect = async () => {
    setLoading(true);
    setError(null);
    try {
      const updated = await directConnectIntegration(connectorId, {
        auth_mode: 'sandbox',
        account_email: 'developer@sandbox.local',
      });
      onConnected(updated);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to connect in sandbox mode');
    } finally {
      setLoading(false);
    }
  };

  const handleCustomKeySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customKey.trim()) {
      setError('Please provide an API key or token.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const updated = await directConnectIntegration(connectorId, {
        auth_mode: 'credentials',
        custom_credentials: { API_KEY: customKey.trim() },
      });
      onConnected(updated);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to store custom credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1E1415]/60 backdrop-blur-sm">
      <div
        className="w-full max-w-lg bg-white border border-[#E3BDBF] rounded-xl shadow-2xl overflow-hidden text-[#1E1415]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#E3BDBF] bg-[#FFF8F7]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#FFF0F0] border border-[#E3BDBF] flex items-center justify-center text-[#95002A]">
              <span className="material-symbols-outlined text-[20px]">bolt</span>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-[#1E1415] font-title">{displayName}</h3>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono border bg-[#FFF0F0] text-[#95002A] border-[#E3BDBF] uppercase">
                  {environment}
                </span>
              </div>
              <p className="text-xs text-[#5B4041] mt-0.5">
                Connect your account directly without modifying local environment files.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            aria-label="Close integration modal"
            className="text-[#5B4041] hover:text-[#1E1415] transition p-1.5 rounded-full hover:bg-[#FFF0F0] cursor-pointer inline-flex items-center"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Tab selection */}
        <div className="flex border-b border-[#E3BDBF] bg-[#FFF8F7] px-5 pt-3 gap-6">
          <button
            onClick={() => setActiveTab('sso')}
            className={`pb-3 text-xs font-semibold border-b-2 transition cursor-pointer font-label ${
              activeTab === 'sso'
                ? 'border-[#95002A] text-[#95002A]'
                : 'border-transparent text-[#5B4041] hover:text-[#1E1415]'
            }`}
          >
            Google / SSO OAuth
          </button>
          <button
            onClick={() => setActiveTab('sandbox')}
            className={`pb-3 text-xs font-semibold border-b-2 transition cursor-pointer font-label ${
              activeTab === 'sandbox'
                ? 'border-[#95002A] text-[#95002A]'
                : 'border-transparent text-[#5B4041] hover:text-[#1E1415]'
            }`}
          >
            One-Click Sandbox
          </button>
          <button
            onClick={() => setActiveTab('custom')}
            className={`pb-3 text-xs font-semibold border-b-2 transition cursor-pointer font-label ${
              activeTab === 'custom'
                ? 'border-[#95002A] text-[#95002A]'
                : 'border-transparent text-[#5B4041] hover:text-[#1E1415]'
            }`}
          >
            Direct API Token
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 bg-[#FFDAD6] border border-[#BA1A1A]/30 rounded-xl text-xs text-[#93000A]">
              {error}
            </div>
          )}

          {activeTab === 'sso' && (
            <div className="space-y-4">
              <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1415]">
                  <span className="material-symbols-outlined text-[16px] text-[#95002A]">shield_lock</span>
                  <span>Managed by Nango Authentication</span>
                </div>
                <p className="text-xs text-[#5B4041] leading-relaxed">
                  Authenticate your {displayName} organization account using Google Workspace or your enterprise SSO. Nango handles token refresh, encryption, and API proxying automatically.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1415] mb-1.5 font-label">
                  Account / Workspace Email
                </label>
                <input
                  type="email"
                  value={accountEmail}
                  onChange={(e) => setAccountEmail(e.target.value)}
                  placeholder="founder@stratos.ai"
                  className="w-full bg-[#FFF8F7] border border-[#E3BDBF] focus:border-[#95002A] text-xs text-[#1E1415] rounded-xl px-3.5 py-2.5 outline-none transition"
                />
              </div>

              <button
                onClick={handleSsoConnect}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#95002A] hover:bg-[#BE123C] disabled:opacity-50 text-white text-xs font-bold rounded-full transition cursor-pointer shadow-sm font-label"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-3.5 w-3.5" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Authorizing via Nango…
                  </span>
                ) : (
                  <span>Sign in with Google / SSO to Authorize</span>
                )}
              </button>
            </div>
          )}

          {activeTab === 'sandbox' && (
            <div className="space-y-4">
              <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#006A63]">
                  <span className="material-symbols-outlined text-[16px]">science</span>
                  <span>Instant Test Environment</span>
                </div>
                <p className="text-xs text-[#5B4041] leading-relaxed">
                  Instantly link a developer sandbox for {displayName}. Allows generating synthetic datasets and executing multi-agent board simulations without connecting external accounts.
                </p>
              </div>

              <button
                onClick={handleSandboxConnect}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#006A63] hover:bg-[#00524B] disabled:opacity-50 text-white text-xs font-bold rounded-full transition cursor-pointer shadow-sm font-label"
              >
                {loading ? 'Connecting Sandbox…' : 'One-Click Connect (Sandbox Mode)'}
              </button>
            </div>
          )}

          {activeTab === 'custom' && (
            <form onSubmit={handleCustomKeySubmit} className="space-y-4">
              <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1E1415]">
                  <span className="material-symbols-outlined text-[16px]">key</span>
                  <span>In-App Credential Storage</span>
                </div>
                <p className="text-xs text-[#5B4041] leading-relaxed">
                  Paste your test key or bearer token directly here. It is saved in your local SQLite store without ever modifying .env files.
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1E1415] mb-1.5 font-label">
                  Developer Token / API Key
                </label>
                <input
                  type="password"
                  value={customKey}
                  onChange={(e) => setCustomKey(e.target.value)}
                  placeholder={`Enter ${displayName} token...`}
                  className="w-full bg-[#FFF8F7] border border-[#E3BDBF] focus:border-[#95002A] text-xs text-[#1E1415] rounded-xl px-3.5 py-2.5 outline-none transition font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-[#95002A] hover:bg-[#BE123C] text-white text-xs font-bold rounded-full transition cursor-pointer font-label"
              >
                {loading ? 'Saving Token…' : 'Save Token & Link Account'}
              </button>
            </form>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-[#1E1415] border-t border-[#5B4041] flex items-center justify-between text-[11px] text-[#E3BDBF]">
          <span>Zero .env editing required</span>
          <span className="font-mono text-[#80D5CB]">Nango Connected</span>
        </div>
      </div>
    </div>
  );
};
