import { Routes, Route } from 'react-router-dom';
import { useTheme } from './context/ThemeContext';
import Navbar    from './components/Navbar';
import Dashboard from './pages/Dashboard';

const BLOBS = [
  { cls:'blob-1', color:'rgba(99,102,241,0.16)',  top:'-10%',  left:'-5%',   size:'55vw' },
  { cls:'blob-2', color:'rgba(59,130,246,0.12)',  top:'30%',   right:'-8%',  size:'45vw' },
  { cls:'blob-3', color:'rgba(139,92,246,0.11)',  bottom:'5%', left:'15%',   size:'40vw' },
  { cls:'blob-4', color:'rgba(6,182,212,0.09)',   top:'55%',   left:'-10%',  size:'38vw' },
];

export default function App() {
  return (
    <div style={{ minHeight: '100vh', position: 'relative', overflow: 'hidden' }}>
      {BLOBS.map((b, i) => (
        <div key={i} className={b.cls} style={{
          position: 'fixed',
          top: b.top, left: b.left, right: b.right, bottom: b.bottom,
          width: b.size, height: b.size,
          borderRadius: '50%', background: b.color,
          filter: 'blur(80px)', pointerEvents: 'none', zIndex: 0,
          willChange: 'transform',
        }} />
      ))}
      <div style={{ position: 'relative', zIndex: 1 }}>
        <Navbar />
        <Routes>
          <Route path="/" element={<Dashboard />} />
        </Routes>
      </div>
    </div>
  );
}