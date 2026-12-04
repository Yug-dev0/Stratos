import { useState, useEffect, useRef, useCallback } from 'react';
import { EventItem } from '../api';

export type PlaybackMode = 'cinematic' | 'instant';

interface ChoreographerOptions {
  llmMode?: string; // 'real' | 'mock'
  isRealMode?: boolean;
  speed?: PlaybackMode;
  onComplete?: () => void;
}

export function useEventChoreographer(
  rawEvents: EventItem[],
  options: ChoreographerOptions = {}
) {
  const [choreographedEvents, setChoreographedEvents] = useState<EventItem[]>([]);
  const [playbackSpeed, setPlaybackSpeed] = useState<PlaybackMode>(options.speed || 'cinematic');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const queueRef = useRef<EventItem[]>([]);
  const processedKeysRef = useRef<Set<string>>(new Set());
  const timerRef = useRef<any>(null);
  const playbackSpeedRef = useRef<PlaybackMode>(options.speed || 'cinematic');
  const rawEventsRef = useRef<EventItem[]>(rawEvents);
  rawEventsRef.current = rawEvents;

  useEffect(() => {
    if (options.speed && options.speed !== playbackSpeed) {
      playbackSpeedRef.current = options.speed;
      setPlaybackSpeed(options.speed);
    }
  }, [options.speed, playbackSpeed]);

  const isInstant = playbackSpeed === 'instant';
  const isRealMode = options.isRealMode ?? (options.llmMode || '').trim() === 'real';

  // Generate deterministic event key for deduplication
  const getEventKey = (evt: EventItem, idx: number): string => {
    const p = evt.payload || {};
    const taskPart = p.task_id || p.simulation_id || p.conflict_id || '';
    const attemptPart = p.attempt !== undefined ? `_att${p.attempt}` : '';
    const modePart = p.mode || '';
    return `${evt.ts}_${evt.type}_${evt.agent}_${taskPart}_${attemptPart}_${modePart}_${idx}`;
  };

  // Push new incoming SSE events into the queue
  useEffect(() => {
    const newItems: EventItem[] = [];
    rawEvents.forEach((evt, idx) => {
      const key = getEventKey(evt, idx);
      if (!processedKeysRef.current.has(key)) {
        processedKeysRef.current.add(key);
        newItems.push(evt);
      }
    });

    if (newItems.length > 0) {
      queueRef.current.push(...newItems);
      scheduleNext();
    }
  }, [rawEvents]);

  // Compute dwell time based on event type and mode
  const getDwellTime = useCallback((evt: EventItem, queueLength: number): number => {
    if (playbackSpeedRef.current === 'instant') return 0;

    // High priority events (Chaos injection and failure recovery) execute immediately
    if (
      evt.type === 'failure_injected' ||
      evt.type === 'agent_failed' ||
      evt.type.startsWith('recovery_') ||
      evt.type === 'agent_healed'
    ) {
      return 120;
    }

    // In real LLM mode, latency is already natural; only coalesce rapid bursts
    if (isRealMode) {
      if (queueLength > 5) return 80;
      if (evt.type === 'finding_posted') return 250;
      return 150;
    }

    // Deterministic wave-by-wave pacing in mock/replay mode
    const agent = (evt.agent || '').toLowerCase();
    const agentDelayMap: Record<string, number> = {
      cfo: 220,
      growth: 260,
      cto: 260,
      customer: 260,
      product: 260,
      skeptic: 320,
      supervisor: 250
    };

    switch (evt.type) {
      case 'agent_started': {
        return agentDelayMap[agent] ?? 240;
      }
      case 'finding_posted': {
        if (evt.payload?.type === 'rebuttal') return 550;
        return 680;
      }
      case 'conflict_detected':
        return 450;
      case 'simulation_run':
        return 55;
      case 'verification_passed':
      case 'verification_failed':
        return 200;
      case 'report_ready':
        return 300;
      default:
        return 180;
    }
  }, [isRealMode]);

  // Worker loop to pop events and advance the choreographed timeline
  const scheduleNext = useCallback(() => {
    if (timerRef.current) return;
    if (queueRef.current.length === 0) {
      setIsProcessing(false);
      return;
    }

    setIsProcessing(true);
    const nextEvt = queueRef.current[0];
    const delay = getDwellTime(nextEvt, queueRef.current.length);

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      const popped = queueRef.current.shift();
      if (popped) {
        setChoreographedEvents((prev) => [...prev, popped]);
      }
      scheduleNext();
    }, delay);
  }, [getDwellTime]);

  // Skip queue: flush everything to 0ms immediately
  const skipToReport = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    const remaining = [...queueRef.current];
    queueRef.current = [];
    if (remaining.length > 0) {
      setChoreographedEvents((prev) => [...prev, ...remaining]);
    }
    setIsProcessing(false);
  }, []);

  // Flush when toggled to instant
  useEffect(() => {
    if (isInstant && queueRef.current.length > 0) {
      skipToReport();
    }
  }, [isInstant, skipToReport]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  // Reset when starting a completely fresh run
  const resetChoreographer = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    queueRef.current = [];
    processedKeysRef.current.clear();
    setChoreographedEvents([]);
    setIsProcessing(false);
  }, []);

  // Replay all captured events from Wave 1 in Cinematic mode
  const replayCinematic = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    playbackSpeedRef.current = 'cinematic';
    setPlaybackSpeed('cinematic');
    queueRef.current = [];
    processedKeysRef.current.clear();
    setChoreographedEvents([]);

    const currentEvents = rawEventsRef.current;
    if (currentEvents.length === 0) {
      setIsProcessing(false);
      return;
    }

    currentEvents.forEach((evt, idx) => {
      const key = getEventKey(evt, idx);
      processedKeysRef.current.add(key);
      queueRef.current.push(evt);
    });
    scheduleNext();
  }, [scheduleNext]);

  return {
    choreographedEvents,
    pendingCount: queueRef.current.length,
    playbackSpeed,
    setPlaybackSpeed,
    skipToReport,
    replayCinematic,
    isProcessing,
    reset: resetChoreographer,
    resetChoreographer
  };
}
