import React, { useRef, useEffect, useState, useCallback, useMemo } from 'react';
import { WarRoomMessage, SimulationCell } from '../../orchestration/useOrchestrationModel';
import { FindingItem, chatWithAgent, AgentChatResponse, fetchRoutingDecision, SupervisorRoutingDecision } from '../../api';
import { StagedFault } from '../FailureInjectorModal';
import { FindingBubble } from './messages/FindingBubble';
import { SkepticChallenge } from './messages/SkepticChallenge';
import { RebuttalBubble } from './messages/RebuttalBubble';
import { ConflictCard } from './messages/ConflictCard';
import { SimulationMatrix } from './messages/SimulationMatrix';
import { VerificationChecklist } from './messages/VerificationChecklist';
import { SystemNotice } from './messages/SystemNotice';
import { SealedCard } from './messages/SealedCard';
import { DirectAgentChatBubble } from './messages/DirectAgentChatBubble';

export interface BoardroomPanelProps {
  decisionQuery: string;
  setDecisionQuery: (q: string) => void;
  onLaunchDecision?: (queryToUse?: string) => void;
  onReset: () => void;
  workflowStatus: string;
  playbackSpeed?: 'cinematic' | 'instant';
  onTogglePlaybackSpeed?: (speed: 'cinematic' | 'instant') => void;
  onSkipToReport: () => void;
  onOpenReport: () => void;
  onInspectFinding?: (finding: FindingItem) => void;
  stagedFault: StagedFault | null;
  messages: WarRoomMessage[];
  simMatrix: SimulationCell[];
  completedSimCount: number;
  hasGivenPrompt: boolean;
  llmMode?: string;
  llmModel?: string;
  isOpen: boolean;
  onToggleOpen: () => void;
  isDataConnected?: boolean;
  onConnectData?: () => void;
}

export interface BoardroomOption {
  id: string;
  label: string;
  shortLabel: string;
  role: string;
  icon: string;
  color: string;
  description: string;
  placeholder: string;
  presets: string[];
}

