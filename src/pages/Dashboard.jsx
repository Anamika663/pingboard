import { useState, useRef, useCallback, useEffect } from 'react';
import GitHubCard      from '../components/GitHubCard';
import WeatherCard     from '../components/WeatherCard';
import PomodoroCard    from '../components/PomodoroCard';
import AIAssistantCard from '../components/AIAssistantCard';
import AnalyticsCard   from '../components/AnalyticsCard';
import BadgeSystem     from '../components/BadgeSystem';
import FocusMusicCard  from '../components/FocusMusicCard';
import TodaysFocus     from '../components/TodaysFocus';
import FocusScore      from '../components/FocusScore';
import { useApp }      from '../context/AppContext';

const WIDGET_META = {
  github:    { icon: '👾', title: 'GitHub',       key: 'G' },
  weather:   { icon: '🌤', title: 'Weather',       key: 'W' },
  pomodoro:  { icon: '🍅', title: 'Pomodoro',      key: 'Space' },
  ai:        { icon: '🤖', title: 'AI Assistant',  key: 'A' },
  analytics: { icon: '📊', title: 'Analytics',     key: 'S' },
  badges:    { icon: '🏆', title: 'Achievements',   key: 'B' },
  music:     { icon: '🎵', title: 'Focus Music',     key: 'M' },
};

const STORAGE_KEY = 'pingboard-widget-order-v2';

const defaultOrder = () => {
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(s) && s.length === 7) return s;
  } catch {}
  return ['github', 'weather', 'pomodoro', 'ai', 'analytics', 'badges', 'music'];
};

