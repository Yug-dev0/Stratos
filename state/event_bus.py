import asyncio
import inspect
from typing import Callable, List, Dict, Any, Optional
from state.schemas import Event

class EventBus:
    """Thread-safe async pub/sub bus recording ordered Stratos orchestration events."""

    def __init__(self):
        self.subscribers: List[Callable[[Event], Any]] = []
        self.events: List[Event] = []
        self._lock = asyncio.Lock()

    def subscribe(self, callback: Callable[[Event], Any]) -> None:
        if callback not in self.subscribers:
            self.subscribers.append(callback)

    def unsubscribe(self, callback: Callable[[Event], Any]) -> None:
        if callback in self.subscribers:
            self.subscribers.remove(callback)

    async def emit(self, event_type: str, agent: str, payload: Optional[Dict[str, Any]] = None) -> Event:
        evt = Event(
            type=event_type,  # type: ignore
            agent=agent,
            payload=payload or {}
        )
        async with self._lock:
            self.events.append(evt)

        # Snapshot subscribers so callbacks cannot mutate iteration mid-dispatch
        for sub in list(self.subscribers):
            try:
                res = sub(evt)
                if inspect.isawaitable(res):
                    await res
            except Exception:
                pass
        return evt

    def get_events(self) -> List[Event]:
        return list(self.events)

    def clear(self) -> None:
        self.events.clear()

