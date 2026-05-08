import { useState, useCallback } from 'react';
import { useTimer } from '../hooks/useTimer';
import { useApp } from '../context/AppContext';

const PRIORITY_CONFIG = {
  high:   { color: '#ef4444', bg: 'rgba(239,68,68,0.12)',  label: '🔥 High'   },
  medium: { color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', label: '⚡ Med'   },
  low:    { color: '#22c55e', bg: 'rgba(34,197,94,0.12)',  label: '✓ Low'    },
};

const MODE_CONFIG = {
  work:       { label: '🎯 Work',        color: '#6366f1', bg: 'rgba(99,102,241,0.12)'  },
  shortBreak: { label: '☕ Short Break', color: '#22c55e', bg: 'rgba(34,197,94,0.12)'   },
  longBreak:  { label: '🌙 Long Break',  color: '#06b6d4', bg: 'rgba(6,182,212,0.12)'   },
};

const DAILY_GOAL = 6;

export default function PomodoroCard() {
  const { tasks, addTask, toggleTask, deleteTask, logSession, todaySessions } = useApp();
  const [newTask, setNewTask]   = useState('');
  const [priority, setPriority] = useState('medium');
  const [activeTab, setActiveTab] = useState('tasks'); // 'tasks' | 'history'
  const [soundOn, setSoundOn]   = useState(true);
  const [lastCompleted, setLastCompleted] = useState(null);

  const handleComplete = useCallback((mode) => {
    if (mode === 'work') {
      logSession('work');
      setLastCompleted(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }
  }, [logSession]);

  const { display, mode, modeConfig, isRunning, progress, dispatch, MODES } = useTimer({
    onComplete: handleComplete,
  });

  const handleAdd = () => {
    const text = newTask.trim();
    if (!text) return;
    addTask(text, priority, 'manual');
    setNewTask('');
  };

  const pendingTasks   = tasks.filter(t => !t.completed);
  const completedTasks = tasks.filter(t => t.completed)
    .sort((a, b) => new Date(b.completedAt || 0) - new Date(a.completedAt || 0));

  const goalPct   = Math.min((todaySessions / DAILY_GOAL) * 100, 100);
  const mc        = MODE_CONFIG[mode];
  const circleR   = 54;
  const circleC   = 2 * Math.PI * circleR;
  const circleDash = circleC - (progress / 100) * circleC;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '100%' }}>

      {/* ── Mode selector ───────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '6px', background: 'var(--stat-bg)', borderRadius: '10px', padding: '4px' }}>
        {Object.entries(MODE_CONFIG).map(([key, cfg]) => (
          <button
            key={key}
            onClick={() => dispatch({ type: 'SET_MODE', mode: key })}
            style={{
              flex: 1,
              padding: '6px 4px',
              borderRadius: '7px',
              border: 'none',
              background: mode === key ? cfg.color : 'transparent',
              color: mode === key ? '#fff' : 'var(--text-muted)',
              fontSize: '11px',
              fontWeight: mode === key ? 700 : 400,
              cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
              transition: 'all 0.2s',
              whiteSpace: 'nowrap',
            }}
          >
            {cfg.label}
          </button>
        ))}
      </div>

      {/* ── Timer circle ────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
        <div style={{ position: 'relative', width: '140px', height: '140px' }}>
          {/* SVG ring */}
          <svg width="140" height="140" viewBox="0 0 140 140" style={{ position: 'absolute', top: 0, left: 0 }}>
            {/* Track */}
            <circle cx="70" cy="70" r={circleR} fill="none" stroke="rgba(156,163,175,0.12)" strokeWidth="8" />
            {/* Progress */}
            <circle
              cx="70" cy="70" r={circleR}
              fill="none"
              stroke={mc.color}
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={circleC}
              strokeDashoffset={circleDash}
              transform="rotate(-90 70 70)"
              style={{
                transition: isRunning ? 'stroke-dashoffset 1s linear' : 'stroke-dashoffset 0.3s ease',
                filter: `drop-shadow(0 0 6px ${mc.color}88)`,
              }}
            />
          </svg>

          {/* Timer text */}
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column',
            alignItems: 'center', justifyContent: 'center', gap: '2px',
          }}>
            <span style={{
              fontFamily: 'monospace',
              fontSize: '32px',
              fontWeight: 800,
              color: mc.color,
              letterSpacing: '1px',
              lineHeight: 1,
              textShadow: `0 0 20px ${mc.color}55`,
            }}>
              {display}
            </span>
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontWeight: 500 }}>
              {MODES[mode].label}
            </span>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <button
            onClick={() => dispatch({ type: 'TOGGLE' })}
            style={{
              padding: '10px 28px',
              borderRadius: '12px',
              border: 'none',
              background: isRunning
                ? 'rgba(239,68,68,0.15)'
                : `linear-gradient(135deg, ${mc.color}, ${mc.color}cc)`,
              color: isRunning ? '#fca5a5' : '#fff',
              fontSize: '14px',
              fontWeight: 700,
              cursor: 'pointer',
              fontFamily: 'Outfit, sans-serif',
              transition: 'all 0.2s',
              boxShadow: isRunning ? 'none' : `0 4px 14px ${mc.color}44`,
            }}
          >
            {isRunning ? '⏸ Pause' : '▶ Start'}
          </button>
          <button
            onClick={() => dispatch({ type: 'RESET' })}
            style={{
              padding: '10px 14px', borderRadius: '12px',
              border: '1px solid var(--card-border)', background: 'var(--stat-bg)',
              color: 'var(--text-muted)', fontSize: '16px', cursor: 'pointer',
            }}
            title="Reset"
          >↺</button>
          <button
            onClick={() => setSoundOn(v => !v)}
            style={{
              padding: '10px 12px', borderRadius: '12px',
              border: '1px solid var(--card-border)', background: 'var(--stat-bg)',
              color: soundOn ? mc.color : 'var(--text-muted)',
              fontSize: '15px', cursor: 'pointer',
            }}
            title={soundOn ? 'Sound on' : 'Sound off'}
          >
            {soundOn ? '🔔' : '🔕'}
          </button>
        </div>
      </div>

      {/* ── Daily goal bar ──────────────────────────────────────────────────── */}
      <div style={{
        padding: '10px 14px',
        borderRadius: '12px',
        background: 'var(--stat-bg)',
        border: '1px solid var(--card-border)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
            Daily Goal
          </span>
          <span style={{ fontSize: '11px', fontWeight: 700, color: goalPct >= 100 ? '#22c55e' : mc.color }}>
            {todaySessions} / {DAILY_GOAL} sessions
            {goalPct >= 100 && ' 🎉'}
          </span>
        </div>
        <div style={{ height: '6px', borderRadius: '3px', background: 'rgba(156,163,175,0.15)', overflow: 'hidden' }}>
          <div style={{
            height: '100%',
            width: `${goalPct}%`,
            borderRadius: '3px',
            background: goalPct >= 100
              ? 'linear-gradient(90deg, #22c55e, #86efac)'
              : `linear-gradient(90deg, ${mc.color}, ${mc.color}99)`,
            transition: 'width 0.5s ease',
            boxShadow: `0 0 8px ${mc.color}66`,
          }} />
        </div>

        {/* Session dots */}
        <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
          {Array.from({ length: DAILY_GOAL }, (_, i) => (
            <div
              key={i}
              style={{
                flex: 1, height: '4px', borderRadius: '2px',
                background: i < todaySessions
                  ? mc.color
                  : 'rgba(156,163,175,0.15)',
                transition: 'background 0.3s ease',
                boxShadow: i < todaySessions ? `0 0 6px ${mc.color}88` : 'none',
              }}
            />
          ))}
        </div>

        {lastCompleted && (
          <p style={{ margin: '6px 0 0', fontSize: '10px', color: '#86efac' }}>
            ✓ Last session completed at {lastCompleted}
          </p>
        )}
      </div>

      {/* ── Add task row ────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '6px' }}>
        <input
          value={newTask}
          onChange={e => setNewTask(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="Add a task…"
          style={{
            flex: 1, padding: '8px 12px', borderRadius: '8px',
            border: '1px solid var(--card-border)', background: 'var(--input-bg)',
            color: 'var(--text-primary)', fontSize: '13px', outline: 'none',
            fontFamily: 'Outfit, sans-serif',
          }}
        />
        <select
          value={priority}
          onChange={e => setPriority(e.target.value)}
          style={{
            padding: '8px', borderRadius: '8px',
            border: '1px solid var(--card-border)', background: 'var(--input-bg)',
            color: 'var(--text-primary)', fontSize: '13px', cursor: 'pointer',
            fontFamily: 'Outfit, sans-serif', outline: 'none',
          }}
        >
          <option value="high">🔥</option>
          <option value="medium">⚡</option>
          <option value="low">✓</option>
        </select>
        <button
          onClick={handleAdd}
          disabled={!newTask.trim()}
          style={{
            padding: '8px 14px', borderRadius: '8px', border: 'none',
            background: newTask.trim() ? `linear-gradient(135deg, ${mc.color}, ${mc.color}aa)` : 'var(--stat-bg)',
            color: '#fff', cursor: newTask.trim() ? 'pointer' : 'not-allowed',
            fontSize: '16px', fontFamily: 'Outfit, sans-serif',
            boxShadow: newTask.trim() ? `0 2px 8px ${mc.color}44` : 'none',
            transition: 'all 0.2s',
          }}
        >+</button>
      </div>

      {/* ── Tabs ────────────────────────────────────────────────────────────── */}
      <div style={{ display: 'flex', gap: '4px', borderBottom: '1px solid var(--card-border)', paddingBottom: '8px' }}>
        {[
          { key: 'tasks',   label: `Tasks (${pendingTasks.length})` },
          { key: 'history', label: `✓ History (${completedTasks.length})` },
        ].map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            style={{
              padding: '4px 12px', borderRadius: '6px', border: 'none',
              background: activeTab === key ? mc.bg : 'transparent',
              color: activeTab === key ? mc.color : 'var(--text-muted)',
              fontSize: '12px', fontWeight: activeTab === key ? 600 : 400,
              cursor: 'pointer', fontFamily: 'Outfit, sans-serif', transition: 'all 0.2s',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* ── Task list ───────────────────────────────────────────────────────── */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {activeTab === 'tasks' && (
          <>
            {pendingTasks.length === 0 && (
              <EmptyState icon="🚀" text="No tasks yet — add one above!" />
            )}
            {pendingTasks.map(task => (
              <TaskRow
                key={task.id}
                task={task}
                onToggle={toggleTask}
                onDelete={deleteTask}
                accentColor={mc.color}
              />
            ))}
          </>
        )}

        {activeTab === 'history' && (
          <>
            {completedTasks.length === 0 && (
              <EmptyState icon="🎉" text="No completed tasks yet!" />
            )}
            {completedTasks.map(task => (
              <HistoryRow key={task.id} task={task} onDelete={deleteTask} />
            ))}
          </>
        )}
      </div>
    </div>
  );
}

// ── Task row ──────────────────────────────────────────────────────────────────
function TaskRow({ task, onToggle, onDelete, accentColor }) {
  const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '9px 10px', borderRadius: '10px',
      background: 'var(--stat-bg)',
      border: '1px solid var(--card-border)',
      transition: 'all 0.2s',
    }}>
      <button
        onClick={() => onToggle(task.id)}
        style={{
          width: '18px', height: '18px', borderRadius: '5px', flexShrink: 0,
          border: `2px solid ${pc.color}`,
          background: 'transparent',
          cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: '10px', transition: 'all 0.15s',
        }}
      />
      <span style={{
        flex: 1, color: 'var(--text-primary)', fontSize: '13px',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {task.text}
      </span>
      {task.source && task.source !== 'manual' && (
        <span style={{
          fontSize: '10px', padding: '2px 6px', borderRadius: '4px', flexShrink: 0,
          background: task.source === 'ai' ? 'rgba(139,92,246,0.15)' : 'rgba(99,102,241,0.15)',
          color: task.source === 'ai' ? '#c4b5fd' : '#a5b4fc',
        }}>
          {task.source === 'ai' ? '🤖' : '⚡'}
        </span>
      )}
      <span style={{
        fontSize: '10px', padding: '2px 6px', borderRadius: '4px',
        background: pc.bg, color: pc.color, flexShrink: 0,
      }}>
        {pc.label}
      </span>
      <button
        onClick={() => onDelete(task.id)}
        style={{
          background: 'none', border: 'none', color: 'var(--text-muted)',
          cursor: 'pointer', fontSize: '16px', padding: '0 2px', flexShrink: 0,
          opacity: 0.5, transition: 'opacity 0.15s',
        }}
        onMouseEnter={e => e.target.style.opacity = '1'}
        onMouseLeave={e => e.target.style.opacity = '0.5'}
      >×</button>
    </div>
  );
}

// ── History row ───────────────────────────────────────────────────────────────
function HistoryRow({ task, onDelete }) {
  const pc = PRIORITY_CONFIG[task.priority] || PRIORITY_CONFIG.medium;
  const completedAt = task.completedAt
    ? new Date(task.completedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;
  const completedDate = task.completedAt
    ? new Date(task.completedAt).toLocaleDateString([], { month: 'short', day: 'numeric' })
    : null;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '9px 10px', borderRadius: '10px',
      background: 'rgba(34,197,94,0.04)',
      border: '1px solid rgba(34,197,94,0.12)',
    }}>
      {/* Done checkmark */}
      <div style={{
        width: '18px', height: '18px', borderRadius: '5px', flexShrink: 0,
        background: 'rgba(34,197,94,0.2)', border: '2px solid #22c55e',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#22c55e', fontSize: '10px', fontWeight: 700,
      }}>✓</div>

      <span style={{
        flex: 1, color: 'var(--text-muted)', fontSize: '13px',
        textDecoration: 'line-through',
        overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
      }}>
        {task.text}
      </span>

      {/* Timestamp */}
      {completedAt && (
        <span style={{ fontSize: '10px', color: 'var(--text-muted)', flexShrink: 0 }}>
          {completedDate} {completedAt}
        </span>
      )}

      <span style={{
        fontSize: '10px', padding: '2px 6px', borderRadius: '4px',
        background: pc.bg, color: pc.color, flexShrink: 0,
      }}>
        {pc.label}
      </span>

      <button
        onClick={() => onDelete(task.id)}
        style={{
          background: 'none', border: 'none', color: 'var(--text-muted)',
          cursor: 'pointer', fontSize: '16px', padding: '0 2px', flexShrink: 0,
          opacity: 0.4, transition: 'opacity 0.15s',
        }}
        onMouseEnter={e => e.target.style.opacity = '1'}
        onMouseLeave={e => e.target.style.opacity = '0.4'}
      >×</button>
    </div>
  );
}

function EmptyState({ icon, text }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', padding: '24px', gap: '8px', color: 'var(--text-muted)',
    }}>
      <span style={{ fontSize: '28px' }}>{icon}</span>
      <p style={{ margin: 0, fontSize: '13px' }}>{text}</p>
    </div>
  );
}