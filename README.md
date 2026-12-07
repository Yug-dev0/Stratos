<div id="top" align="center">

<a href="#overview">
  <img src="docs/assets/readme/stratos-hero.svg" alt="Stratos — AI Flight Simulator and Digital Twin for SaaS Founders" width="100%" />
</a>

<br />
<br />

<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11%2B-1E1415?style=for-the-badge&logo=python&logoColor=80D5CB" alt="Python 3.11+" />
  <img src="https://img.shields.io/badge/FastAPI-Backend-95002A?style=for-the-badge&logo=fastapi&logoColor=white" alt="FastAPI" />
  <img src="https://img.shields.io/badge/React_19-TypeScript-006A63?style=for-the-badge&logo=react&logoColor=white" alt="React 19 + TypeScript" />
  <img src="https://img.shields.io/badge/Groq_LPU-Dynamic_Router-1E1415?style=for-the-badge&logo=lightning&logoColor=FFB2B7" alt="Groq LPU Routing" />
  <img src="https://img.shields.io/badge/Tests-231_Passed-006A63?style=for-the-badge&logo=pytest&logoColor=white" alt="231 Tests Passed" />
  <img src="https://img.shields.io/badge/Audit-15_Algorithmic_Checks-95002A?style=for-the-badge&logo=shield&logoColor=white" alt="15 Algorithmic Checks" />
  <img src="https://img.shields.io/badge/License-MIT-1E1415?style=for-the-badge" alt="MIT License" />
</p>

<p align="center">
  <a href="#overview"><b>Overview</b></a> &nbsp;•&nbsp;
  <a href="#visual-tour"><b>Product Tour</b></a> &nbsp;•&nbsp;
  <a href="#orchestration-pipeline"><b>7-Wave DAG</b></a> &nbsp;•&nbsp;
  <a href="#executive-swarm"><b>Executive Board</b></a> &nbsp;•&nbsp;
  <a href="#simulation--governance"><b>Simulation &amp; Audits</b></a> &nbsp;•&nbsp;
  <a href="#quick-start"><b>Quick Start</b></a> &nbsp;•&nbsp;
  <a href="#tech-stack--verification"><b>Tech &amp; Tests</b></a>
</p>

</div>

---

## Overview

**Stratos** is an **AI Flight Simulator and Operational Digital Twin** built for SaaS founders, CFOs, and executive boards.

High-stakes strategic calls—*launching a freemium plan, raising tier pricing by 20%, hiring Enterprise AEs, or expanding infrastructure*—fail when leadership relies on subjective executive votes, disconnected spreadsheets, or hallucinated LLM math. **Stratos** replaces gut-feel debate with a distributed adversarial council backed by deterministic Python cash-flow simulations.

> [!IMPORTANT]
> **Core Architectural Rule:**
> *"AI agents propose bounded `[low, base, high]` assumptions. Deterministic Python (`NumPy` / `SciPy`) calculates financial outcomes. A 15-gate algorithmic verifier cryptographically seals every report."*

### What Makes Stratos Different

- **Adversarial Executive Swarm (No Echo Chambers):** `Supervisor`, `CFO`, `Growth`, `CTO`, `Customer Success`, `Product`, and an independent `Skeptic` auditor debate assumptions across structured wave barriers—never averaging opinions or voting.
- **Deterministic Simulation Over Voting:** Deadlocks enter an **Executive Conflict Arena**, where disputed parameter vectors are flight-tested across 12–24 month trajectories and Monte Carlo distributions.
- **Interactive Boardroom Copilot + Cinematic Wave Replay:** Inspect live execution step-by-step (`Cinematic` wave replay vs. `Instant` snap), click any DAG node to audit its Pydantic `Finding` contract, inject faults mid-run to test Backup Analyst failover, or hold grounded 1-on-1 agent consultations.
- **Swiss Editorial UI System:** Cohesive landing page (`/`), Obsidian twin-radar auth (`/login`), and mission cockpit (`/app`) sharing a Swiss Paper (`#FFFFFF`), Crimson (`#95002A`), Verified Teal (`#006A63` / `#99EFE5`), and Obsidian (`#1E1415`) telemetry aesthetic.

---

## Visual Tour

