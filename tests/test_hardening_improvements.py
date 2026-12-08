import asyncio
import warnings
import pytest
from starlette.testclient import TestClient

from agents.base_agent import BaseAgent


@pytest.mark.asyncio
async def test_base_agent_execute_tool_without_deprecation_warning():
    async def async_tool(x: int) -> int:
        return x * 2

    def sync_tool(x: int) -> int:
        return x + 5

    agent = BaseAgent(
        name="TestAgent",
        role="Analyst",
        objective="Test",
        system_prompt="Test",
        tools={"async_t": async_tool, "sync_t": sync_tool},
    )

    with warnings.catch_warnings(record=True) as caught:
        warnings.simplefilter("always", DeprecationWarning)
        res_async = await agent.execute_tool("async_t", x=4)
        res_sync = await agent.execute_tool("sync_t", x=4)

    assert res_async == 8
    assert res_sync == 9
    assert not any("iscoroutinefunction" in str(w.message) for w in caught)


def test_api_health_uptime_and_security_headers():
    from api.app import app

    client = TestClient(app)
    res = client.get("/api/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert isinstance(body["uptime_seconds"], (int, float))
    assert body["uptime_seconds"] >= 0.0
    assert res.headers.get("x-content-type-options") == "nosniff"
    assert res.headers.get("referrer-policy") == "strict-origin-when-cross-origin"
    assert res.headers.get("x-frame-options") == "SAMEORIGIN"


def test_simulation_runway_clamp_and_param_bounds():
    from simulation.finance import calculate_runway
    from simulation.params import clamp_param_value, SIM_PARAMS

    assert calculate_runway(-50000.0, 10000.0) == 0.0
    assert calculate_runway(100000.0, -500.0) is None

    spec = SIM_PARAMS["free_to_paid_conversion"]
    assert clamp_param_value("free_to_paid_conversion", -1.0) == spec.lower_bound
    assert clamp_param_value("free_to_paid_conversion", 99.0) == spec.upper_bound
    assert clamp_param_value("unknown_param", 42.5) == 42.5


def test_services_scraper_validation_and_rate_limiter_snapshot():
    from services.website_scraper import validate_scrape_url
    from services.groq_limiter import groq_rate_limiter
    from services.agent_chat import AgentChatRequest
    from pydantic import ValidationError

    ok, msg = validate_scrape_url("https://example.com\nX-Injected: 1")
    assert ok is False
    assert "control" in msg.lower()

    long_url = "https://example.com/" + ("a" * 2050)
    ok_len, msg_len = validate_scrape_url(long_url)
    assert ok_len is False
    assert "maximum length" in msg_len.lower()

    snap = groq_rate_limiter.get_rate_limit_snapshot()
    assert "remaining_tokens" in snap and "tokens_reset_at" in snap

    with pytest.raises(ValidationError):
        AgentChatRequest(agent_key="cfo", message="")


@pytest.mark.asyncio
async def test_state_counters_and_event_bus_awaitables():
    from state.schemas import Task
    from state.shared_state import WorkflowState
    from state.event_bus import EventBus
    from orchestrator.parser import parse_decision_query

    ws = WorkflowState(
        decision=parse_decision_query("Should we launch a free plan?"),
        tasks={
            "t1": Task(id="t1", owner_agent="cfo", status="done"),
            "t2": Task(id="t2", owner_agent="cto", status="failed"),
            "t3": Task(id="t3", owner_agent="growth", status="pending"),
        },
    )
    assert ws.completed_task_count() == 1
    assert ws.failed_task_count() == 1

    received = []
    bus = EventBus()

    async def on_event(evt):
        received.append(evt.type)
        bus.unsubscribe(on_event)

    bus.subscribe(on_event)
    bus.subscribe(on_event)
    assert len(bus.subscribers) == 1
    await bus.emit("task_created", "supervisor", {"ok": True})
    assert received == ["task_created"]


def test_auth_domain_validation_and_missing_seeded_loader(tmp_path):
    from api.auth import create_user
    from data.loader import load_seeded_decisions

    with pytest.raises(ValueError):
        create_user("invalid@localhost", "StrongPass123!", "Test Exec")

    assert load_seeded_decisions(tmp_path / "does_not_exist.json") == []


@pytest.mark.asyncio
async def test_report_contains_stratos_governance_disclaimer():
    from orchestrator.supervisor import Supervisor
    from orchestrator.parser import parse_decision_query

    sup = Supervisor()
    decision = parse_decision_query("Should we launch a free plan?")
    state = await sup.execute_workflow(decision)
    assert state.report is not None
    assert any("Stratos does not execute external actions" in d for d in state.report.disclaimers)