export const BOARDROOM_OPTIONS: BoardroomOption[] = [
  {
    id: 'board',
    label: 'Whole Board (Consensus)',
    shortLabel: 'Whole Board',
    role: 'Multi-Agent Collective',
    icon: 'public',
    color: 'text-[#95002A]',
    description: 'Executive consensus across all functional specialists',
    placeholder: 'Ask the Board any strategic SaaS question...',
    presets: [
      'Should we launch a free plan?',
      'Should we raise Starter price by 20%?',
      'Can we introduce an enterprise tier?',
      'How do we reduce customer churn?'
    ]
  },
  {
    id: 'supervisor',
    label: 'Supervisor',
    shortLabel: 'Supervisor',
    role: 'Executive Chief of Staff',
    icon: 'adjust',
    color: 'text-[#006A63]',
    description: 'Strategic framing, cross-departmental scope & trade-off synthesis',
    placeholder: 'Ask Supervisor about strategic framing and departmental trade-offs...',
    presets: [
      'What is our highest-priority company objective?',
      'Where is the biggest conflict across executives?',
      'Synthesize our executive trade-offs for Q3'
    ]
  },
  {
    id: 'cfo',
    label: 'CFO Agent',
    shortLabel: 'CFO',
    role: 'Chief Financial Officer',
    icon: 'account_balance',
    color: 'text-[#006A63]',
    description: 'Cash reserves, burn rate, runway months, pricing floors & margin models',
    placeholder: 'Ask CFO about cash runway, burn rate, pricing floors, CAC:LTV...',
    presets: [
      'What is our verified runway and cash balance?',
      'Can we afford hiring 2 full-time engineers?',
      'What is our CAC payback period and margins?'
    ]
  },
  {
    id: 'growth',
    label: 'Growth Agent',
    shortLabel: 'Growth',
    role: 'VP Growth & CMO',
    icon: 'trending_up',
    color: 'text-[#006A63]',
    description: 'Visitor traffic, trial conversion, acquisition funnels & blended CAC',
    placeholder: 'Ask Growth about visitor traffic, trial conversion, CAC payback...',
    presets: [
      'How is our trial-to-paid conversion pacing?',
      'What is our blended CAC across channels?',
      'How do we scale monthly visitor traffic?'
    ]
  },
  {
    id: 'cto',
    label: 'CTO Agent',
    shortLabel: 'CTO',
    role: 'Chief Technology Officer',
    icon: 'memory',
    color: 'text-[#95002A]',
    description: 'Cloud compute expense, server hosting bills & scaling infrastructure',
    placeholder: 'Ask CTO about cloud infrastructure bills, compute costs, uptime...',
    presets: [
      'What is our monthly cloud compute spend?',
      'What is infra cost per active paid user?',
      'Can our infra handle a 10x traffic spike?'
    ]
  },
  {
    id: 'customer',
    label: 'Customer Success',
    shortLabel: 'Customer Success',
    role: 'VP Customer Success',
    icon: 'support_agent',
    color: 'text-[#006A63]',
    description: 'Customer churn cohorts, retention dynamics & support ticket load',
    placeholder: 'Ask Customer Success about churn cohorts, retention, support load...',
    presets: [
      'What is our monthly logo churn rate?',
      'Are support tickets within FTE capacity?',
      'What are top reasons for customer cancellation?'
    ]
  },
  {
    id: 'product',
    label: 'Product Agent',
    shortLabel: 'Product',
    role: 'Chief Product Officer',
    icon: 'inventory_2',
    color: 'text-[#95002A]',
    description: 'Plan tier packaging, feature limit gating & self-serve upgrade velocity',
    placeholder: 'Ask Product about feature limits, plan tier packaging, self-serve...',
    presets: [
      'What are our current pricing tiers?',
      'Which features should be enterprise-gated?',
      'How do we accelerate self-serve upgrades?'
    ]
  },
  {
    id: 'skeptic',
    label: 'Skeptic Agent',
    shortLabel: 'Skeptic',
    role: 'Independent Risk Auditor',
    icon: 'gavel',
    color: 'text-[#95002A]',
    description: 'Devil\'s advocate stress-testing, downside vulnerabilities & market risks',
    placeholder: 'Ask Skeptic to challenge assumptions or stress-test downside risks...',
    presets: [
      'What is our single biggest point of vulnerability?',
      'What happens if macro churn spikes to 5%?',
      'How could competitors retaliate against our pricing?'
    ]
  }
];

