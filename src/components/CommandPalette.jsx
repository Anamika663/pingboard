import { useState, useEffect, useRef, useCallback } from 'react';
import { useApp } from '../context/AppContext';

const STATIC_COMMANDS = [
  { id: 'start-timer',   icon: '▶',  label: 'Start Pomodoro Timer',     category: 'Timer',    key: 'Space' },
  { id: 'reset-timer',   icon: '↺',  label: 'Reset Timer',              category: 'Timer'  },
  { id: 'work-mode',     icon: '🎯', label: 'Switch to Work Mode',       category: 'Timer'  },
  { id: 'break-mode',    icon: '☕', label: 'Switch to Short Break',     category: 'Timer'  },
  { id: 'toggle-theme',  icon: '🌙', label: 'Toggle Dark / Light Mode',  category: 'App',   key: '' },
  { id: 'focus-github',  icon: '👾', label: 'Go to GitHub Widget',       category: 'Nav',   key: 'G' },
  { id: 'focus-weather', icon: '🌤', label: 'Go to Weather Widget',      category: 'Nav',   key: 'W' },
  { id: 'focus-ai',      icon: '🤖', label: 'Go to AI Assistant',        category: 'Nav',   key: 'A' },
  { id: 'focus-analytics',icon:'📊', label: 'Go to Analytics',           category: 'Nav',   key: 'S' },
  { id: 'plan-day',      icon: '🗓', label: 'Ask AI: Plan my day',       category: 'AI'  },
  { id: 'suggest-repos', icon: '🔀', label: 'Ask AI: Suggest from repos',category: 'AI'  },
  { id: 'add-task',      icon: '➕', label: 'Add new task…',             category: 'Tasks'  },
  { id: 'clear-done',    icon: '🗑', label: 'Clear completed tasks',     category: 'Tasks'  },
];

