import React from 'react';
import { FindingItem, TaskItem } from '../../api';
import { getAgentMeta } from '../../orchestration/agentMeta';
import { ActivePacket } from '../../orchestration/useOrchestrationModel';

interface Props {
  tasks: Record<string, TaskItem>;
  findings: FindingItem[];
  nodeStatusOverrides: Record<string, string>;
  completedNodeIds: Set<string>;
  activePackets: ActivePacket[];
  onSelectFinding: (finding: FindingItem) => void;
  isIdleStandby?: boolean;
  isChoreographing?: boolean;
  selectedSpecialists?: string[];
}

interface NodeCoord {
  id: string;
  name: string;
  agent: string;
  x: number;
  y: number;
  radius: number;
  kind: 'supervisor' | 'specialist' | 'synthesis' | 'seal';
}

export const OrchestrationGraph: React.FC<Props> = ({
  tasks,
  findings,
  nodeStatusOverrides,
  completedNodeIds,
  activePackets,
  onSelectFinding,
  isIdleStandby = false,
  isChoreographing = false,
  selectedSpecialists
}) => {
  const defaultSpecialistIds = ['cfo', 'growth', 'cto', 'customer', 'product'];

  // Determine active specialist list dynamically from props, tasks, or fallback
  const specialistKeys = React.useMemo(() => {
    if (selectedSpecialists && selectedSpecialists.length > 0) {
      const filtered = selectedSpecialists.filter((s) => defaultSpecialistIds.includes(s));
      if (filtered.length > 0) return filtered;
    }
    const taskSpecKeys = Object.values(tasks)
      .filter((t) => t.id && t.id.startsWith('task_') && t.id.endsWith('_analysis'))
      .map((t) => t.owner_agent.toLowerCase());
    if (taskSpecKeys.length > 0) {
      const derived = defaultSpecialistIds.filter((s) => taskSpecKeys.includes(s));
      if (derived.length > 0) return derived;
    }
    return defaultSpecialistIds;
  }, [selectedSpecialists, tasks]);

  // Dynamically compute symmetric coordinates for active specialists
  const specialistNodes: NodeCoord[] = React.useMemo(() => {
    const count = specialistKeys.length;
    const heightSpan = count <= 1 ? 0 : Math.min(280, Math.max(120, (count - 1) * 70));
    const startY = 195 - heightSpan / 2;
    const step = count > 1 ? heightSpan / (count - 1) : 0;

    return specialistKeys.map((agentKey, idx) => {
      const meta = getAgentMeta(agentKey);
      const y = count === 1 ? 195 : Math.round(startY + idx * step);
      return {
        id: `task_${agentKey}_analysis`,
        name: meta.name,
        agent: agentKey,
        x: 245,
        y,
        radius: 17,
        kind: 'specialist' as const
      };
    });
  }, [specialistKeys]);

  // Complete dynamically rebuilt topology nodes
  const nodes: NodeCoord[] = React.useMemo(() => [
    // Hub
    { id: 'hub_supervisor', name: 'Supervisor Hub', agent: 'supervisor', x: 70, y: 195, radius: 24, kind: 'supervisor' },

    // Layer 1: Dynamically active specialists
    ...specialistNodes,

    // Layer 2: Audit & Resolution
    { id: 'task_skeptic_audit', name: 'Skeptic Audit', agent: 'skeptic', x: 445, y: 195, radius: 22, kind: 'specialist' },
    { id: 'task_agent_discussion', name: 'Discussion', agent: 'supervisor', x: 595, y: 195, radius: 21, kind: 'synthesis' },
    { id: 'task_conflict_resolution', name: 'Conflict Res', agent: 'supervisor', x: 745, y: 195, radius: 21, kind: 'synthesis' },

    // Layer 3: Simulation & Verification
    { id: 'task_simulation_engine', name: 'Simulation Engine', agent: 'supervisor', x: 890, y: 255, radius: 23, kind: 'synthesis' },
    { id: 'task_report_draft', name: 'Report Draft', agent: 'supervisor', x: 755, y: 382, radius: 20, kind: 'synthesis' },
    { id: 'task_workflow_verification', name: 'Verification', agent: 'skeptic', x: 595, y: 382, radius: 21, kind: 'synthesis' },
    { id: 'task_report_finalize', name: 'Report Sealed', agent: 'supervisor', x: 435, y: 382, radius: 23, kind: 'seal' }
  ], [specialistNodes]);

  const activeSpecialistIds = React.useMemo(() => specialistNodes.map((n) => n.id), [specialistNodes]);

  const allSpecialistsDone = activeSpecialistIds.length > 0 && activeSpecialistIds.every(
    (id) => completedNodeIds.has(id) || (!isChoreographing && tasks[id]?.status === 'done')
  );

  const minY = specialistNodes.length > 0 ? Math.min(...specialistNodes.map((n) => n.y)) : 40;
  const maxY = specialistNodes.length > 0 ? Math.max(...specialistNodes.map((n) => n.y)) : 280;
  const taskNodes = nodes.filter((n) => n.id !== 'hub_supervisor');
  const totalTasksCount = taskNodes.length;
  const completedTasksCount = isIdleStandby
    ? 0
    : taskNodes.filter((n) => completedNodeIds.has(n.id) || (!isChoreographing && tasks[n.id]?.status === 'done')).length;

  const getNodeState = (node: NodeCoord) => {
    if (isIdleStandby) return 'standby';
    if (node.id === 'hub_supervisor') return 'done';

    if (nodeStatusOverrides[node.id]) {
      return nodeStatusOverrides[node.id];
    }

    if (completedNodeIds.has(node.id)) {
      return 'done';
    }
    if (isChoreographing) {
      return 'pending';
    }

    const t = tasks[node.id];
    if (t?.status === 'done') {
      return 'done';
    }
    if (t?.status === 'running') {
      return 'running';
    }
    if (t?.status === 'failed') {
      return 'failed';
    }
    if (t?.status === 'retrying') {
      return 'retrying';
    }
    return 'pending';
  };

  return (
    <div className="relative w-full h-full bg-[#1E1415] rounded-xl border border-[#5B4041] p-3.5 flex flex-col justify-between overflow-hidden shadow-md">
      {/* Top Overlay Legend */}
      <div className="flex items-center justify-between text-[11px] text-[#E3BDBF] z-10 px-2 pt-0.5 border-b border-[#372626] pb-2.5">
        <div className="flex items-center gap-2.5">
          <span className="w-2 h-2 rounded-full bg-[#80D5CB]" />
          <span className="font-semibold text-[#FFF8F7] tracking-wider uppercase text-[10px] font-mono">
            {isIdleStandby ? 'Standby DAG Blueprint' : 'Multi-Agent Orchestration Topology'}
          </span>
          <span className="text-[#5B4041]">|</span>
          <span className="text-[10px] text-[#E3BDBF] font-mono tabular-nums">
            {totalTasksCount} Tasks &middot; {completedTasksCount}/{totalTasksCount} Done
          </span>
        </div>
        <div className="flex items-center gap-3 text-[10px] font-mono text-[#E3BDBF]">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#80D5CB] inline-block" /> Done
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FFB2B7] animate-ping inline-block" /> Running
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#99EFE5] inline-block" /> Backup
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#FFB4AB] inline-block" /> Retrying
          </span>
        </div>
      </div>

      {/* SVG Canvas */}
      <div className="flex-1 w-full relative flex items-center justify-center min-h-[290px]">
        <svg
          viewBox="0 0 980 440"
          className="w-full h-full max-h-[420px] select-none"
          preserveAspectRatio="xMidYMid meet"
        >
          <defs>
            {/* Subtle Blueprint Dot Grid */}
            <pattern id="blueprintGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1" fill="#372626" />
            </pattern>

            {/* Gradients */}
            <linearGradient id="gradTeal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#14b8a6" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
            <linearGradient id="gradRose" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f43f5e" />
              <stop offset="100%" stopColor="#e11d48" />
            </linearGradient>
            <linearGradient id="gradPurple" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a855f7" />
              <stop offset="100%" stopColor="#7e22ce" />
            </linearGradient>

            {/* Glowing filter */}
            <filter id="glowEffect" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>

            {/* Keyframe animations for packets and rings */}
            <style>
              {`
                @keyframes pulseGlow {
                  0%, 100% { opacity: 0.4; transform: scale(1); }
                  50% { opacity: 0.9; transform: scale(1.08); }
                }
                @keyframes rotateArc {
                  from { transform: rotate(0deg); }
                  to { transform: rotate(360deg); }
                }
                @keyframes dashTravel {
                  to { stroke-dashoffset: -32; }
                }
                .rotating-arc {
                  transform-box: fill-box;
                  transform-origin: center;
                  animation: rotateArc 1.8s linear infinite;
                }
                .active-edge {
                  stroke-dasharray: 6, 6;
                  animation: dashTravel 1s linear infinite;
                }
                .barrier-line {
                  transition: stroke 0.5s ease, stroke-width 0.5s ease;
                }
              `}
            </style>
          </defs>

          {/* Dot Grid Backdrop */}
          <rect x="0" y="0" width="980" height="440" fill="url(#blueprintGrid)" rx="12" />

          {/* Stage Lane Headers */}
          <g className="lane-headers" opacity="0.85">
            <text x="70" y="20" fill="#AA888A" fontSize="9" fontFamily="Space Mono, monospace" textAnchor="middle" letterSpacing="1.5">
              INTAKE
            </text>
            <text x="245" y="20" fill="#AA888A" fontSize="9" fontFamily="Space Mono, monospace" textAnchor="middle" letterSpacing="1.5">
              WAVE 1 · SPECIALISTS
            </text>
            <text x="595" y="20" fill="#AA888A" fontSize="9" fontFamily="Space Mono, monospace" textAnchor="middle" letterSpacing="1.5">
              WAVES 2–4 · AUDIT &amp; ARENA
            </text>
            <text x="890" y="20" fill="#AA888A" fontSize="9" fontFamily="Space Mono, monospace" textAnchor="middle" letterSpacing="1.5">
              SIMULATION
            </text>
          </g>

          {/* 1. Static and Active Edges */}
          <g className="edges-layer" opacity={isIdleStandby ? 0.35 : 0.85}>
            {/* Hub to Active Specialists */}
            {specialistNodes.map((targetNode) => {
              const isRunning = getNodeState(targetNode) === 'running';
              const isDone = getNodeState(targetNode) === 'done' || getNodeState(targetNode) === 'backup';

              return (
                <path
                  key={`edge_hub_${targetNode.id}`}
                  d={`M 70 195 C 135 195, 160 ${targetNode.y}, ${targetNode.x - targetNode.radius} ${targetNode.y}`}
                  fill="none"
                  stroke={isRunning ? '#FFB2B7' : isDone ? '#80D5CB' : '#5B4041'}
                  strokeWidth={isRunning ? 2.5 : 1.5}
                  className={isRunning ? 'active-edge' : ''}
                />
              );
            })}

            {/* Active Specialists to Converging Barrier */}
            {specialistNodes.map((specNode) => {
              const isDone = getNodeState(specNode) === 'done' || getNodeState(specNode) === 'backup';

              return (
                <path
                  key={`edge_barrier_${specNode.id}`}
                  d={`M ${specNode.x + specNode.radius} ${specNode.y} L 355 ${specNode.y} L 355 195`}
                  fill="none"
                  stroke={isDone ? '#80D5CB' : '#5B4041'}
                  strokeWidth={isDone ? 2 : 1}
                  opacity={isDone ? 0.9 : 0.45}
                />
              );
            })}

            {/* Converging Barrier line into Skeptic */}
            <line
              x1="355"
              y1={minY}
              x2="355"
              y2={maxY}
              stroke={allSpecialistsDone ? '#80D5CB' : '#5B4041'}
              strokeWidth={allSpecialistsDone ? 2.5 : 1.5}
              strokeDasharray={allSpecialistsDone ? 'none' : '4, 4'}
              className="barrier-line"
            />
            <path
              d="M 355 195 L 423 195"
              fill="none"
              stroke={allSpecialistsDone ? '#FFB2B7' : '#5B4041'}
              strokeWidth={allSpecialistsDone ? 2.5 : 1.5}
            />

            {/* Skeptic to Discussion */}
            <line
              x1="467"
              y1="195"
              x2="574"
              y2="195"
              fill="none"
              stroke={completedNodeIds.has('task_skeptic_audit') ? '#80D5CB' : '#5B4041'}
              strokeWidth={1.8}
            />

            {/* Discussion to Conflict Resolution */}
            <line
              x1="616"
              y1="195"
              x2="724"
              y2="195"
              fill="none"
              stroke={completedNodeIds.has('task_agent_discussion') ? '#80D5CB' : '#5B4041'}
              strokeWidth={1.8}
            />

            {/* Conflict to Simulation Engine */}
            <path
              d="M 766 195 C 825 195, 845 255, 867 255"
              fill="none"
              stroke={completedNodeIds.has('task_conflict_resolution') ? '#80D5CB' : '#5B4041'}
              strokeWidth={2}
            />

            {/* Simulation to Report Draft */}
            <path
              d="M 890 278 C 890 382, 825 382, 775 382"
              fill="none"
              stroke={completedNodeIds.has('task_simulation_engine') ? '#80D5CB' : '#5B4041'}
              strokeWidth={2}
            />

            {/* Draft to Verification */}
            <line
              x1="735"
              y1="382"
              x2="616"
              y2="382"
              stroke={completedNodeIds.has('task_report_draft') ? '#80D5CB' : '#5B4041'}
              strokeWidth={2}
            />

            {/* Verification to Report Finalize */}
            <line
              x1="574"
              y1="382"
              x2="458"
              y2="382"
              stroke={completedNodeIds.has('task_workflow_verification') ? '#80D5CB' : '#5B4041'}
              strokeWidth={2.5}
            />

            {/* Sealed Loopback Line to Hub */}
            <path
              d="M 412 382 C 215 382, 70 320, 70 219"
              fill="none"
              stroke={completedNodeIds.has('task_report_finalize') ? '#80D5CB' : '#372626'}
              strokeDasharray="4, 4"
              strokeWidth={1.5}
            />
          </g>

          {/* 2. Traveling Animated Packets */}
          {!isIdleStandby &&
            activePackets.map((pkt) => {
              const targetNode = nodes.find((n) => n.id === pkt.target);
              if (!targetNode) return null;
              return (
                <circle
                  key={pkt.id}
                  cx={(70 + targetNode.x) / 2}
                  cy={(195 + targetNode.y) / 2}
                  r="4.5"
                  fill={pkt.color}
                  filter="url(#glowEffect)"
                >
                  <animate
                    attributeName="opacity"
                    values="0.3;1;0.3"
                    dur="1.2s"
                    repeatCount="indefinite"
                  />
                </circle>
              );
            })}

          {/* 3. Graph Nodes */}
          {nodes.map((node) => {
            const state = getNodeState(node);
            const meta = getAgentMeta(node.agent);
            const finding = findings.find((f) => f.task_id === node.id);
            const isClickable = Boolean(finding) && (state === 'done' || state === 'backup');

            // Ring styling based on node state
            let ringStroke = '#5B4041';
            let strokeDash = 'none';
            let isSpinning = false;
            let ringFill = '#271718';

            if (isIdleStandby) {
              ringStroke = '#5B4041';
              strokeDash = '4, 4';
              ringFill = '#271718';
            } else if (state === 'done') {
              ringStroke = '#80D5CB';
              ringFill = '#003733';
            } else if (state === 'running') {
              ringStroke = '#FFB2B7';
              isSpinning = true;
              ringFill = '#67001B';
            } else if (state === 'backup') {
              ringStroke = '#99EFE5';
              ringFill = '#00504A';
            } else if (state === 'retrying') {
              ringStroke = '#FFB2B7';
              ringFill = '#372626';
              strokeDash = '3, 3';
            } else if (state === 'failed') {
              ringStroke = '#FFB4AB';
              ringFill = '#690005';
            } else {
              strokeDash = '3, 3';
              ringFill = '#271718';
            }

            return (
              <g
                key={node.id}
                onClick={() => {
                  if (finding && isClickable) onSelectFinding(finding);
                }}
                onKeyDown={(e) => {
                  if (finding && isClickable && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    onSelectFinding(finding);
                  }
                }}
                role={isClickable ? 'button' : undefined}
                className={`group focus:outline-none ${
                  isClickable ? 'cursor-pointer' : 'cursor-default'
                }`}
                tabIndex={isClickable ? 0 : -1}
                aria-label={`${node.name} (${state})`}
              >
                {/* Stationary Hover Halo Ring for Inspectable Nodes (zero transform-origin glitch) */}
                {isClickable && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.radius + 5}
                    fill="none"
                    stroke="#FFB2B7"
                    strokeWidth="1.5"
                    className="opacity-0 group-hover:opacity-90 transition-opacity duration-150 pointer-events-none"
                  />
                )}

                {/* Node Background Disc */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={node.radius}
                  fill={ringFill}
                  stroke={ringStroke}
                  strokeWidth={state === 'done' || state === 'backup' ? 2.5 : 1.5}
                  strokeDasharray={strokeDash}
                  className={isClickable ? 'transition-colors duration-150 group-hover:stroke-[#FFB2B7]' : ''}
                />

                {/* Rotating Arc for Running State */}
                {isSpinning && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={node.radius + 3}
                    fill="none"
                    stroke={meta.color.primary}
                    strokeWidth="2"
                    strokeDasharray="25 60"
                    className="rotating-arc"
                  />
                )}

                {/* Node Vector Monogram */}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={Math.max(10, node.radius - 5)}
                  fill="#180A0B"
                  stroke={state === 'done' || state === 'backup' ? '#80D5CB' : state === 'running' ? '#FFB2B7' : '#5B4041'}
                  strokeWidth="1"
                  opacity={state === 'failed' ? 0.45 : 0.95}
                />
                <text
                  x={node.x}
                  y={node.y + 3.5}
                  fill={
                    state === 'backup'
                      ? '#99EFE5'
                      : state === 'done'
                      ? '#80D5CB'
                      : state === 'running'
                      ? '#FFB2B7'
                      : state === 'failed'
                      ? '#FFB4AB'
                      : '#FFF8F7'
                  }
                  fontSize={node.radius >= 23 ? '10' : '9'}
                  fontFamily="Space Mono, monospace"
                  fontWeight="700"
                  textAnchor="middle"
                  letterSpacing="0.5"
                >
                  {(state === 'backup' ? getAgentMeta('backup') : meta).shortCode}
                </text>

                {/* Status Indicator Badges */}
                {state === 'done' && (
                  <g>
                    <circle
                      cx={node.x + node.radius - 3}
                      cy={node.y - node.radius + 3}
                      r="6"
                      fill="#006A63"
                      stroke="#99EFE5"
                      strokeWidth="1.2"
                    />
                    <path
                      d={`M ${node.x + node.radius - 6} ${node.y - node.radius + 3} L ${node.x + node.radius - 3.5} ${node.y - node.radius + 5.5} L ${node.x + node.radius + 0.5} ${node.y - node.radius + 0.5}`}
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </g>
                )}
                {state === 'backup' && (
                  <g>
                    <circle
                      cx={node.x + node.radius - 3}
                      cy={node.y - node.radius + 3}
                      r="6.5"
                      fill="#99EFE5"
                      stroke="#003733"
                      strokeWidth="1.2"
                    />
                    <text
                      x={node.x + node.radius - 3}
                      y={node.y - node.radius + 6}
                      fontSize="8.5"
                      fill="#003733"
                      fontFamily="Space Mono, monospace"
                      textAnchor="middle"
                      fontWeight="bold"
                    >
                      +
                    </text>
                  </g>
                )}

                {/* Node Label Text */}
                <text
                  x={node.x}
                  y={node.y + node.radius + 10}
                  fill={state === 'standby' ? '#AA888A' : state === 'done' ? '#FFF8F7' : '#E3BDBF'}
                  fontSize="9"
                  fontFamily="Space Grotesk, sans-serif"
                  fontWeight="600"
                  textAnchor="middle"
                >
                  {node.name}
                </text>

                {/* Sub-status Micro Text */}
                <text
                  x={node.x}
                  y={node.y + node.radius + 19}
                  fill={
                    state === 'running'
                      ? '#FFB2B7'
                      : state === 'backup'
                      ? '#99EFE5'
                      : state === 'retrying'
                      ? '#FFB2B7'
                      : state === 'failed'
                      ? '#FFB4AB'
                      : state === 'done'
                      ? '#80D5CB'
                      : '#8F6F70'
                  }
                  fontSize="7.5"
                  fontFamily="Space Mono, monospace"
                  textAnchor="middle"
                >
                  {state === 'running'
                    ? 'working...'
                    : state === 'backup'
                    ? 'recovered'
                    : state === 'retrying'
                    ? 'retrying...'
                    : state === 'failed'
                    ? 'failed'
                    : state === 'done'
                    ? 'verified'
                    : 'pending'}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Bottom Micro-Instruction */}
      <div className="flex items-center justify-between text-[10px] text-[#E3BDBF] pt-2 border-t border-[#372626] px-2 font-mono z-10">
        <span>Click any verified node to inspect its Pydantic Finding contract</span>
        <span className="text-[#80D5CB]">Deterministic Topological Dispatch</span>
      </div>
    </div>
  );
};

