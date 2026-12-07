import React, { useState, useEffect } from 'react';
import {
  fetchCompany,
  fetchHealth,
  submitDecision,
  fetchDecisionStatus,
  fetchDecisionReport,
  injectFailure,
  fetchAuthMe,
  logout,
  UserProfile,
  CompanySnapshot,
  TaskItem,
  FindingItem,
  EventItem,
  CompanyContextRecord
} from './api';
import { CompanySnapshotCard } from './components/CompanySnapshotCard';
import { MissionControl } from './components/mission/MissionControl';
import { BoardroomPanel } from './components/mission/BoardroomPanel';
import { EmptyWorkspace } from './components/EmptyWorkspace';
import { ConnectCompanyDataPage } from './components/connect/ConnectCompanyDataPage';
import { StagedFault } from './components/FailureInjectorModal';
import { DecisionReportView } from './components/DecisionReportView';
import { CalibrationView } from './components/CalibrationView';
import { CompanyGraphView } from './components/CompanyGraphView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { useEventChoreographer } from './orchestration/useEventChoreographer';
import { useOrchestrationModel } from './orchestration/useOrchestrationModel';
import {
  CompanyConnectionState,
  INITIAL_AGENT_SLOTS
} from './orchestration/integrationTypes';
import { ExecutiveProfilePill } from './components/auth/ExecutiveProfilePill';
import { VentureTwinLogo } from './components/auth/VentureTwinLogo';