export const BoardroomPanel: React.FC<BoardroomPanelProps> = ({
  decisionQuery,
  setDecisionQuery,
  onLaunchDecision,
  onReset,
  workflowStatus,
  playbackSpeed,
  onTogglePlaybackSpeed,
  onSkipToReport,
  onOpenReport,
  onInspectFinding,
  stagedFault,
  messages,
  simMatrix,
  completedSimCount,
  hasGivenPrompt,
  llmMode = 'mock',
  llmModel = 'gemini-3.5-flash-lite',
  isOpen,
  onToggleOpen,
  isDataConnected = false,
  onConnectData
}) => {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [userHasScrolledUp, setUserHasScrolledUp] = useState(false);
  const [selectedAgent, setSelectedAgent] = useState<string>('board');
  const [showModeDropdown, setShowModeDropdown] = useState(false);

  // Local state for direct 1-on-1 dialogue with individual agents
  const [directChatMessages, setDirectChatMessages] = useState<WarRoomMessage[]>([]);
  const [isChatting, setIsChatting] = useState(false);
  const [routingPreview, setRoutingPreview] = useState<SupervisorRoutingDecision | null>(null);

  useEffect(() => {
    if (!decisionQuery || !decisionQuery.trim()) {
      setRoutingPreview(null);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const preview = await fetchRoutingDecision(decisionQuery.trim());
        setRoutingPreview(preview);
      } catch {
        // Silently handle preview errors
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [decisionQuery]);

  const isRunning = workflowStatus === 'running';
  const isComplete = workflowStatus === 'completed' || workflowStatus === 'degraded';
  const isInstant = false;

  const activeOption = useMemo(() => {
    return BOARDROOM_OPTIONS.find((o) => o.id === selectedAgent) || BOARDROOM_OPTIONS[0];
  }, [selectedAgent]);

  // Combined war room and direct chat stream
  const allMessages = useMemo(() => {
    return [...messages, ...directChatMessages];
  }, [messages, directChatMessages]);

  // Auto-scroll logic (snap smoothly on chat, immediate on rapid sim stream to prevent scroll jitter)
  const scrollToBottom = useCallback(() => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({
        top: scrollContainerRef.current.scrollHeight,
        behavior: isRunning || isInstant ? 'auto' : 'smooth'
      });
      setUserHasScrolledUp(false);
    }
  }, [isInstant, isRunning]);

  useEffect(() => {
    if (!userHasScrolledUp) {
      scrollToBottom();
    }
  }, [allMessages.length, completedSimCount, userHasScrolledUp, scrollToBottom]);

  // Click outside or Escape listener for dropdown
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowModeDropdown(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowModeDropdown(false);
      }
    };
    if (showModeDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [showModeDropdown]);

  const handleScroll = () => {
    if (!scrollContainerRef.current) return;
    const { scrollTop, scrollHeight, clientHeight } = scrollContainerRef.current;
    const distanceFromBottom = scrollHeight - scrollTop - clientHeight;
    if (distanceFromBottom > 80) {
      setUserHasScrolledUp(true);
    } else {
      setUserHasScrolledUp(false);
    }
  };

  // Direct Agent Chat Execution
  const handleDirectAgentChat = async (queryText?: string) => {
    const q = (queryText || decisionQuery).trim();
    if (!q || isChatting) return;

    if (!isDataConnected) {
      if (onConnectData) {
        onConnectData();
      }
      return;
    }

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    // 1. Append user inquiry
    const userMsg: WarRoomMessage = {
      id: `chat_user_${Date.now()}`,
      type: 'chat',
      agent: 'CEO',
      timestamp: timeStr,
      chatItem: {
        role: 'user',
        text: q
      }
    };

    setDirectChatMessages((prev) => [...prev, userMsg]);
    setDecisionQuery('');
    setIsChatting(true);

    try {
      // 2. Call backend agent dialogue API (route 'board' to 'supervisor' as consensus voice)
      const targetAgentKey = selectedAgent === 'board' ? 'supervisor' : selectedAgent;
      const res: AgentChatResponse = await chatWithAgent(targetAgentKey, q);
      const agentMsg: WarRoomMessage = {
        id: `chat_agent_${Date.now()}`,
        type: 'chat',
        agent: selectedAgent === 'board' ? 'Whole Board' : res.agent_name,
        timestamp: new Date(res.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        chatItem: {
          role: 'agent',
          agent_key: selectedAgent === 'board' ? 'board' : res.agent_key,
          agent_name: selectedAgent === 'board' ? 'Whole Board (Consensus)' : res.agent_name,
          avatar: selectedAgent === 'board' ? 'public' : res.avatar,
          text: res.response,
          recommendation: res.recommendation,
          confidence: res.confidence,
          key_metrics: res.key_metrics
        }
      };
      setDirectChatMessages((prev) => [...prev, agentMsg]);
    } catch (err: any) {
      console.error('Direct agent chat failed:', err);
      const errMsg: WarRoomMessage = {
        id: `chat_err_${Date.now()}`,
        type: 'system',
        agent: 'System',
        timestamp: timeStr,
        content: `Error communicating with ${selectedAgent.toUpperCase()}: ${err.message || 'Service unavailable'}`
      };
      setDirectChatMessages((prev) => [...prev, errMsg]);
    } finally {
      setIsChatting(false);
    }
  };

  // Submit action dispatcher - chats inside Boardroom (does NOT trigger DAG simulation)
  const handleSubmit = (queryToRun?: string) => {
    if (!isDataConnected) {
      if (onConnectData) onConnectData();
      return;
    }
    const q = queryToRun || decisionQuery;
    if (!q.trim()) return;

    // Direct chat inside Boardroom for all selections
    handleDirectAgentChat(q);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (isDataConnected && !isRunning && !isChatting && decisionQuery.trim()) {
        handleSubmit();
      }
    }
  };

  const handleClearSession = () => {
    setDirectChatMessages([]);
    onReset();
  };

  if (!isOpen) {
    return (
      <aside className="fixed right-0 top-16 bottom-8 z-30 flex flex-col justify-between py-4 px-1.5 bg-[#FFF8F7] border-l border-[#E3BDBF] select-none">
        <button
          onClick={onToggleOpen}
          className="p-2 rounded-full bg-white hover:bg-[#FFF0F0] text-[#1E1415] border border-[#E3BDBF] hover:border-[#95002A] transition-all hidden xl:flex flex-col items-center gap-1.5 shadow-sm cursor-pointer"
          title="Open Boardroom Agent Panel"
        >
          <span className="material-symbols-outlined text-[16px] text-[#95002A]">forum</span>
          <span className="text-[10px] font-mono [writing-mode:vertical-rl] tracking-wider uppercase text-[#95002A] font-bold">
            Boardroom
          </span>
          {isRunning && (
            <span className="w-2 h-2 rounded-full bg-[#95002A] animate-ping mt-1" />
          )}
        </button>
      </aside>
    );
  }

  return (
    <aside className="fixed right-0 top-16 bottom-8 z-40 w-[390px] max-w-[94vw] xl:static xl:z-auto xl:w-[410px] xl:h-full shrink-0 border-l border-[#E3BDBF] bg-[#FFF8F7] flex flex-col overflow-hidden select-none shadow-2xl xl:shadow-none">
      {/* 1. Tab Bar Header */}
      <div className="px-3.5 py-2.5 bg-white border-b border-[#E3BDBF] flex items-center justify-between gap-2 shrink-0">
        {/* Active Tab Pill */}
        <div className="flex items-center gap-1.5 bg-[#FFF8F7] border border-[#E3BDBF] px-3 py-1 rounded-full text-xs font-label text-[#1E1415] min-w-0">
          <span className="material-symbols-outlined text-[15px] text-[#95002A] shrink-0">{activeOption.icon}</span>
          <span className="font-semibold text-xs tracking-tight truncate">Boardroom</span>
          <span className="text-[10px] text-[#5B4041] font-mono hidden sm:inline truncate">({activeOption.shortLabel})</span>
          <button
            onClick={handleClearSession}
            className="ml-0.5 text-[#8F6F70] hover:text-[#95002A] hover:bg-[#FFF0F0] rounded-full p-0.5 transition cursor-pointer inline-flex items-center"
            title="Reset Boardroom & Start New Agent Session"
          >
            <span className="material-symbols-outlined text-[13px]">close</span>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={handleClearSession}
            className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-white text-[#5B4041] hover:text-[#1E1415] border border-[#E3BDBF] hover:border-[#95002A] transition flex items-center gap-1 cursor-pointer font-semibold"
            title="New Conversation Session"
          >
            <span className="material-symbols-outlined text-[13px]">add</span>
            <span className="hidden sm:inline">New</span>
          </button>

          {isRunning && (
            <button
              onClick={onSkipToReport}
              className="px-2.5 py-1 rounded-full text-[10px] font-mono bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF] hover:bg-[#F9E2E3] transition cursor-pointer font-semibold inline-flex items-center gap-1"
              title="Fast-forward and skip straight to report"
            >
              <span>Skip</span>
              <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
            </button>
          )}

          <button
            onClick={onToggleOpen}
            className="p-1.5 text-[#5B4041] hover:text-[#1E1415] hover:bg-[#FFF0F0] rounded-full transition cursor-pointer ml-0.5 inline-flex items-center"
            title="Collapse Boardroom Panel"
          >
            <span className="material-symbols-outlined text-[16px]">keyboard_tab</span>
          </button>
        </div>
      </div>

      {/* 2. Prompt Input Container */}
      <div className="p-3 bg-[#FFF8F7] border-b border-[#E3BDBF] shrink-0 space-y-2">
        <div className="relative bg-white border border-[#E3BDBF] focus-within:border-[#95002A] rounded-xl p-3 shadow-sm transition-colors">
          {/* Main Question Textarea */}
          <textarea
            ref={textareaRef}
            rows={2}
            value={decisionQuery}
            onChange={(e) => setDecisionQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!isDataConnected || isRunning || isChatting}
            placeholder={
              !isDataConnected
                ? 'Connect company data to unlock Boardroom chat...'
                : activeOption.placeholder
            }
            className={`w-full bg-transparent text-xs sm:text-sm text-[#1E1415] placeholder-[#8F6F70] outline-none resize-none font-body leading-relaxed ${
              !isDataConnected ? 'cursor-not-allowed opacity-50' : ''
            }`}
          />

          {/* Bottom Bar Inside Input Box */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E3BDBF] mt-1">
            {/* Left: Dynamic Mode Dropdown */}
            <div className="flex items-center gap-1.5 flex-wrap">
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  disabled={!isDataConnected}
                  onClick={() => setShowModeDropdown(!showModeDropdown)}
                  className={`flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF8F7] border border-[#E3BDBF] text-[11px] font-medium text-[#1E1415] transition font-label ${
                    !isDataConnected
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:bg-[#FFF0F0] hover:border-[#95002A] cursor-pointer'
                  }`}
                >
                  <span className="material-symbols-outlined text-[15px] text-[#95002A]">{activeOption.icon}</span>
                  <span className="font-semibold text-[#1E1415]">{activeOption.shortLabel}</span>
                  <span className="material-symbols-outlined text-[14px] text-[#5B4041]">expand_more</span>
                </button>

                {/* Dropdown Menu */}
                {showModeDropdown && (
                  <div className="absolute left-0 top-full mt-1.5 z-50 w-72 bg-white border border-[#E3BDBF] rounded-xl shadow-xl py-1 text-xs divide-y divide-[#E3BDBF]">
                    <div>
                      <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[#8F6F70]">
                        Orchestration Scope
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedAgent('board');
                          setShowModeDropdown(false);
                        }}
                        className={`w-full text-left px-3 py-2 flex items-start gap-2.5 hover:bg-[#FFF8F7] transition cursor-pointer ${
                          selectedAgent === 'board' ? 'bg-[#FFF0F0] text-[#95002A]' : 'text-[#1E1415]'
                        }`}
                      >
                        <span className="material-symbols-outlined text-[16px] text-[#95002A] mt-0.5">public</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-[#1E1415]">Whole Board</span>
                            {selectedAgent === 'board' && (
                              <span className="material-symbols-outlined text-[14px] text-[#95002A]">check</span>
                            )}
                          </div>
                          <div className="text-[10px] text-[#5B4041] leading-tight mt-0.5">
                            Executive consensus across all functional specialists
                          </div>
                        </div>
                      </button>
                    </div>

                    <div>
                      <div className="px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-[#8F6F70]">
                        Individual Executive Agents
                      </div>
                      <div className="max-h-60 overflow-y-auto pr-1">
                        {BOARDROOM_OPTIONS.filter((o) => o.id !== 'board').map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setSelectedAgent(opt.id);
                              setShowModeDropdown(false);
                            }}
                            className={`w-full text-left px-3 py-2 flex items-start gap-2.5 hover:bg-[#FFF8F7] transition cursor-pointer ${
                              selectedAgent === opt.id ? 'bg-[#FFF0F0] text-[#95002A]' : 'text-[#1E1415]'
                            }`}
                          >
                            <span className={`material-symbols-outlined text-[16px] mt-0.5 ${opt.color}`}>{opt.icon}</span>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between">
                                <span className="font-semibold text-[#1E1415]">{opt.label}</span>
                                {selectedAgent === opt.id && (
                                  <span className="material-symbols-outlined text-[14px] text-[#95002A]">check</span>
                                )}
                              </div>
                              <div className="text-[10px] text-[#5B4041] leading-tight truncate mt-0.5">
                                {opt.role} · {opt.description}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Action Buttons */}
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                onClick={() => handleSubmit()}
                disabled={!isDataConnected || isRunning || isChatting || !decisionQuery.trim()}
                className={`px-3 py-1.5 font-semibold text-xs rounded-full transition shadow-sm flex items-center gap-1 font-label ${
                  !isDataConnected
                    ? 'bg-[#FFF0F0] text-[#8F6F70] cursor-not-allowed border border-[#E3BDBF]'
                    : 'bg-[#95002A] hover:bg-[#BE123C] text-white cursor-pointer'
                }`}
                title={
                  !isDataConnected
                    ? 'Connect company data to chat'
                    : selectedAgent === 'board'
                    ? 'Ask Whole Board directly'
                    : `Ask ${activeOption.shortLabel} directly`
                }
              >
                {isRunning || isChatting ? (
                  <>
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                    <span>Thinking...</span>
                  </>
                ) : (
                  <>
                    <span>Ask</span>
                    <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                  </>
                )}
              </button>

              {selectedAgent === 'board' && onLaunchDecision && (
                <button
                  type="button"
                  onClick={() => onLaunchDecision(decisionQuery)}
                  disabled={!isDataConnected || isRunning || !decisionQuery.trim()}
                  className={`px-3 py-1.5 font-semibold text-xs rounded-full transition shadow-sm flex items-center gap-1 font-label ${
                    !isDataConnected
                      ? 'bg-[#FFF0F0] text-[#8F6F70] cursor-not-allowed border border-[#E3BDBF]'
                      : 'bg-[#006A63] hover:bg-[#00524B] text-white cursor-pointer'
                  }`}
                  title="Run multi-agent flight simulation DAG on this question"
                >
                  <span>Run DAG</span>
                  <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Dynamic Groq Supervisor Routing Context Preview */}
        {routingPreview && (
          <div className="flex flex-col gap-1 text-[10px] font-mono px-3 py-2 bg-[#1E1415] border border-[#5B4041] text-[#FFF8F7] rounded-lg">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#67001B] font-bold uppercase text-[9px] tracking-wider px-2 py-0.5 rounded-full bg-[#FFB2B7] shrink-0">
                Groq Supervisor
              </span>
              <span className="text-[9px] text-[#E3BDBF] font-mono shrink-0">
                {routingPreview.source === 'groq' ? 'Groq Llama 3.3' : 'Autonomous Router'} &middot; {routingPreview.selected_specialists.length} Specialists
              </span>
            </div>
            <div className="text-[#80D5CB] font-semibold leading-snug tracking-wide">
              {routingPreview.selected_specialists.map((s) => s.toUpperCase()).join(' · ')}
            </div>
          </div>
        )}

        {/* Chaos Armed Alert if any */}
        {stagedFault && (
          <div className="flex items-center justify-between text-[10px] font-mono px-3 py-1 bg-[#FFDAD6] border border-[#BA1A1A]/40 text-[#93000A] rounded-lg animate-pulse">
            <span className="flex items-center gap-1.5 font-bold">
              <span className="material-symbols-outlined text-[14px]">bolt</span>
              <span>Fault Armed:</span>
              <span className="uppercase">{stagedFault.agent}</span>
              <span>({stagedFault.mode})</span>
            </span>
          </div>
        )}
      </div>

      {/* 3. Messages Stream (War Room Activity & 1-on-1 Dialogue) */}
      <div
        ref={scrollContainerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-3 space-y-3 bg-[#FFFFFF] vt-swiss-grid"
      >
        {allMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 text-[#5B4041] space-y-3">
            <div className="w-12 h-12 rounded-xl bg-[#FFF8F7] border border-[#E3BDBF] flex items-center justify-center text-[#95002A] shadow-sm">
              <span className="material-symbols-outlined text-[24px]">
                {isDataConnected ? activeOption.icon : 'lock'}
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-mono text-[#1E1415] font-bold">
                {!isDataConnected
                  ? 'No Company Data Connected'
                  : selectedAgent === 'board'
                  ? 'Whole Board Ready'
                  : `${activeOption.label} Ready for Dialogue`}
              </p>
              <p className="text-[11px] text-[#5B4041] max-w-xs leading-relaxed">
                {!isDataConnected
                  ? 'Connect company data to unlock 1-on-1 executive dialogue and boardroom analysis.'
                  : selectedAgent === 'board'
                  ? 'Ask Whole Board a strategic question above. Executive consensus will be formulated based on your company context.'
                  : `Ask ${activeOption.shortLabel} specific questions about ${activeOption.description.toLowerCase()}.`}
              </p>
            </div>
            {!isDataConnected && onConnectData && (
              <button
                onClick={onConnectData}
                className="mt-1 px-4 py-2 bg-[#95002A] hover:bg-[#BE123C] text-white text-xs font-semibold rounded-full shadow-sm transition cursor-pointer font-label flex items-center gap-1.5"
              >
                <span>+</span>
                <span>Connect Company Data</span>
              </button>
            )}
            <div className="pt-3 flex flex-col gap-1.5 text-[10px] font-mono text-[#5B4041]">
              <div className="flex items-center justify-between gap-4 px-2.5 py-1 bg-[#FFF8F7] rounded-lg border border-[#E3BDBF]">
                <span>Ask Agent / Board</span>
                <span className="text-[#1E1415] font-bold">Enter</span>
              </div>
              <div className="flex items-center justify-between gap-4 px-2.5 py-1 bg-[#FFF8F7] rounded-lg border border-[#E3BDBF]">
                <span>Multiline Input</span>
                <span className="text-[#1E1415] font-bold">Shift + Enter</span>
              </div>
            </div>
          </div>
        ) : (
          allMessages.map((msg) => {
            switch (msg.type) {
              case 'chat':
                if (!msg.chatItem) return null;
                return (
                  <DirectAgentChatBubble
                    key={msg.id}
                    chatItem={msg.chatItem}
                    timestamp={msg.timestamp}
                  />
                );

              case 'finding':
                if (!msg.finding) return null;
                return (
                  <FindingBubble
                    key={msg.id}
                    finding={msg.finding}
                    agent={msg.agent}
                    timestamp={msg.timestamp}
                    isInstant={isInstant}
                    onInspect={() => msg.finding && onInspectFinding && onInspectFinding(msg.finding)}
                  />
                );

              case 'challenge':
                return (
                  <SkepticChallenge
                    key={msg.id}
                    finding={msg.finding}
                    content={msg.content}
                    timestamp={msg.timestamp}
                  />
                );

              case 'rebuttal':
                if (!msg.rebuttal) return null;
                return (
                  <RebuttalBubble
                    key={msg.id}
                    rebuttal={msg.rebuttal}
                    timestamp={msg.timestamp}
                  />
                );

              case 'conflict':
                if (!msg.conflict) return null;
                return (
                  <ConflictCard
                    key={msg.id}
                    conflict={msg.conflict}
                    timestamp={msg.timestamp}
                  />
                );

              case 'simulation':
                return (
                  <SimulationMatrix
                    key={msg.id}
                    matrix={simMatrix}
                    completedCount={completedSimCount}
                  />
                );

              case 'verification':
                if (!msg.verification) return null;
                return (
                  <VerificationChecklist
                    key={msg.id}
                    verification={msg.verification}
                    timestamp={msg.timestamp}
                  />
                );

              case 'sealed':
                if (!msg.sealed) return null;
                return (
                  <SealedCard
                    key={msg.id}
                    sealed={msg.sealed}
                    timestamp={msg.timestamp}
                    onOpenReport={onOpenReport}
                  />
                );

              case 'system':
                return (
                  <SystemNotice
                    key={msg.id}
                    content={msg.content}
                    timestamp={msg.timestamp}
                  />
                );

              default:
                return null;
            }
          })
        )}
      </div>

      {/* 4. Bottom Footer Info Bar */}
      <div className="px-3.5 py-2 bg-[#1E1415] border-t border-[#5B4041] flex items-center justify-between text-[10px] font-mono text-[#E3BDBF] shrink-0">
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full ${isRunning || isChatting ? 'bg-[#FFB2B7] animate-pulse' : 'bg-[#80D5CB]'}`} />
          <span>
            {allMessages.length} Boardroom items
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span>
            {selectedAgent === 'board' ? 'Orchestration Mode' : `Direct: ${activeOption.shortLabel}`}
          </span>
          <span className="text-[#5B4041]">|</span>
          <span className="text-[#80D5CB]">{isComplete ? 'Analysis Sealed' : isRunning ? 'Simulating' : isChatting ? 'Responding' : 'Standing by'}</span>
        </div>
      </div>
    </aside>
  );
};
