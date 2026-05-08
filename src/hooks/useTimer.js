import { useReducer, useEffect, useRef, useCallback } from 'react';

const MODES = {
  work:       { label: 'Work',        seconds: 25 * 60, color: '#6366f1' },
  shortBreak: { label: 'Short Break', seconds:  5 * 60, color: '#22c55e' },
  longBreak:  { label: 'Long Break',  seconds: 15 * 60, color: '#06b6d4' },
};

function pad(n) { return String(n).padStart(2, '0'); }

function reducer(state, action) {
  switch (action.type) {
    case 'TOGGLE':
      return { ...state, isRunning: !state.isRunning };
    case 'RESET':
      return { ...state, isRunning: false, remaining: MODES[state.mode].seconds };
    case 'TICK':
      if (state.remaining <= 0) return state;
      return { ...state, remaining: state.remaining - 1 };
    case 'COMPLETE':
      return { ...state, isRunning: false, remaining: 0 };
    case 'SET_MODE': {
      const mode = action.mode;
      return { ...state, mode, isRunning: false, remaining: MODES[mode].seconds };
    }
    // Legacy support
    case 'SWITCH_MODE': {
      const next = state.mode === 'work' ? 'shortBreak' : 'work';
      return { ...state, mode: next, isRunning: false, remaining: MODES[next].seconds };
    }
    default:
      return state;
  }
}

// ── Web Audio beep (no external files needed) ────────────────────────────────
function playBeep(type = 'work') {
  try {
    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    const gain = ctx.createGain();
    gain.connect(ctx.destination);

    const notes = type === 'work'
      ? [523, 659, 784]   // C5 E5 G5 — uplifting chord
      : [784, 659, 523];  // G5 E5 C5 — winding down

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      osc.connect(gain);

      const start = ctx.currentTime + i * 0.18;
      gain.gain.setValueAtTime(0, start);
      gain.gain.linearRampToValueAtTime(0.25, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

      osc.start(start);
      osc.stop(start + 0.4);
    });

    setTimeout(() => ctx.close(), 1500);
  } catch (_) {
    // Audio not supported — fail silently
  }
}

// ── Browser notification ─────────────────────────────────────────────────────
async function sendNotification(mode) {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') {
    await Notification.requestPermission();
  }
  if (Notification.permission === 'granted') {
    new Notification(
      mode === 'work' ? '🍅 Pomodoro Complete!' : '☕ Break Over!',
      {
        body: mode === 'work'
          ? 'Great focus session! Time for a break.'
          : 'Break time over — ready to focus again?',
        icon: '/favicon.ico',
      }
    );
  }
}

export function useTimer({ onComplete } = {}) {
  const [state, dispatch] = useReducer(reducer, {
    mode:      'work',
    remaining: MODES.work.seconds,
    isRunning: false,
  });

  const onCompleteRef = useRef(onComplete);
  useEffect(() => { onCompleteRef.current = onComplete; }, [onComplete]);

  // ── Tick ──────────────────────────────────────────────────────────────────
  useEffect(() => {
    if (!state.isRunning) return;
    const id = setInterval(() => dispatch({ type: 'TICK' }), 1000);
    return () => clearInterval(id);
  }, [state.isRunning]);

  // ── Completion ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (state.remaining === 0 && state.isRunning) {
      dispatch({ type: 'COMPLETE' });
      playBeep(state.mode);
      sendNotification(state.mode);
      onCompleteRef.current?.(state.mode);
    }
  }, [state.remaining, state.isRunning, state.mode]);

  const display = `${pad(Math.floor(state.remaining / 60))}:${pad(state.remaining % 60)}`;
  const modeConfig = MODES[state.mode];
  const totalSeconds = MODES[state.mode].seconds;
  const progress = ((totalSeconds - state.remaining) / totalSeconds) * 100;

  return {
    display,
    mode:        state.mode,
    modeConfig,
    isRunning:   state.isRunning,
    remaining:   state.remaining,
    progress,
    dispatch,
    MODES,
  };
}

// Legacy default export for backward compatibility
export default useTimer;