export default function Dashboard() {
  const [order, setOrder]       = useState(defaultOrder);
  const [dragging, setDragging] = useState(null);
  const [dragOver, setDragOver] = useState(null);
  const [showHelp, setShowHelp] = useState(false);
  const focusRefs               = useRef({});
  const { toggleTask }          = useApp();

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(order)); }, [order]);

  // Keyboard shortcuts
  useEffect(() => {
    const fn = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      const k = e.key.toUpperCase();
      if (k === 'G')     focusRefs.current['github']?.scrollIntoView({ behavior:'smooth', block:'center' });
      if (k === 'W')     focusRefs.current['weather']?.scrollIntoView({ behavior:'smooth', block:'center' });
      if (k === ' ')   { e.preventDefault(); focusRefs.current['pomodoro']?.scrollIntoView({ behavior:'smooth', block:'center' }); }
      if (k === 'A')     focusRefs.current['ai']?.scrollIntoView({ behavior:'smooth', block:'center' });
      if (k === 'S')     focusRefs.current['analytics']?.scrollIntoView({ behavior:'smooth', block:'center' });
      if (k === 'B')     focusRefs.current['badges']?.scrollIntoView({ behavior:'smooth', block:'center' });
      if (k === 'M')     focusRefs.current['music']?.scrollIntoView({ behavior:'smooth', block:'center' });
      if (k === '?')     setShowHelp(v => !v);
    };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, []);

  // Command palette handler
  const handleCommand = useCallback((cmdId, payload) => {
    if (cmdId === 'complete-task' && payload) toggleTask(payload);
    if (cmdId === 'add-task')     focusRefs.current['pomodoro']?.scrollIntoView({ behavior:'smooth', block:'center' });
    if (cmdId === 'plan-day')     focusRefs.current['ai']?.scrollIntoView({ behavior:'smooth', block:'center' });
    if (cmdId === 'suggest-repos')focusRefs.current['ai']?.scrollIntoView({ behavior:'smooth', block:'center' });
  }, [toggleTask]);

  // Drag & drop
  const onDragStart = useCallback((e, id) => { setDragging(id); e.dataTransfer.effectAllowed = 'move'; }, []);
  const onDragOver  = useCallback((e, id) => { e.preventDefault(); if (id !== dragging) setDragOver(id); }, [dragging]);
  const onDrop      = useCallback((e, targetId) => {
    e.preventDefault();
    if (!dragging || dragging === targetId) return;
    setOrder(prev => {
      const next = [...prev];
      const fi = next.indexOf(dragging);
      const ti = next.indexOf(targetId);
      [next[fi], next[ti]] = [next[ti], next[fi]];
      return next;
    });
    setDragging(null); setDragOver(null);
  }, [dragging]);
  const onDragEnd = useCallback(() => { setDragging(null); setDragOver(null); }, []);

  // Build component map here (inside render so focusRefs is available)
  const COMPONENTS = {
    github:    <GitHubCard />,
    weather:   <WeatherCard />,
    pomodoro:  <PomodoroCard />,
    ai:        <AIAssistantCard />,
    analytics: <AnalyticsCard />,
    badges:    <BadgeSystem />,
    music:     <FocusMusicCard />,
  };

  return (
    <>
      {/* Navbar lives in App.jsx but we pass refs up via prop — handled via context instead */}
      <div style={{ maxWidth: '1400px', margin: '0 auto', padding: '24px 20px 48px' }}>

        {/* Focus Score */}
        <FocusScore />

        {/* Today's Focus banner */}
        <TodaysFocus />

        {/* Widget grid */}
        <div
          className="widget-grid"
          style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '20px' }}
        >
          {order.map((id, idx) => {
            const meta   = WIDGET_META[id];
            const isThis = dragging === id;
            const isOver = dragOver === id;
            return (
              <div
                key={id}
                ref={el => focusRefs.current[id] = el}
                draggable
                onDragStart={e => onDragStart(e, id)}
                onDragOver={e => onDragOver(e, id)}
                onDrop={e => onDrop(e, id)}
                onDragEnd={onDragEnd}
                className={`widget-card ${isThis ? 'dragging' : ''} ${isOver ? 'drag-over' : ''}`}
                style={{
                  minHeight: id === 'analytics' ? '300px' : '440px',
                  cursor: 'grab',
                  gridColumn: (id === 'analytics') ? '1 / -1' : 'auto',
                  animationDelay: `${idx * 0.07}s`,
                }}
              >
                {/* Card header */}
                <div style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  marginBottom: '16px', flexShrink: 0,
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '18px' }}>{meta.icon}</span>
                    <span style={{ color: 'var(--text-primary)', fontWeight: 'var(--fw-bold)', fontSize: 'var(--text-md)' }}>
                      {meta.title}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <kbd style={{
                      padding: '2px 7px', borderRadius: '5px',
                      border: '1px solid var(--card-border)', background: 'var(--stat-bg)',
                      color: 'var(--text-muted)', fontSize: 'var(--text-xs)', fontFamily: 'monospace',
                    }}>{meta.key}</kbd>
                    <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>⠿</span>
                  </div>
                </div>

                {/* Card body */}
                <div style={{ flex: 1, overflow: 'hidden' }}>
                  {COMPONENTS[id]}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer hint */}
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: 'var(--text-sm)', marginTop: '24px' }}>
          Press{' '}
          <kbd style={{ padding: '1px 5px', borderRadius: '4px', border: '1px solid var(--card-border)', fontFamily: 'monospace', fontSize: '11px' }}>?</kbd>
          {' '}for shortcuts · Drag cards to reorder ·{' '}
          <kbd style={{ padding: '1px 5px', borderRadius: '4px', border: '1px solid var(--card-border)', fontFamily: 'monospace', fontSize: '11px' }}>Ctrl+K</kbd>
          {' '}for command palette
        </p>
      </div>

      {/* Help modal */}
      {showHelp && (
        <div className="help-modal-backdrop" onClick={() => setShowHelp(false)} style={{
          position: 'fixed', inset: 0, zIndex: 100,
          background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(6px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <div className="help-modal-content" onClick={e => e.stopPropagation()} style={{
            background: 'var(--card-bg)', backdropFilter: 'blur(24px)',
            border: '1px solid var(--card-border)', borderRadius: '20px',
            padding: '28px 32px', minWidth: '320px',
            boxShadow: '0 24px 80px rgba(0,0,0,0.3)',
          }}>
            <h3 style={{ margin: '0 0 18px', color: 'var(--text-primary)', fontSize: 'var(--text-lg)', fontWeight: 'var(--fw-black)' }}>
              ⌨️ Keyboard Shortcuts
            </h3>
            {[
              { key: 'Ctrl+K', desc: 'Open command palette' },
              { key: 'G',      desc: 'Scroll to GitHub' },
              { key: 'W',      desc: 'Scroll to Weather' },
              { key: 'Space',  desc: 'Scroll to Pomodoro' },
              { key: 'A',      desc: 'Scroll to AI Assistant' },
              { key: 'S',      desc: 'Scroll to Analytics' },
              { key: '?',      desc: 'Toggle this help' },
            ].map(({ key, desc }) => (
              <div key={key} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '9px 0', borderBottom: '1px solid var(--card-border)',
              }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 'var(--text-base)' }}>{desc}</span>
                <kbd style={{
                  padding: '3px 10px', borderRadius: '6px',
                  border: '1px solid var(--card-border)', background: 'var(--stat-bg)',
                  color: 'var(--text-primary)', fontSize: '12px', fontFamily: 'monospace',
                }}>{key}</kbd>
              </div>
            ))}
            <button onClick={() => setShowHelp(false)} style={{
              marginTop: '18px', width: '100%', padding: '11px', borderRadius: '11px',
              border: 'none', background: 'var(--stat-bg)', color: 'var(--text-muted)',
              cursor: 'pointer', fontFamily: 'Outfit, sans-serif', fontSize: '13px', fontWeight: 600,
            }}>
              Close
            </button>
          </div>
        </div>
      )}
    </>
  );
}