<table>
  <tr>
    <td width="50%" align="center">
      <b>01 · Swiss Editorial Landing &amp; Live Twin Preview</b><br />
      <img src="docs/assets/readme/stratos-landing.png" alt="Stratos Landing Page Hero and Live Twin Preview" width="100%" /><br />
      <sub>Interactive scenario switcher, deadlock solver toggle, and ARR convergence preview at <code>/</code>.</sub>
    </td>
    <td width="50%" align="center">
      <b>02 · Obsidian Radar Split-Screen Authentication</b><br />
      <img src="docs/assets/readme/stratos-login.png" alt="Stratos Obsidian Radar Login Screen" width="100%" /><br />
      <sub>Animated dual-orbit operational radar paired with founder SSO &amp; demo workspace access at <code>/login</code>.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>03 · Decision Console &amp; Live Boardroom Copilot</b><br />
      <img src="docs/assets/readme/stratos-console-boardroom.png" alt="Stratos Decision Console with Orchestration DAG and Boardroom Copilot" width="100%" /><br />
      <sub>Dynamic Groq Specialist Router, 12-task Obsidian DAG topology, and grounded Whole Board dialogue at <code>/app</code>.</sub>
    </td>
    <td width="50%" align="center">
      <b>04 · Cinematic Wave Choreography &amp; Replay</b><br />
      <img src="docs/assets/readme/stratos-cinematic-wave.png" alt="Stratos Cinematic Wave Playback Mid-Execution" width="100%" /><br />
      <sub>Watch all 7 orchestration phases animate wave-by-wave (<code>0/12 → 12/12 Done</code>) or skip via <code>Instant</code>.</sub>
    </td>
  </tr>
</table>

---

## Orchestration Pipeline

<p align="center">
  <img src="docs/assets/readme/stratos-dag-flow.svg" alt="Stratos 7-Wave Multi-Agent Execution Pipeline" width="100%" />
</p>

Every strategic prompt executes across a decoupled topological DAG where qualitative reasoning and numerical computation stay strictly isolated:

```mermaid
flowchart LR
  U["Founder Strategic Prompt"] --> R["Supervisor / Groq Router<br/><b>Dynamic Task Dispatch</b>"]

  subgraph W1["Wave 1 · Parallel Functional Specialists"]
    direction TB
    CFO["CFO<br/><i>Solvency &amp; Runway</i>"]
    GRO["Growth<br/><i>Funnel &amp; CAC</i>"]
    CTO["CTO<br/><i>Infra &amp; Compute</i>"]
    CS["Customer Success<br/><i>Churn &amp; Tickets</i>"]
    PRD["Product<br/><i>Tiers &amp; Gating</i>"]
  end

  subgraph W2["Wave 2–3 · Adversarial Audit &amp; Debate"]
    SKP["Skeptic Audit<br/><i>Challenges Optimism</i>"] --> DEB["Cross-Agent Rebuttals<br/><i>Defend · Compromise · Concede</i>"]
  end

  subgraph W4["Wave 4 · Resolution &amp; Math Engine"]
    ARN["Executive Conflict Arena<br/><i>No Majority Voting</i>"] --> SIM["Deterministic Python Sim<br/><i>NumPy · SciPy · Seed 42</i>"]
  end

  subgraph W5["Wave 5 · Synthesis &amp; Governance"]
    RPT["Dynamic Executive Synthesis"] --> VER["15-Check Verifier<br/><i>SHA-256 Sealed</i>"]
    VER --> HITL["Human Sign-Off Gate<br/><i>Approve · Revise · Reject</i>"]
  end

  R --> CFO & GRO & CTO & CS & PRD
  CFO & GRO & CTO & CS & PRD --> SKP
  DEB --> ARN

  classDef obsidian fill:#1E1415,stroke:#5B4041,stroke-width:1.5px,color:#FFF8F7;
  classDef crimson fill:#67001B,stroke:#FFB2B7,stroke-width:1.5px,color:#FFD0D2;
  classDef teal fill:#003733,stroke:#80D5CB,stroke-width:1.5px,color:#99EFE5;
  class U,R,ARN obsidian;
  class CFO,GRO,CTO,CS,PRD,SIM,VER,HITL teal;
  class SKP,DEB,RPT crimson;
```

<details>
<summary><b>Click to expand the 7-Wave Execution Breakdown</b></summary>

