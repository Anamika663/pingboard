import { useEffect, useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import CommandPalette from './CommandPalette';

export default function Navbar({ focusRefs, onCommand }) {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <nav className={`navbar ${scrolled ? 'scrolled' : ''}`} style={{
      position: 'sticky', top: 0, zIndex: 50,
      background: 'var(--nav-bg)',
      padding: '0 24px', height: '58px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <span style={{ fontSize: '22px', display: 'inline-block', animation: 'blobFloat1 6s ease-in-out infinite' }}>📡</span>
        <span style={{ color: '#fff', fontWeight: 900, fontSize: '18px', letterSpacing: '-0.02em' }}>
          PingBoard
        </span>
        <span style={{
          fontSize: '9px', padding: '2px 7px', borderRadius: '20px',
          background: 'rgba(99,102,241,0.4)', color: '#c7d2fe', fontWeight: 700, letterSpacing: '0.06em',
        }}>BETA</span>
      </div>

      {/* Center — command palette */}
      <CommandPalette
        onCommand={onCommand}
        focusRefs={focusRefs}
        toggleTheme={toggleTheme}
      />

      {/* Theme toggle */}
      <button
        onClick={toggleTheme}
        className="theme-toggle"
        style={{
          padding: '7px 14px', borderRadius: '20px',
          border: '1px solid rgba(255,255,255,0.18)',
          background: 'rgba(255,255,255,0.10)', color: '#fff',
          fontSize: '13px', fontWeight: 600, cursor: 'pointer',
          fontFamily: 'Outfit, sans-serif',
          display: 'flex', alignItems: 'center', gap: '6px',
        }}
      >
        <span style={{
          display: 'inline-block',
          transition: 'transform 0.4s cubic-bezier(.34,1.56,.64,1)',
          transform: theme === 'dark' ? 'rotate(0deg)' : 'rotate(180deg)',
        }}>
          {theme === 'dark' ? '🌙' : '☀️'}
        </span>
        {theme === 'dark' ? 'Dark' : 'Light'}
      </button>
    </nav>
  );
}