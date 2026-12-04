import supervisorSvg from '../assets/agents/supervisor.svg';
import cfoSvg from '../assets/agents/cfo.svg';
import growthSvg from '../assets/agents/growth.svg';
import ctoSvg from '../assets/agents/cto.svg';
import customerSvg from '../assets/agents/customer.svg';
import productSvg from '../assets/agents/product.svg';
import skepticSvg from '../assets/agents/skeptic.svg';
import backupSvg from '../assets/agents/backup.svg';

export interface AgentMeta {
  id: string;
  name: string;
  shortCode: string;
  materialIcon: string;
  role: string;
  department: string;
  color: {
    primary: string;
    bg: string;
    border: string;
    text: string;
    glow: string;
    halo: string;
  };
  avatar: string;
  primaryTool: string;
  tools: string[];
  workingStatusText: string;
  charter: string;
}

export const AGENT_ROSTER: Record<string, AgentMeta> = {
  supervisor: {
    id: 'supervisor',
    name: 'Supervisor',
    shortCode: 'SUP',
    materialIcon: 'hub',
    role: 'Orchestration Hub',
    department: 'Executive Coordination',
    color: {
      primary: '#80D5CB',
      bg: 'rgba(0, 106, 99, 0.2)',
      border: 'rgba(128, 213, 203, 0.5)',
      text: '#80D5CB',
      glow: 'rgba(128, 213, 203, 0.35)',
      halo: 'ring-teal-500/50'
    },
    avatar: supervisorSvg,
    primaryTool: 'decompose_decision',
    tools: ['decompose_decision', 'reconcile_assumptions', 'run_simulation', 'build_report'],
    workingStatusText: 'Coordinating multi-agent DAG execution...',
    charter: 'Divides complex strategic queries into tasks, routes data, settles empirical conflicts, and finalizes reports.'
  },
  cfo: {
    id: 'cfo',
    name: 'CFO',
    shortCode: 'CFO',
    materialIcon: 'account_balance',
    role: 'Financial Analyst',
    department: 'Finance & Treasury',
    color: {
      primary: '#80D5CB',
      bg: 'rgba(0, 106, 99, 0.2)',
      border: 'rgba(128, 213, 203, 0.5)',
      text: '#80D5CB',
      glow: 'rgba(128, 213, 203, 0.35)',
      halo: 'ring-emerald-500/50'
    },
    avatar: cfoSvg,
    primaryTool: 'lookup_financials',
    tools: ['lookup_financials'],
    workingStatusText: 'Pulling financials & cash runway...',
    charter: 'Protects gross margins, enforces the 10-month runway floor, and models unit economic sensitivity.'
  },
  growth: {
    id: 'growth',
    name: 'Growth',
    shortCode: 'GRO',
    materialIcon: 'trending_up',
    role: 'Acquisition Strategist',
    department: 'Marketing & Sales',
    color: {
      primary: '#99EFE5',
      bg: 'rgba(0, 106, 99, 0.2)',
      border: 'rgba(153, 239, 229, 0.5)',
      text: '#99EFE5',
      glow: 'rgba(153, 239, 229, 0.35)',
      halo: 'ring-sky-500/50'
    },
    avatar: growthSvg,
    primaryTool: 'lookup_funnel',
    tools: ['lookup_funnel'],
    workingStatusText: 'Evaluating top-of-funnel conversion & CAC...',
    charter: 'Maximizes customer acquisition velocity, expansion loops, and free-to-paid conversion efficiency.'
  },
  cto: {
    id: 'cto',
    name: 'CTO',
    shortCode: 'CTO',
    materialIcon: 'memory',
    role: 'Infrastructure Architect',
    department: 'Engineering & DevOps',
    color: {
      primary: '#FFB2B7',
      bg: 'rgba(149, 0, 42, 0.25)',
      border: 'rgba(255, 178, 183, 0.5)',
      text: '#FFB2B7',
      glow: 'rgba(255, 178, 183, 0.35)',
      halo: 'ring-rose-500/50'
    },
    avatar: ctoSvg,
    primaryTool: 'lookup_infra_costs',
    tools: ['lookup_infra_costs'],
    workingStatusText: 'Profiling cloud infrastructure compute scale...',
    charter: 'Analyzes hosting elasticity, per-user cloud resource consumption, and reliability overhead.'
  },
  customer: {
    id: 'customer',
    name: 'Customer',
    shortCode: 'CS',
    materialIcon: 'support_agent',
    role: 'Retention & Success',
    department: 'Customer Experience',
    color: {
      primary: '#E3BDBF',
      bg: 'rgba(91, 64, 65, 0.3)',
      border: 'rgba(227, 189, 191, 0.5)',
      text: '#E3BDBF',
      glow: 'rgba(227, 189, 191, 0.35)',
      halo: 'ring-amber-500/50'
    },
    avatar: customerSvg,
    primaryTool: 'lookup_support_metrics',
    tools: ['lookup_customers', 'lookup_support_metrics'],
    workingStatusText: 'Analyzing cohort churn rates & ticket volume...',
    charter: 'Protects user retention, evaluates NPS impact, and monitors support headcount bandwidth.'
  },
  product: {
    id: 'product',
    name: 'Product',
    shortCode: 'PRD',
    materialIcon: 'inventory_2',
    role: 'Packaging & Pricing',
    department: 'Product Management',
    color: {
      primary: '#FFB2B7',
      bg: 'rgba(190, 18, 60, 0.22)',
      border: 'rgba(255, 178, 183, 0.5)',
      text: '#FFB2B7',
      glow: 'rgba(255, 178, 183, 0.35)',
      halo: 'ring-pink-500/50'
    },
    avatar: productSvg,
    primaryTool: 'lookup_customers',
    tools: ['lookup_customers'],
    workingStatusText: 'Evaluating tier packaging & feature ceilings...',
    charter: 'Designs feature gates, usage quotas, tier value proposition, and prevents cannibalization.'
  },
  skeptic: {
    id: 'skeptic',
    name: 'Skeptic',
    shortCode: 'SKP',
    materialIcon: 'gavel',
    role: 'Independent Auditor',
    department: 'Internal Governance',
    color: {
      primary: '#FFB4AB',
      bg: 'rgba(186, 26, 26, 0.25)',
      border: 'rgba(255, 180, 171, 0.5)',
      text: '#FFB4AB',
      glow: 'rgba(255, 180, 171, 0.35)',
      halo: 'ring-rose-500/50'
    },
    avatar: skepticSvg,
    primaryTool: 'audit_assumptions',
    tools: ['audit_assumptions', 'verify_provenance'],
    workingStatusText: 'Auditing peer assumptions for optimistic bias...',
    charter: 'Adversarial auditor poking holes in optimistic projections and benchmarking historical plausibility.'
  },
  backup: {
    id: 'backup',
    name: 'Backup Analyst',
    shortCode: 'BKP',
    materialIcon: 'shield',
    role: 'Failover Sentinel',
    department: 'Resilience Layer',
    color: {
      primary: '#99EFE5',
      bg: 'rgba(0, 80, 74, 0.3)',
      border: 'rgba(153, 239, 229, 0.5)',
      text: '#99EFE5',
      glow: 'rgba(153, 239, 229, 0.4)',
      halo: 'ring-teal-500/60'
    },
    avatar: backupSvg,
    primaryTool: 'telemetry_derivation',
    tools: ['telemetry_derivation'],
    workingStatusText: 'Deriving conservative fallback estimates...',
    charter: 'Automated Tier 2 failover agent providing safe conservative estimates when primary agents crash.'
  }
};

export function getAgentMeta(agentName?: string): AgentMeta {
  if (!agentName) return AGENT_ROSTER.supervisor;
  const key = agentName.toLowerCase().trim().replace(/[^a-z]/g, '');
  if (key.includes('backup')) return AGENT_ROSTER.backup;
  if (key.includes('cfo')) return AGENT_ROSTER.cfo;
  if (key.includes('growth')) return AGENT_ROSTER.growth;
  if (key.includes('cto')) return AGENT_ROSTER.cto;
  if (key.includes('customer')) return AGENT_ROSTER.customer;
  if (key.includes('product')) return AGENT_ROSTER.product;
  if (key.includes('skeptic')) return AGENT_ROSTER.skeptic;
  return AGENT_ROSTER.supervisor;
}