1. **Strategic Intake & Dynamic Specialist Routing:** The **Supervisor** analyzes the executive prompt and activates only relevant functional specialists (or dispatches all 5 for company-wide pricing shifts).
2. **Parallel Specialist Evaluation (Wave 1):** Selected specialists inspect balance sheet telemetry and private tools, emitting strictly bounded `[low, base, high]` assumption ranges validated by Pydantic.
3. **Skeptic Adversarial Audit (Wave 2):** Cross-examines peer claims against industry benchmarks, emits explicit challenge critiques, and flags optimistic assumptions.
4. **Cross-Agent Discussion & Rebuttals (Wave 3):** Specialists defend empirical positions, compromise on uncertainty bounds, or concede unsubstantiated claims before simulation.
5. **Executive Conflict Arena & Python Simulation Engine (Wave 4):** Disagreements dispatch side-by-side 12–24 month trajectories in [`simulation/saas_model.py`](simulation/saas_model.py) (`seed=42`). Constraints (such as a `10.0-month` cash runway floor) automatically invalidate risky branches.
6. **Dynamic Strategic Synthesis:** Synthesizes verified numbers, specialist rationales, guardrails, flip-points, and a 5-driver empirical confidence score (`High` / `Medium` / `Low`).
7. **15-Check Algorithmic Verifier & Sign-Off Gate:** Runs [`verification/verifier.py`](verification/verifier.py), seals the artifact with a SHA-256 hash (`# Stratos Decision Stress-Test Report`), and records leadership approval into Calibration & Outcome Memory.

</details>

---

## Executive Swarm

| Executive Role | Module | Core Mandate | Proposed Bounded Parameters | Boardroom Consultation |
|:---|:---|:---|:---|:---:|
| **Supervisor** | [`orchestrator/supervisor.py`](orchestrator/supervisor.py) | Dynamic routing, DAG barrier sync, synthesis | Task graph dispatch &amp; conflict framing | Whole Board (`board`) |
| **CFO** | [`agents/specialists.py`](agents/specialists.py) | Runway protection &amp; unit-economics solvency | `free_to_paid_conversion`, `infra_cost_per_user` | Direct (`cfo`) |
| **Growth** | [`agents/specialists.py`](agents/specialists.py) | Top-of-funnel acquisition &amp; conversion pacing | `monthly_free_signups`, `paid_funnel_lift` | Direct (`growth`) |
| **CTO** | [`agents/specialists.py`](agents/specialists.py) | Cloud compute costs, API latency &amp; SLA caps | `infra_cost_per_free_user`, `usage_cap_reduction` | Direct (`cto`) |
| **Customer Success** | [`agents/specialists.py`](agents/specialists.py) | Retention cohorts, churn control &amp; ticket capacity | `paid_to_free_cannibalization`, `ticket_rate` | Direct (`customer`) |
| **Product** | [`agents/specialists.py`](agents/specialists.py) | Plan tier boundaries &amp; upgrade triggers | `activation_drop_gating`, `cap_conversion_uplift` | Direct (`product`) |
| **Skeptic** | [`agents/specialists.py`](agents/specialists.py) | Adversarial stress-testing &amp; provenance audit | Audits peer bias, applies sensitivity haircuts | Direct (`skeptic`) |
| **Backup Analyst** | [`agents/backup_agent.py`](agents/backup_agent.py) | Tier-2 fault-tolerance failover on crash/timeout | Bounded fallback priors keeping DAG sealed | Auto-Failover |

### Empirical Conflict Arena vs. Legacy Consensus

| Decision Paradigm | Behavior When `CFO` &amp; `Growth` Clash | Outcome Risk |
|:---|:---|:---|
| **Majority Voting** | 3 expansion-oriented votes override CFO solvency warning | Breaches cash runway floor |
| **Single-LLM Averaging** | Averages `1.0%` and `4.8%` into an arbitrary `2.9%` midpoint | Ungrounded synthetic hallucination |
| **Stratos Conflict Arena** | Runs both assumptions through 12–24mo simulations &amp; Monte Carlo bands | Resolves via solvency invariants (`decided_by_simulation`) |

---

## Simulation & Governance

