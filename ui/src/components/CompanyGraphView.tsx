import React, { useEffect, useState } from 'react';
import { fetchCompanyGraph } from '../api';

export const CompanyGraphView: React.FC = () => {
  const [graphData, setGraphData] = useState<{ nodes: any[]; edges: any[] } | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  useEffect(() => {
    fetchCompanyGraph().then(setGraphData).catch(() => {});
  }, []);

  if (!graphData) {
    return (
      <div className="p-8 text-center text-[#5B4041] font-mono text-xs bg-[#FFF8F7] border border-[#E3BDBF] rounded-xl">
        Loading company dependency graph...
      </div>
    );
  }

  const nodeLayout: Record<string, { x: number; y: number }> = {
    starter: { x: 150, y: 70 },
    pro: { x: 150, y: 165 },
    enterprise: { x: 150, y: 260 },
    mrr: { x: 430, y: 165 },
    runway: { x: 720, y: 165 },
    infra: { x: 430, y: 65 },
    support: { x: 430, y: 265 }
  };

  const getTypeStyle = (type: string) => {
    if (type === 'financial') {
      return {
        stroke: '#80D5CB',
        fill: '#003733',
        badge: 'bg-[#99EFE5] text-[#003733]'
      };
    }
    if (type === 'plan') {
      return {
        stroke: '#FFB2B7',
        fill: '#67001B',
        badge: 'bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF]'
      };
    }
    if (type === 'cost') {
      return {
        stroke: '#FFB4AB',
        fill: '#372626',
        badge: 'bg-[#FFDAD6] text-[#93000A]'
      };
    }
    return {
      stroke: '#AA888A',
      fill: '#271718',
      badge: 'bg-[#FFF8F7] text-[#5B4041] border border-[#E3BDBF]'
    };
  };

  const isEdgeHighlighted = (edge: any) =>
    selectedNodeId !== null && (edge.source === selectedNodeId || edge.target === selectedNodeId);

  return (
    <div className="bg-white border border-[#E3BDBF] rounded-xl p-6 shadow-sm space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#E3BDBF]">
        <div>
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-bold text-[#1E1415] font-headline">Company Intelligence Graph</h2>
            <span className="px-2.5 py-0.5 text-[10px] font-semibold uppercase bg-[#FFF0F0] text-[#95002A] border border-[#E3BDBF] rounded-full font-mono">
              System Topology
            </span>
          </div>
          <p className="text-xs text-[#5B4041] mt-1">
            Interactive dependency graph mapping revenue drivers, pricing tiers, and operational cost nodes
          </p>
        </div>

        <div className="flex items-center gap-3 text-[11px] font-mono text-[#5B4041]">
          {selectedNodeId && (
            <button
              type="button"
              onClick={() => setSelectedNodeId(null)}
              className="px-2.5 py-0.5 rounded-full bg-[#FFF0F0] hover:bg-[#F9E2E3] text-[#95002A] border border-[#E3BDBF] text-[10px] font-semibold transition cursor-pointer"
            >
              Clear Selection
            </button>
          )}
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#95002A]" /> Plan
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#006A63]" /> Financial
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-[#BA1A1A]" /> Cost
          </span>
        </div>
      </div>

      {/* Interactive Obsidian SVG Topology Canvas */}
      <div className="bg-[#1E1415] border border-[#5B4041] rounded-xl p-3 overflow-hidden">
        <svg viewBox="0 0 880 330" className="w-full h-[280px] select-none" preserveAspectRatio="xMidYMid meet">
          <defs>
            <pattern id="companyGraphGrid" width="22" height="22" patternUnits="userSpaceOnUse">
              <circle cx="1.5" cy="1.5" r="1" fill="#372626" />
            </pattern>
            <marker id="arrowMuted" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#5B4041" />
            </marker>
            <marker id="arrowActive" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto">
              <path d="M0,0 L8,4 L0,8 Z" fill="#80D5CB" />
            </marker>
          </defs>

          <rect x="0" y="0" width="880" height="330" fill="url(#companyGraphGrid)" rx="12" />

          {/* Column Labels */}
          <text x="150" y="24" fill="#AA888A" fontSize="9.5" fontFamily="Space Mono, monospace" textAnchor="middle" letterSpacing="1.5">
            REVENUE TIERS
          </text>
          <text x="430" y="24" fill="#AA888A" fontSize="9.5" fontFamily="Space Mono, monospace" textAnchor="middle" letterSpacing="1.5">
            MRR &amp; COST DRIVERS
          </text>
          <text x="720" y="24" fill="#AA888A" fontSize="9.5" fontFamily="Space Mono, monospace" textAnchor="middle" letterSpacing="1.5">
            SOLVENCY OUTCOME
          </text>

          {/* Edges */}
          {graphData.edges.map((edge) => {
            const src = nodeLayout[edge.source];
            const tgt = nodeLayout[edge.target];
            if (!src || !tgt) return null;
            const active = isEdgeHighlighted(edge);
            const dim = selectedNodeId !== null && !active;

            const startX = src.x + 86;
            const endX = tgt.x - 90;
            const midX = (startX + endX) / 2;

            return (
              <path
                key={edge.id}
                d={`M ${startX} ${src.y} C ${midX} ${src.y}, ${midX} ${tgt.y}, ${endX} ${tgt.y}`}
                fill="none"
                stroke={active ? '#80D5CB' : '#5B4041'}
                strokeWidth={active ? 2.5 : 1.5}
                opacity={dim ? 0.25 : 0.9}
                markerEnd={active ? 'url(#arrowActive)' : 'url(#arrowMuted)'}
                className="transition-all duration-200"
              />
            );
          })}

          {/* Nodes */}
          {graphData.nodes.map((node, idx) => {
            const pos = nodeLayout[node.id] || { x: 150 + idx * 90, y: 165 };
            const style = getTypeStyle(node.type);
            const isSelected = selectedNodeId === node.id;
            const isConnected =
              selectedNodeId !== null &&
              graphData.edges.some(
                (e) =>
                  (e.source === selectedNodeId && e.target === node.id) ||
                  (e.target === selectedNodeId && e.source === node.id)
              );
            const dim = selectedNodeId !== null && !isSelected && !isConnected;

            return (
              <g
                key={node.id}
                onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
                className="cursor-pointer transition-opacity duration-200"
                opacity={dim ? 0.35 : 1}
              >
                <rect
                  x={pos.x - 86}
                  y={pos.y - 26}
                  width="172"
                  height="52"
                  rx="12"
                  fill={style.fill}
                  stroke={isSelected ? '#FFFFFF' : style.stroke}
                  strokeWidth={isSelected ? 2.2 : 1.4}
                />
                <text
                  x={pos.x}
                  y={pos.y - 5}
                  fill="#E3BDBF"
                  fontSize="9"
                  fontFamily="Space Mono, monospace"
                  fontWeight="600"
                  textAnchor="middle"
                >
                  {node.id.toUpperCase()} · {String(node.type).toUpperCase()}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + 13}
                  fill="#FFF8F7"
                  fontSize="11"
                  fontFamily="Space Grotesk, sans-serif"
                  fontWeight="600"
                  textAnchor="middle"
                >
                  {node.data?.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Node Detail Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {graphData.nodes.map((node) => {
          const style = getTypeStyle(node.type);
          const connectedEdges = graphData.edges.filter((e) => e.source === node.id || e.target === node.id);
          const isSelected = selectedNodeId === node.id;

          return (
            <div
              key={node.id}
              onClick={() => setSelectedNodeId(isSelected ? null : node.id)}
              className={`p-4 bg-[#FFF8F7] rounded-xl border transition cursor-pointer ${
                isSelected
                  ? 'border-[#95002A] ring-2 ring-[#95002A]/15'
                  : 'border-[#E3BDBF] hover:border-[#95002A]'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold uppercase text-[#1E1415] font-mono">{node.id}</span>
                <span className={`px-2.5 py-0.5 text-[10px] font-semibold rounded-full uppercase font-mono ${style.badge}`}>
                  {node.type}
                </span>
              </div>
              <div className="text-sm font-semibold text-[#1E1415] mt-1 font-title">{node.data?.label}</div>
              <div className="text-[11px] text-[#5B4041] mt-3 pt-2 border-t border-[#E3BDBF] font-mono">
                {connectedEdges.length} dependency edge(s)
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