export default function CommandPalette({ onCommand, focusRefs, toggleTheme }) {
  const [open, setOpen]       = useState(false);
  const [query, setQuery]     = useState('');
  const [active, setActive]   = useState(0);
  const inputRef              = useRef(null);
  const { tasks, deleteTask } = useApp();

  // Build dynamic commands from tasks
  const taskCommands = tasks
    .filter(t => !t.completed)
    .slice(0, 5)
    .map(t => ({
      id:       `complete-${t.id}`,
      icon:     '✅',
      label:    `Complete: ${t.text}`,
      category: 'Tasks',
      taskId:   t.id,
    }));

  const allCommands = [...STATIC_COMMANDS, ...taskCommands];

  const filtered = query.trim()
    ? allCommands.filter(c =>
        c.label.toLowerCase().includes(query.toLowerCase()) ||
        c.category.toLowerCase().includes(query.toLowerCase())
      )
    : allCommands;

  // Group by category
  const grouped = filtered.reduce((acc, cmd) => {
    if (!acc[cmd.category]) acc[cmd.category] = [];
    acc[cmd.category].push(cmd);
    return acc;
  }, {});

  const flat = Object.values(grouped).flat();

  // Open/close
  useEffect(() => {
    const handler = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setOpen(v => !v);
        setQuery('');
        setActive(0);
      }
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  // Keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive(v => Math.min(v + 1, flat.length - 1)); }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setActive(v => Math.max(v - 1, 0)); }
    if (e.key === 'Enter')     { e.preventDefault(); executeCommand(flat[active]); }
  };

  const executeCommand = useCallback((cmd) => {
    if (!cmd) return;
    setOpen(false);
    setQuery('');

    switch (cmd.id) {
      case 'toggle-theme':    toggleTheme?.(); break;
      case 'focus-github':    focusRefs?.current?.['github']?.scrollIntoView({ behavior: 'smooth', block: 'center' }); break;
      case 'focus-weather':   focusRefs?.current?.['weather']?.scrollIntoView({ behavior: 'smooth', block: 'center' }); break;
      case 'focus-ai':        focusRefs?.current?.['ai']?.scrollIntoView({ behavior: 'smooth', block: 'center' }); break;
      case 'focus-analytics': focusRefs?.current?.['analytics']?.scrollIntoView({ behavior: 'smooth', block: 'center' }); break;
      case 'clear-done':      tasks.filter(t => t.completed).forEach(t => deleteTask(t.id)); break;
      default:
        if (cmd.taskId) { onCommand?.('complete-task', cmd.taskId); break; }
        onCommand?.(cmd.id, cmd);
    }
  }, [focusRefs, toggleTheme, tasks, deleteTask, onCommand]);

  if (!open) return (
    <button
      onClick={() => setOpen(true)}
      style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '6px 12px', borderRadius: '9px',
        border: '1.5px solid rgba(255,255,255,0.15)',
        background: 'rgba(255,255,255,0.08)',
        color: 'rgba(255,255,255,0.55)', fontSize: '12px',
        cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
        transition: 'all 0.2s',
      }}
      onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.14)'}
      onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
    >
      <span>⌘</span>
      <span>Search commands…</span>
      <kbd style={{
        padding: '1px 6px', borderRadius: '4px',
        background: 'rgba(255,255,255,0.10)',
        border: '1px solid rgba(255,255,255,0.15)',
        color: 'rgba(255,255,255,0.5)', fontSize: '10px', fontFamily: 'monospace',
      }}>K</kbd>
    </button>
  );

  return (
    <div
      className="cmd-backdrop"
      onClick={() => setOpen(false)}
      style={{
        position: 'fixed', inset: 0, zIndex: 200,
        background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(8px)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        paddingTop: '14vh',
      }}
    >
      <div
        className="cmd-modal"
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: '560px',
          background: 'var(--card-bg)', backdropFilter: 'blur(28px)',
          border: '1.5px solid var(--card-border)',
          borderRadius: '18px',
          boxShadow: '0 24px 80px rgba(0,0,0,0.35)',
          overflow: 'hidden',
          maxHeight: '70vh',
          display: 'flex', flexDirection: 'column',
        }}
      >
        {/* Search input */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: '12px',
          padding: '16px 20px',
          borderBottom: '1px solid var(--card-border)',
        }}>
          <span style={{ fontSize: '18px', flexShrink: 0 }}>⌘</span>
          <input
            ref={inputRef}
            value={query}
            onChange={e => { setQuery(e.target.value); setActive(0); }}
            onKeyDown={handleKeyDown}
            placeholder="Search commands, tasks, navigation…"
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              color: 'var(--text-primary)', fontSize: '15px',
              fontFamily: 'Outfit, sans-serif', fontWeight: 500,
            }}
          />
          <kbd style={{
            padding: '3px 8px', borderRadius: '6px',
            background: 'var(--stat-bg)', border: '1px solid var(--card-border)',
            color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'monospace',
            flexShrink: 0,
          }}>ESC</kbd>
        </div>

        {/* Results */}
        <div style={{ overflowY: 'auto', padding: '8px' }}>
          {Object.entries(grouped).map(([category, cmds]) => (
            <div key={category} style={{ marginBottom: '4px' }}>
              <p style={{
                padding: '6px 12px 4px', fontSize: '10px', fontWeight: 700,
                color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.1em',
              }}>
                {category}
              </p>
              {cmds.map(cmd => {
                const idx = flat.indexOf(cmd);
                const isActive = idx === active;
                return (
                  <div
                    key={cmd.id}
                    className={`cmd-item ${isActive ? 'active' : ''}`}
                    onClick={() => executeCommand(cmd)}
                    onMouseEnter={() => setActive(idx)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '12px',
                      padding: '10px 12px', cursor: 'pointer',
                      background: isActive ? 'var(--accent-light)' : 'transparent',
                    }}
                  >
                    <span style={{
                      width: '32px', height: '32px', borderRadius: '8px',
                      background: isActive ? 'rgba(99,102,241,0.18)' : 'var(--stat-bg)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '15px', flexShrink: 0,
                      border: '1px solid var(--card-border)',
                      transition: 'background 0.15s',
                    }}>
                      {cmd.icon}
                    </span>
                    <span style={{
                      flex: 1, color: 'var(--text-primary)', fontSize: '13px', fontWeight: 500,
                    }}>
                      {cmd.label}
                    </span>
                    {cmd.key && (
                      <kbd style={{
                        padding: '2px 7px', borderRadius: '5px',
                        background: 'var(--stat-bg)', border: '1px solid var(--card-border)',
                        color: 'var(--text-muted)', fontSize: '11px', fontFamily: 'monospace',
                      }}>
                        {cmd.key}
                      </kbd>
                    )}
                  </div>
                );
              })}
            </div>
          ))}

          {filtered.length === 0 && (
            <div style={{ padding: '32px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <span style={{ fontSize: '32px', display: 'block', marginBottom: '8px' }}>🔍</span>
              No commands found for "{query}"
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '10px 20px', borderTop: '1px solid var(--card-border)',
          display: 'flex', gap: '16px', alignItems: 'center',
        }}>
          {[
            { key: '↑↓', label: 'navigate' },
            { key: '↵',  label: 'run'  },
            { key: 'Esc',label: 'close' },
          ].map(({ key, label }) => (
            <span key={key} style={{ display: 'flex', gap: '5px', alignItems: 'center' }}>
              <kbd style={{
                padding: '2px 7px', borderRadius: '5px',
                background: 'var(--stat-bg)', border: '1px solid var(--card-border)',
                color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'monospace',
              }}>{key}</kbd>
              <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>{label}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}