<table>
  <tr>
    <td width="50%" align="center">
      <b>Strategy Ranking &amp; Tornado Sensitivity</b><br />
      <img src="docs/assets/readme/stratos-report-matrix.png" alt="Stratos Strategy Ranking, Scenario Matrix and Tornado Sensitivity" width="100%" /><br />
      <sub>Feasibility checks against the 10-month runway floor paired with Tornado parameter swings.</sub>
    </td>
    <td width="50%" align="center">
      <b>Causal Telemetry &amp; Company Dependency Graph</b><br />
      <img src="docs/assets/readme/stratos-company-graph.png" alt="Stratos Causal Company Dependency Graph Highlighting MRR Node" width="100%" /><br />
      <sub>Click any tier, revenue, or cost node to trace causal upstream/downstream edges live.</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <b>Bias Calibration &amp; Outcome Memory</b><br />
      <img src="docs/assets/readme/stratos-calibration.png" alt="Stratos Decision Calibration and Outcome Memory" width="100%" /><br />
      <sub>Tracks MAPE revenue variance and stores Human-in-the-Loop sign-off approvals &amp; notes.</sub>
    </td>
    <td width="50%" align="center">
      <b>Data-First Onboarding &amp; Telemetry Connectors</b><br />
      <img src="docs/assets/readme/stratos-data-onboarding.png" alt="Stratos Data-First Company Onboarding and Connectors" width="100%" /><br />
      <sub>Markdown ingestion, SSRF-guarded website scraping, and 12 specialist connector cards.</sub>
    </td>
  </tr>
</table>

### Deterministic Flight Charts (`seed=42`)

| Tornado Sensitivity Swing | Strategy Scenario Matrix |
|:---:|:---:|
| <img src="docs/assets/charts/tornado_sensitivity.svg" alt="Tornado Sensitivity Chart" width="100%" /> | <img src="docs/assets/charts/scenario_comparison.svg" alt="Scenario Comparison Chart" width="100%" /> |

| Monte Carlo Quantile Bands | Cash Runway & Solvency Boundary |
|:---:|:---:|
| <img src="docs/assets/charts/monte_carlo_distribution.svg" alt="Monte Carlo Quantile Bands Chart" width="100%" /> | <img src="docs/assets/charts/runway_constraint.svg" alt="Cash Runway Solvency Trajectory Chart" width="100%" /> |

<details>
<summary><b>15 Algorithmic Verification Checks (<code>verification/verifier.py</code>)</b></summary>

1. `verify_units`
2. `verify_company_financial_tie_outs`
3. `verify_provenance_integrity`
4. `verify_report_data_traceability`
5. `verify_required_sections`
6. `verify_number_registry`
7. `verify_prose_numbers`
8. `verify_decision_consistency`
9. `verify_financial_reconciliation`
10. `verify_runway_integrity`
11. `verify_assumption_consistency`
12. `verify_numerical_claim_traceability`
13. `verify_agent_participation_integrity`
14. `verify_simulation_reproducibility`
15. `verify_recommendation_constraints`

</details>

<details>
<summary><b>Chaos Engineering &amp; Mid-Run Fault Recovery (<code>orchestrator/fault_injector.py</code>)</b></summary>

- **Transient Faults:** Inject crashes, API latency spikes, or schema corruption (`1` failing attempt) directly from the Console's **Fault Injection** tab and watch exponential-backoff retries preserve the specialist's findings.
- **Fatal Crash Failover:** Exhaust retries (`persist=true`) to trigger Tier-2 failover to the autonomous **Backup Analyst**, degrading gracefully without crashing the DAG.
- **Live Heal & Re-inject:** Clear faults and restore the primary specialist directly from the Inspector modal or Fault console.

</details>

<details>
<summary><b>NimbusDesk Reference Series A Baseline Metrics</b></summary>

```text
Cash Balance:                 $1,650,000     Current MRR:         $110,370 ($1.32M ARR)
Monthly Net Burn:               $125,000     Paying Customers:                       655
Current Runway:              13.2 months     Blended CAC:                         $1,450
Minimum Runway Constraint:   10.0 months     Cloud Infrastructure Burn:       $14,500/mo
```

</details>

---

## Quick Start

Run **Stratos** locally in deterministic **mock mode** with zero external API keys required:

### 1. Clone & Install Backend

```bash
git clone https://github.com/Yug-dev0/Stratos.git
cd Stratos

# Option A: Using uv (recommended)
uv venv .venv
source .venv/bin/activate
uv pip install -e ".[dev]"

# Option B: Standard venv + pip
python3 -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
```