export const App: React.FC = () => {
  // Authentication state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [activeTab, setActiveTab] = useState<'console' | 'connect' | 'report' | 'calibration' | 'graph'>('console');
  const [company, setCompany] = useState<CompanySnapshot | null>(null);
  const [connectionState, setConnectionState] = useState<CompanyConnectionState>({
    isDataConnected: false,
    connectedAt: null,
    company: null,
    agentSlots: INITIAL_AGENT_SLOTS
  });
  const [health, setHealth] = useState<{ llm_mode: string; provider: string; model: string } | null>(null);
  
  // Workflow state
  const [decisionQuery, setDecisionQuery] = useState('Should we launch a free plan?');
  const [currentDecisionId, setCurrentDecisionId] = useState<string | null>(null);
  const [workflowStatus, setWorkflowStatus] = useState<string>('idle');
  const [tasks, setTasks] = useState<Record<string, TaskItem>>({});
  const [findings, setFindings] = useState<FindingItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [report, setReport] = useState<any>(null);
  const [selectedFinding, setSelectedFinding] = useState<FindingItem | null>(null);
  const [stagedFault, setStagedFault] = useState<StagedFault | null>(null);
  const [playbackSpeed, setPlaybackSpeed] = useState<'cinematic' | 'instant'>('cinematic');
  const [isBoardroomOpen, setIsBoardroomOpen] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1280 : false
  );
  const [launchNotice, setLaunchNotice] = useState<string | null>(null);

  const isDataConnected = Boolean(company && connectionState.isDataConnected);
  const hasGivenPrompt = Boolean(currentDecisionId);
  const isRunMode = Boolean(currentDecisionId && workflowStatus !== 'idle');
  const isRealMode = (health?.llm_mode || '').trim() === 'real';

  // Event Choreographer for pacing live events
  const {
    choreographedEvents,
    skipToReport,
    replayCinematic,
    isProcessing: isChoreographing,
    reset: resetChoreographer
  } = useEventChoreographer(events, {
    speed: playbackSpeed,
    isRealMode
  });

  const handleTogglePlaybackSpeed = (speed: 'cinematic' | 'instant') => {
    setPlaybackSpeed(speed);
    if (speed === 'cinematic' && events.length > 0) {
      replayCinematic();
    } else if (speed === 'instant') {
      skipToReport();
    }
  };

  const handleSkipToReport = () => {
    setPlaybackSpeed('instant');
    skipToReport();
  };

  // Orchestration Model (shared between Main Stage and Boardroom Panel)
  const model = useOrchestrationModel(
    choreographedEvents,
    tasks,
    findings,
    isChoreographing ? 'running' : workflowStatus
  );

  // Check active executive session on mount
  useEffect(() => {
    fetchAuthMe()
      .then((res) => {
        if (res.authenticated && res.user) {
          setCurrentUser(res.user);
        }
      })
      .catch(() => {
        setCurrentUser(null);
      })
      .finally(() => {
        setIsCheckingAuth(false);
      });
  }, []);

  // Guard tabs: if user has not given a prompt, restrict to console (allow connect tab anytime)
  useEffect(() => {
    if (!hasGivenPrompt && activeTab !== 'console' && activeTab !== 'connect') {
      setActiveTab('console');
    }
  }, [hasGivenPrompt, activeTab]);

  // Allow Escape key to dismiss Finding Inspector modal cleanly
  useEffect(() => {
    if (!selectedFinding) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedFinding(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedFinding]);

  // Data-first onboarding: only fetch health status on login.
  // DO NOT automatically fetch or initialize synthetic company data.
  useEffect(() => {
    if (currentUser) {
      fetchHealth().then(setHealth).catch(console.error);
    }
  }, [currentUser]);

  // Poll workflow status when a decision is active
  useEffect(() => {
    if (!currentDecisionId || report) return;

    const interval = setInterval(async () => {
      try {
        const data = await fetchDecisionStatus(currentDecisionId);
        setWorkflowStatus(data.status);
        if (data.tasks) setTasks(data.tasks);
        if (data.findings) setFindings(data.findings);

        if (data.has_report || data.status === 'completed' || data.status === 'degraded') {
          try {
            const rep = await fetchDecisionReport(currentDecisionId);
            if (rep) {
              setReport(rep);
              clearInterval(interval);
            }
          } catch (e) {
            // Report is still generating in background, keep polling
          }
        } else if (data.status === 'failed') {
          clearInterval(interval);
        }
      } catch (err) {
        console.error(err);
      }
    }, 500);

    return () => clearInterval(interval);
  }, [currentDecisionId, report]);

  // Connect to SSE stream
  useEffect(() => {
    if (!currentDecisionId) return;

    const seenKeys = new Set<string>();
    const eventSource = new EventSource(`/api/decisions/${currentDecisionId}/stream`);
    eventSource.onmessage = (e) => {
      try {
        const parsed = JSON.parse(e.data);
        const evtKey = `${parsed.ts ?? ''}_${parsed.type ?? ''}_${parsed.agent ?? ''}_${parsed.payload?.task_id ?? ''}_${parsed.payload?.simulation_id ?? ''}_${parsed.payload?.attempt ?? ''}`;
        if (!seenKeys.has(evtKey)) {
          seenKeys.add(evtKey);
          setEvents((prev) => [...prev, parsed]);
        }

        if (parsed.type === 'report_ready' || parsed.type === 'workflow_completed' || parsed.type === 'workflow_degraded') {
          fetchDecisionStatus(currentDecisionId).then((data) => {
            setWorkflowStatus(data.status);
            if (data.tasks) setTasks(data.tasks);
            if (data.findings) setFindings(data.findings);
          }).catch(console.error);

          fetchDecisionReport(currentDecisionId).then((rep) => {
            if (rep) setReport(rep);
          }).catch(console.error);

          if (parsed.type === 'workflow_completed' || parsed.type === 'workflow_degraded') {
            eventSource.close();
          }
        }
      } catch (err) {
        console.error('SSE parse error:', err);
      }
    };
    eventSource.onerror = () => {
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, [currentDecisionId]);

  // Connect company data (prepared for future integration & onboarding panel)
  const handleConnectCompanyData = async (sourceData?: CompanySnapshot) => {
    try {
      const data = sourceData || (await fetchCompany());
      setCompany(data);
      setConnectionState({
        isDataConnected: true,
        connectedAt: new Date().toISOString(),
        company: data,
        agentSlots: {
          cfo: { ...INITIAL_AGENT_SLOTS.cfo, status: 'connected', connectedSourceId: 'company_financials', lastSyncAt: new Date().toISOString() },
          growth: { ...INITIAL_AGENT_SLOTS.growth, status: 'connected', connectedSourceId: 'funnel_telemetry', lastSyncAt: new Date().toISOString() },
          cto: { ...INITIAL_AGENT_SLOTS.cto, status: 'connected', connectedSourceId: 'cloud_infrastructure', lastSyncAt: new Date().toISOString() },
          customer: { ...INITIAL_AGENT_SLOTS.customer, status: 'connected', connectedSourceId: 'customer_metrics', lastSyncAt: new Date().toISOString() },
          product: { ...INITIAL_AGENT_SLOTS.product, status: 'connected', connectedSourceId: 'tier_matrix', lastSyncAt: new Date().toISOString() }
        }
      });
    } catch (err) {
      console.error('Failed to connect company data:', err);
    }
  };

  const handleCompanyContextSaved = async (context: CompanyContextRecord) => {
    try {
      const baseSnapshot = await fetchCompany();
      const enrichedSnapshot: CompanySnapshot = {
        ...baseSnapshot,
        company_name: context.company_name || baseSnapshot.company_name,
        stage: context.stage || baseSnapshot.stage
      };
      await handleConnectCompanyData(enrichedSnapshot);
    } catch {
      await handleConnectCompanyData();
    }
  };

  const handleDisconnectCompanyData = () => {
    setCompany(null);
    setConnectionState({
      isDataConnected: false,
      connectedAt: null,
      company: null,
      agentSlots: INITIAL_AGENT_SLOTS
    });
    handleResetToNewQuestion();
  };

  const handleLaunchDecision = async (queryToUse?: string) => {
    // Unfreeze everything: connect baseline company telemetry if not yet connected
    if (!isDataConnected || !company) {
      await handleConnectCompanyData();
    }
    const q = queryToUse || decisionQuery || 'Should we launch a free plan?';
    try {
      setLaunchNotice(null);
      setWorkflowStatus('running');
      setTasks({});
      setFindings([]);
      setEvents([]);
      setReport(null);
      resetChoreographer();

      const res = await submitDecision(q, undefined, stagedFault || undefined);
      if (res.status === 'needs_clarification') {
        setWorkflowStatus('idle');
        const opts = (res.options || []).join(', ');
        setLaunchNotice(`${res.clarification_prompt}${opts ? ` Suggested: ${opts}` : ''}`);
        return;
      }
      setCurrentDecisionId(res.decision_id);
      setStagedFault(null);
      setActiveTab('console');
    } catch (err: any) {
      setLaunchNotice(`Launch error: ${err.message}`);
      setWorkflowStatus('idle');
    }
  };

  const handleResetToNewQuestion = () => {
    setCurrentDecisionId(null);
    setWorkflowStatus('idle');
    setTasks({});
    setFindings([]);
    setEvents([]);
    setReport(null);
    setSelectedFinding(null);
    resetChoreographer();
  };

  const handleInjectFault = async (agent: string, mode: string, persist: boolean = false, failAttempts: number = 1) => {
    if (!currentDecisionId) {
      throw new Error('No active decision running. Please submit a question first.');
    }
    await injectFailure(currentDecisionId, agent, mode, persist, failAttempts);
  };

  const handleOpenReport = async () => {
    setActiveTab('report');
    if (!report && currentDecisionId) {
      try {
        const rep = await fetchDecisionReport(currentDecisionId);
        if (rep) setReport(rep);
      } catch (e) {
        console.warn('Report fetch notice:', e);
      }
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (e) {
      console.warn('Logout notice:', e);
    } finally {
      setCurrentUser(null);
      setCompany(null);
      setConnectionState({
        isDataConnected: false,
        connectedAt: null,
        company: null,
        agentSlots: INITIAL_AGENT_SLOTS
      });
      handleResetToNewQuestion();
      window.location.assign('/login');
    }
  };

  useEffect(() => {
    if (!isCheckingAuth && !currentUser) {
      window.location.replace('/login');
    }
  }, [isCheckingAuth, currentUser]);

  if (isCheckingAuth || !currentUser) {
    return (
      <div className="min-h-screen bg-[#FFFFFF] vt-swiss-grid flex flex-col items-center justify-center text-[#1E1415] select-none">
        <VentureTwinLogo size="hero" pulsing={true} glow={true} showSubtitle={true} />
        <div className="mt-8 flex items-center gap-2.5 text-xs font-mono text-[#95002A] uppercase tracking-widest">
          <div className="w-2 h-2 rounded-full bg-[#95002A] animate-ping" />
          <span>{isCheckingAuth ? 'Verifying Executive Session...' : 'Redirecting to Sign In...'}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#1E1415] flex flex-col font-body select-none overflow-hidden h-screen">
      {/* 1. VentureTwin Navigation Bar (Aligned with Landing & Login Swiss Editorial Header) */}
      <header className="border-b border-[#E3BDBF] bg-[#FFFFFF]/95 backdrop-blur-md select-none sticky top-0 z-50 shrink-0 h-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-full flex items-center justify-between gap-2 sm:gap-4">
          {/* Left: VentureTwin Logo & Navigation Tabs */}
          <div className="flex items-center gap-3 shrink-0">
            <a href="/" title="Back to Stratos Landing Page" className="shrink-0">
              <VentureTwinLogo size="nav" showText={true} badgeText="" />
            </a>

            <div className="h-5 w-[1px] bg-[#E3BDBF] hidden md:block shrink-0" />

            {/* Clean Single-Row Swiss Navigation Pills */}
            <nav aria-label="Primary Workspace Views" className="flex items-center gap-1 bg-[#FFF8F7] p-1 rounded-full border border-[#E3BDBF] shrink-0">
              <button
                onClick={() => setActiveTab('console')}
                className={`px-2.5 lg:px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer font-label flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  activeTab === 'console'
                    ? 'text-white font-semibold bg-[#95002A] shadow-sm'
                    : 'text-[#5B4041] hover:text-[#95002A] hover:bg-[#FFF0F0]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">terminal</span>
                <span>Console</span>
              </button>
              <button
                disabled={!isDataConnected || !hasGivenPrompt || (workflowStatus === 'running' && !report)}
                onClick={handleOpenReport}
                title={
                  !isDataConnected
                    ? 'Connect company data to unlock decision reports'
                    : !hasGivenPrompt
                    ? 'Please submit a prompt in the Decision Console first'
                    : !report && workflowStatus === 'running'
                    ? 'Report will be available once the simulation completes'
                    : 'View verified decision report'
                }
                className={`px-2.5 lg:px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer font-label flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  !isDataConnected || !hasGivenPrompt || (workflowStatus === 'running' && !report)
                    ? 'opacity-40 cursor-not-allowed text-[#8F6F70]'
                    : activeTab === 'report'
                    ? 'text-white font-semibold bg-[#95002A] shadow-sm'
                    : 'text-[#5B4041] hover:text-[#95002A] hover:bg-[#FFF0F0]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">description</span>
                <span>Report</span>
                {report && (
                  <span className={`material-symbols-outlined text-[13px] ${activeTab === 'report' ? 'text-[#99EFE5]' : 'text-[#006A63]'}`}>
                    check_circle
                  </span>
                )}
                {!report && workflowStatus === 'running' && <span className="w-1.5 h-1.5 rounded-full bg-[#95002A] animate-pulse" />}
              </button>
              <button
                disabled={!isDataConnected || !hasGivenPrompt}
                onClick={() => {
                  if (!isDataConnected || !hasGivenPrompt) return;
                  setActiveTab('calibration');
                }}
                title={
                  !isDataConnected
                    ? 'Connect company data to unlock calibration memory'
                    : !hasGivenPrompt
                    ? 'Please submit a prompt in the Decision Console first'
                    : 'View decision calibration & outcome memory'
                }
                className={`px-2.5 lg:px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer font-label flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  !isDataConnected || !hasGivenPrompt
                    ? 'opacity-40 cursor-not-allowed text-[#8F6F70]'
                    : activeTab === 'calibration'
                    ? 'text-white font-semibold bg-[#95002A] shadow-sm'
                    : 'text-[#5B4041] hover:text-[#95002A] hover:bg-[#FFF0F0]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">explore</span>
                <span>Calibration</span>
              </button>
              <button
                disabled={!isDataConnected || !hasGivenPrompt}
                onClick={() => {
                  if (!isDataConnected || !hasGivenPrompt) return;
                  setActiveTab('graph');
                }}
                title={
                  !isDataConnected
                    ? 'Connect company data to unlock company graph'
                    : !hasGivenPrompt
                    ? 'Please submit a prompt in the Decision Console first'
                    : 'View company dependency graph'
                }
                className={`px-2.5 lg:px-3 py-1 rounded-full text-xs font-medium transition cursor-pointer font-label flex items-center gap-1.5 whitespace-nowrap shrink-0 ${
                  !isDataConnected || !hasGivenPrompt
                    ? 'opacity-40 cursor-not-allowed text-[#8F6F70]'
                    : activeTab === 'graph'
                    ? 'text-white font-semibold bg-[#95002A] shadow-sm'
                    : 'text-[#5B4041] hover:text-[#95002A] hover:bg-[#FFF0F0]'
                }`}
              >
                <span className="material-symbols-outlined text-[15px]">hub</span>
                <span>Graph</span>
              </button>
            </nav>
          </div>

          {/* Right: Company Data Pill, Try Simulation Button, Boardroom Dock Toggle & Executive User Profile */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setActiveTab('connect')}
              className={`hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-mono border transition cursor-pointer whitespace-nowrap ${
                activeTab === 'connect'
                  ? 'bg-[#FFF0F0] text-[#95002A] border-[#95002A]'
                  : isDataConnected && company
                  ? 'bg-[#99EFE5]/45 text-[#003733] border-[#006A63]/30 hover:bg-[#99EFE5]/70'
                  : 'bg-[#FFF8F7] text-[#95002A] border-[#E3BDBF] hover:bg-[#FFF0F0]'
              }`}
              title="Manage or switch connected company telemetry"
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isDataConnected && company ? 'bg-[#006A63]' : 'bg-[#95002A] animate-pulse'}`} />
              <span>{isDataConnected && company ? company.company_name : 'Connect Data'}</span>
            </button>

            <button
              onClick={async () => {
                setActiveTab('console');
                await handleLaunchDecision('Should we launch a free plan?');
              }}
              disabled={workflowStatus === 'running'}
              className={`px-3.5 py-1.5 rounded-full text-xs font-label font-semibold transition flex items-center gap-1.5 cursor-pointer shadow-sm whitespace-nowrap shrink-0 ${
                workflowStatus === 'running'
                  ? 'bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF] cursor-not-allowed'
                  : 'bg-[#95002A] hover:bg-[#BE123C] text-white'
              }`}
              title={
                workflowStatus === 'running'
                  ? 'Simulation in progress...'
                  : 'Unfreeze and test 11-node executive DAG simulation'
              }
            >
              {workflowStatus === 'running' ? (
                <>
                  <span className="w-2 h-2 rounded-full bg-[#95002A] animate-ping" />
                  <span>Simulating...</span>
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[15px]">play_arrow</span>
                  <span>Try Simulation</span>
                </>
              )}
            </button>

            <button
              onClick={() => setIsBoardroomOpen(!isBoardroomOpen)}
              className={`px-2.5 lg:px-3 py-1.5 rounded-full text-xs font-mono transition flex items-center gap-1.5 cursor-pointer border whitespace-nowrap shrink-0 ${
                isBoardroomOpen
                  ? 'bg-[#1E1415] text-[#FFF8F7] border-[#1E1415] font-semibold shadow-sm'
                  : 'bg-[#FFF8F7] text-[#5B4041] border-[#E3BDBF] hover:text-[#1E1415] hover:bg-[#FFF0F0]'
              }`}
              title="Toggle Boardroom Copilot Drawer"
            >
              <span className="material-symbols-outlined text-[15px]">forum</span>
              <span className="hidden lg:inline">Boardroom</span>
            </button>

            <ExecutiveProfilePill user={currentUser} onLogout={handleLogout} />
          </div>
        </div>
      </header>

      {/* 2. Main Workspace Layout Area (Flex Row) */}
      <div className="flex-1 flex overflow-hidden min-h-0 relative">
        {/* Left / Center Main Canvas (flex-1) */}
        <main className="flex-1 min-w-0 overflow-y-auto px-4 sm:px-6 py-5 bg-[#FFFFFF] vt-swiss-grid">
          <div className="max-w-[1200px] mx-auto w-full space-y-5">
          <ErrorBoundary onReset={() => setActiveTab('console')}>
            {launchNotice && (
              <div className="bg-[#FFF0F0] border border-[#95002A]/40 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-[#93000A]">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[16px]">info</span>
                  <span>{launchNotice}</span>
                </div>
                <button
                  onClick={() => setLaunchNotice(null)}
                  className="text-[#95002A] hover:bg-white rounded-full p-1 transition cursor-pointer inline-flex items-center"
                  title="Dismiss notice"
                >
                  <span className="material-symbols-outlined text-[15px]">close</span>
                </button>
              </div>
            )}
            {activeTab === 'connect' ? (
              <ConnectCompanyDataPage
                onCompanyConnected={handleCompanyContextSaved}
                onNavigateToConsole={() => setActiveTab('console')}
              />
            ) : !isDataConnected || !company ? (
              <EmptyWorkspace
                onConnectData={() => setActiveTab('connect')}
                onQuickSimulate={async () => {
                  setActiveTab('console');
                  await handleLaunchDecision('Should we launch a free plan?');
                }}
              />
            ) : (
              <>
                {/* Swiss Editorial Workspace Eyebrow */}
                <div className="flex flex-wrap items-end justify-between gap-3 pb-1 border-b border-[#E3BDBF]/70">
                  <div>
                    <div className="font-mono text-[10px] font-bold tracking-[0.14em] uppercase text-[#95002A]">
                      {activeTab === 'console'
                        ? '01 / Executive Decision Console'
                        : activeTab === 'report'
                        ? '02 / Verified Decision Report'
                        : activeTab === 'calibration'
                        ? '03 / Calibration & Outcome Memory'
                        : '04 / Company Dependency Graph'}
                    </div>
                    <h1 className="font-headline text-xl sm:text-2xl font-bold tracking-tight text-[#1E1415] mt-0.5">
                      {activeTab === 'console'
                        ? `${company.company_name} Flight Simulator`
                        : activeTab === 'report'
                        ? 'Boardroom Audit & Monte Carlo Synthesis'
                        : activeTab === 'calibration'
                        ? 'Post-Decision Reality Check & Bias Calibration'
                        : 'Causal Telemetry & Risk Surface'}
                    </h1>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono text-[#5B4041]">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
                      workflowStatus === 'running' || isChoreographing
                        ? 'bg-[#FFF0F0] text-[#95002A] border-[#95002A]/40 font-semibold'
                        : 'bg-[#FFF8F7] text-[#003733] border-[#006A63]/30'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${workflowStatus === 'running' || isChoreographing ? 'bg-[#95002A]' : 'bg-[#006A63]'}`} />
                      <span>{workflowStatus === 'running' || isChoreographing ? 'Simulating Waves' : isRunMode ? 'Run Sealed' : 'Standby Ready'}</span>
                    </span>
                  </div>
                </div>

                {/* Mode & Health Banners */}
                {((health?.llm_mode || '').trim() === 'real') && (
                  <div className="bg-[#99EFE5]/35 border border-[#006A63]/30 rounded-xl px-3.5 py-2 flex items-center justify-between text-xs text-[#003733]">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#006A63] text-white font-bold uppercase tracking-wider text-[10px] font-mono">
                        Live LLM Mode
                      </span>
                      <span>
                        Connected to {health?.provider} ({health?.model}) with live multi-agent orchestration.
                      </span>
                    </div>
                    <span className="text-[11px] text-[#006A63] font-mono font-semibold">LLM_MODE=real</span>
                  </div>
                )}

                {((health?.llm_mode || '').trim() === 'mock') && (
                  <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl px-3.5 py-2 flex items-center justify-between text-xs text-[#1E1415]">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF] font-bold uppercase tracking-wider text-[10px] font-mono">
                        Deterministic Mock Mode
                      </span>
                      <span className="text-[#5B4041]">
                        Specialist agents compute structured assumptions from telemetry. Use the Boardroom panel to run strategic questions.
                      </span>
                    </div>
                    <span className="text-[11px] text-[#95002A] font-mono hidden sm:inline font-semibold">LLM_MODE=mock</span>
                  </div>
                )}

                {workflowStatus === 'degraded' && (
                  <div className="bg-[#FFDAD6] border border-[#BA1A1A]/40 rounded-xl px-3.5 py-2 flex items-center justify-between text-xs text-[#93000A]">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#BA1A1A] text-white font-bold uppercase tracking-wider text-[10px] font-mono">
                        Degraded Execution
                      </span>
                      <span>
                        One or more agent processes encountered unrecoverable runtime faults. Backup Analyst estimates applied.
                      </span>
                    </div>
                    <span className="text-[11px] text-[#93000A] font-mono font-semibold">Workflow Degraded</span>
                  </div>
                )}

                {/* Company Snapshot Card: Compact ticker in run mode, full card in idle */}
                <CompanySnapshotCard
                  snapshot={company}
                  compact={isRunMode}
                  onSwitchCompany={() => setActiveTab('connect')}
                  onDisconnect={handleDisconnectCompanyData}
                />

                {/* Tab 1: Decision Console (Mission Control Canvas) */}
                {activeTab === 'console' && (
                  <MissionControl
                    choreographedEvents={choreographedEvents}
                    rawEvents={events}
                    tasks={tasks}
                    findings={findings}
                    workflowStatus={workflowStatus}
                    playbackSpeed={playbackSpeed}
                    isChoreographing={isChoreographing}
                    onTogglePlaybackSpeed={handleTogglePlaybackSpeed}
                    onSkipToReport={handleSkipToReport}
                    onOpenReport={handleOpenReport}
                    onInspectFinding={setSelectedFinding}
                    onInjectFault={handleInjectFault}
                    stagedFault={stagedFault}
                    onSetStagedFault={setStagedFault}
                    model={model}
                  />
                )}

                {/* Tab 2: Decision Report */}
                {activeTab === 'report' && (
                  hasGivenPrompt && report ? (
                    <DecisionReportView
                      report={report}
                      decisionId={currentDecisionId || ''}
                      onApprovalDone={() => setActiveTab('calibration')}
                    />
                  ) : (
                    <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-12 text-center shadow-sm space-y-4">
                      <div className="w-12 h-12 mx-auto rounded-full bg-[#FFF0F0] border border-[#E3BDBF] flex items-center justify-center text-[#95002A]">
                        <span className="material-symbols-outlined text-[24px]">lock</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#1E1415] font-headline">Decision Report Unavailable</h3>
                      <p className="text-sm text-[#5B4041] max-w-md mx-auto">
                        {!hasGivenPrompt
                          ? 'Please submit a strategic question prompt in the Boardroom panel on the right first to generate a decision report.'
                          : 'Simulation is currently running. The verified decision report will be available once all agent analysis waves complete.'}
                      </p>
                      <button
                        onClick={() => setActiveTab('console')}
                        className="px-5 py-2 bg-[#95002A] hover:bg-[#BE123C] text-white font-semibold text-xs rounded-full shadow-sm transition cursor-pointer font-label"
                      >
                        Go to Decision Console
                      </button>
                    </div>
                  )
                )}

                {/* Tab 3: Calibration & Outcome Memory */}
                {activeTab === 'calibration' && (
                  hasGivenPrompt ? (
                    <CalibrationView />
                  ) : (
                    <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-12 text-center shadow-sm space-y-4">
                      <div className="w-12 h-12 mx-auto rounded-full bg-[#FFF0F0] border border-[#E3BDBF] flex items-center justify-center text-[#95002A]">
                        <span className="material-symbols-outlined text-[24px]">lock</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#1E1415] font-headline">Calibration &amp; Memory Locked</h3>
                      <p className="text-sm text-[#5B4041] max-w-md mx-auto">
                        Please submit a strategic question prompt in the Boardroom panel on the right first to initialize simulation telemetry and calibration memory.
                      </p>
                      <button
                        onClick={() => setActiveTab('console')}
                        className="px-5 py-2 bg-[#95002A] hover:bg-[#BE123C] text-white font-semibold text-xs rounded-full shadow-sm transition cursor-pointer font-label"
                      >
                        Go to Decision Console
                      </button>
                    </div>
                  )
                )}

                {/* Tab 4: Company Graph */}
                {activeTab === 'graph' && (
                  hasGivenPrompt ? (
                    <CompanyGraphView />
                  ) : (
                    <div className="bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl p-12 text-center shadow-sm space-y-4">
                      <div className="w-12 h-12 mx-auto rounded-full bg-[#FFF0F0] border border-[#E3BDBF] flex items-center justify-center text-[#95002A]">
                        <span className="material-symbols-outlined text-[24px]">lock</span>
                      </div>
                      <h3 className="text-lg font-bold text-[#1E1415] font-headline">Company Graph Locked</h3>
                      <p className="text-sm text-[#5B4041] max-w-md mx-auto">
                        Please submit a strategic question prompt in the Boardroom panel on the right first to inspect the company dependency graph for your scenario.
                      </p>
                      <button
                        onClick={() => setActiveTab('console')}
                        className="px-5 py-2 bg-[#95002A] hover:bg-[#BE123C] text-white font-semibold text-xs rounded-full shadow-sm transition cursor-pointer font-label"
                      >
                        Go to Decision Console
                      </button>
                    </div>
                  )
                )}
              </>
            )}
          </ErrorBoundary>
          </div>
        </main>

        {/* Backdrop for Boardroom Drawer on < xl screens */}
        {isBoardroomOpen && (
          <div
            className="fixed inset-0 top-16 bottom-8 z-30 bg-[#1E1415]/25 backdrop-blur-[1px] xl:hidden"
            onClick={() => setIsBoardroomOpen(false)}
          />
        )}

        {/* Right Fixed Panel: The Cursor Boardroom Agent */}
        <BoardroomPanel
          decisionQuery={decisionQuery}
          setDecisionQuery={setDecisionQuery}
          onLaunchDecision={handleLaunchDecision}
          onReset={handleResetToNewQuestion}
          workflowStatus={workflowStatus}
          playbackSpeed={playbackSpeed}
          onTogglePlaybackSpeed={handleTogglePlaybackSpeed}
          onSkipToReport={handleSkipToReport}
          onOpenReport={handleOpenReport}
          onInspectFinding={setSelectedFinding}
          stagedFault={stagedFault}
          messages={model.messages}
          simMatrix={model.simMatrix}
          completedSimCount={model.completedSimCount}
          hasGivenPrompt={hasGivenPrompt}
          llmMode={health?.llm_mode}
          llmModel={health?.model}
          isOpen={isBoardroomOpen}
          onToggleOpen={() => setIsBoardroomOpen(!isBoardroomOpen)}
          isDataConnected={isDataConnected}
          onConnectData={() => setActiveTab('connect')}
        />
      </div>

      {/* 3. High-Contrast Obsidian Status Bar */}
      <footer className="h-8 bg-[#1E1415] border-t border-[#5B4041] px-4 flex items-center justify-between text-[11px] font-mono text-[#E3BDBF] select-none shrink-0 z-30">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#80D5CB]" />
            <span>Boardroom: {isDataConnected ? `${model.activeAgentsCount}/7 Active` : 'Awaiting Data'}</span>
          </span>
        </div>

        <div className="flex items-center gap-3">
          {isDataConnected && company ? (
            <span className="hidden md:inline text-[#FFF8F7] tabular-nums">
              {company.company_name} ({company.stage}) · {company.runway_months.toFixed(1)}mo Runway
            </span>
          ) : (
            <span className="hidden md:inline text-[#E3BDBF] font-mono text-[10px] flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#FFB2B7]" />
              <span>No company data connected</span>
            </span>
          )}
          <span className="text-[#5B4041] hidden md:inline">|</span>
          <span className="text-[#80D5CB] font-semibold">
            LLM_MODE={health?.llm_mode || 'mock'}
          </span>
        </div>
      </footer>

      {/* Finding Inspector Modal */}
      {selectedFinding && (
        <div className="fixed inset-0 bg-[#1E1415]/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#E3BDBF] rounded-xl max-w-2xl w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E3BDBF]">
              <div className="flex items-center gap-2">
                <span className="text-base font-bold text-[#1E1415] uppercase font-title">{selectedFinding.agent || 'Agent'} Finding</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full font-mono bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF]">
                  {selectedFinding.task_id || ''}
                </span>
                {selectedFinding.recovered_via_backup && (
                  <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-semibold bg-[#99EFE5] text-[#003733]">
                    <span className="material-symbols-outlined text-[14px]">shield</span>
                    <span>Recovered by Backup Analyst</span>
                  </span>
                )}
                {selectedFinding.degraded && (
                  <span className="inline-flex items-center gap-1 text-xs px-2.5 py-0.5 rounded-full font-semibold bg-[#FFDAD6] text-[#93000A]">
                    <span className="material-symbols-outlined text-[14px]">warning</span>
                    <span>Degraded Prior</span>
                  </span>
                )}
              </div>
              <button
                onClick={() => setSelectedFinding(null)}
                className="text-[#5B4041] hover:text-[#1E1415] p-1 rounded-full hover:bg-[#FFF0F0] transition cursor-pointer inline-flex items-center"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div>
              <div className="text-xs font-semibold text-[#5B4041] uppercase tracking-wider mb-1 font-mono">Core Claim</div>
              <div className="text-sm text-[#1E1415] bg-[#FFF8F7] p-3.5 rounded-lg border border-[#E3BDBF]">
                {selectedFinding.claim || 'No claim recorded'}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <div>
                <span className="text-[#5B4041]">Recommendation:</span>{' '}
                <span className="font-bold text-[#1E1415] capitalize">{String(selectedFinding.recommendation || 'proceed').replace(/_/g, ' ')}</span>
              </div>
              <div>
                <span className="text-[#5B4041]">Confidence:</span>{' '}
                <span className="font-bold text-[#006A63] font-mono">{(Number(selectedFinding.confidence ?? 0.5) * 100).toFixed(0)}%</span>
              </div>
            </div>

            {selectedFinding.assumptions?.length > 0 && (
              <div>
                <div className="text-xs font-semibold text-[#5B4041] uppercase tracking-wider mb-1.5 font-mono">Proposed Assumptions</div>
                <div className="space-y-2">
                  {selectedFinding.assumptions.map((asm: any, idx: number) => (
                    <div key={idx} className="p-2.5 bg-[#FFF8F7] rounded-lg border border-[#E3BDBF] text-xs font-mono">
                      <div className="flex justify-between text-[#1E1415] font-semibold font-title">
                        <span>{asm.name}</span>
                        <span className="text-[#5B4041] font-mono">[{asm.low} - {asm.base} - {asm.high}] {asm.unit}</span>
                      </div>
                      <div className="text-[10px] text-[#8F6F70] mt-1">
                        Provenance: <span className="text-[#006A63] font-semibold font-sans">{asm.provenance}</span> | Source: {asm.source_ref || 'None'}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2 flex items-center justify-between">
              {(selectedFinding.recovered_via_backup || selectedFinding.degraded) ? (
                <button
                  onClick={async () => {
                    try {
                      await handleInjectFault(selectedFinding.agent, 'heal');
                      setSelectedFinding(null);
                    } catch (e: any) {
                      console.error(e);
                    }
                  }}
                  className="px-4 py-1.5 bg-[#99EFE5] hover:opacity-90 text-[#003733] text-xs font-semibold rounded-full transition flex items-center gap-1.5 cursor-pointer font-label"
                >
                  <span className="material-symbols-outlined text-[15px]">shield</span>
                  <span>Re-inject &amp; Restore Primary {selectedFinding.agent}</span>
                </button>
              ) : <div />}
              <button
                onClick={() => setSelectedFinding(null)}
                className="px-4 py-1.5 bg-[#95002A] hover:bg-[#BE123C] text-white text-xs font-semibold rounded-full transition cursor-pointer font-label"
              >
                Close Inspector
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
