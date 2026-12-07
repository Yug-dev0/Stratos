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