### 2. Build Frontend Bundle

```bash
npm --prefix ui install
npm --prefix ui run build
```

> `npm --prefix ui run build` automatically executes `node scripts/check-no-fake-numbers.mjs` (`prebuild`), TypeScript (`tsc`), and Vite production bundling into `ui/dist/`.

### 3. Launch Stratos Server

```bash
.venv/bin/uvicorn api.app:app --host 127.0.0.1 --port 8020
```

Open **`http://127.0.0.1:8020/`** for the Landing Page, **`/login`** for Workspace Sign-In (**Auto-Fill Demo**: `ceo@nimbusdesk.io`), and **`/app`** for the Stratos Executive Flight Simulator Console.

Verify health:

```bash
curl http://127.0.0.1:8020/api/health
# {"status":"ok","version":"0.1.0","llm_mode":"mock",...}
```

### Optional: Real LLM Mode (Groq / Gemini / OpenAI / Cerebras)

Create a `.env` file in the repository root:

```env
LLM_MODE=real
LLM_PROVIDER=groq
GROQ_API_KEY=your_groq_api_key_here
GROQ_MODEL=llama-3.3-70b-versatile
```

Verify provider connectivity:

```bash
.venv/bin/python scripts/check_provider.py
```

> [!TIP]
> Record live runs with `LLM_MODE=record` into [`tests/cassettes/`](tests/cassettes/), then switch to `LLM_MODE=replay` for deterministic zero-latency demos.

---

## Tech Stack & Verification

| Layer | Technology | Role |
|:---|:---|:---|
| **API & Streaming** | Python `3.11+` · FastAPI · Uvicorn · SSE | REST endpoints, session auth cookies, and real-time decision event streams |
| **Orchestration** | Custom Topological DAG · Groq LPU · Pydantic | Multi-wave specialist routing, blackboard state, and fault-tolerant failover |
| **Math & Simulation** | NumPy · SciPy · SQLite | Pure-Python cohort projections, Monte Carlo quantiles, and checkpoints |
| **Frontend Cockpit** | React `19.0.0` · TypeScript `5.7.0` · Vite `6.2.0` · Tailwind CSS | Swiss Paper + Obsidian visual system, SVG DAG canvas, and Boardroom copilot |
| **Testing & Guardrails** | Pytest (`231 passed, 3 skipped`) · `check-no-fake-numbers.mjs` | Unit, chaos recovery, onboarding, auth, invariance, and no-hardcoded-metric gates |

```bash
# Run full backend verification suite
.venv/bin/pytest -q

# Verify TypeScript types, UI number audit, and Vite bundle
npm --prefix ui run typecheck && npm --prefix ui run build
```

### Keyboard Shortcuts & Accessibility

- **`Enter` / `Space`** on any verified SVG DAG node opens the Finding Inspector modal.
- **`Escape`** closes the Finding Inspector modal, Boardroom mode selector, or Integration Connector modal cleanly.
- **`Enter` / `Shift + Enter`** in the Boardroom prompt submits an inquiry or inserts a multiline break.

---

## Further Reading

- **[Executive Pitch & Q&A Guide](docs/PITCH.md)** — Plain-English product narrative and architectural thesis.
- **[Tech Stack & Engineering Tradeoffs](docs/TECHSTACK.md)** — Communication contracts and why simulations settle deadlocks.
- **[Data-First Onboarding Guide](docs/DATA_ONBOARDING.md)** — Markdown extractor schema, SSRF rules, and connector endpoints.
- **[Boardroom Architecture](docs/BOARDROOM.md)** — Whole Board DAG execution vs. grounded 1-on-1 agent chat.
- **[Full Technical Architecture](docs/ARCHITECTURE.md)** — End-to-end subsystem reference.

---

## Author, License & Acknowledgements

- **Author & Maintainer:** **Yug** ([@Yug-dev0](https://github.com/Yug-dev0))
- **Repository:** [Yug-dev0/Stratos](https://github.com/Yug-dev0/Stratos)
- **License:** Open source under the **[MIT License](LICENSE)**.

<br />

<p align="center">
  <img src="docs/assets/readme/stratos-footer.svg" alt="Stratos — Deterministic Engine v2.4" width="100%" />
</p>

<p align="center">
  <a href="#top"><b>Back to Top ↑</b></a>
</p>
