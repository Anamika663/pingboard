import { useState, useRef, useEffect, useCallback } from 'react';

// ── Pure Web Audio ambient sound engine ──────────────────────────────────────
// No files, no copyright, works offline, instant play

const SOUNDS = [
  {
    id: 'lofi',
    icon: '🎵',
    name: 'Lo-Fi Beats',
    desc: 'Chill hip-hop vibes',
    color: '#6366f1',
    bg: 'rgba(99,102,241,0.12)',
    border: 'rgba(99,102,241,0.25)',
  },
  {
    id: 'rain',
    icon: '🌧',
    name: 'Rain',
    desc: 'Gentle rainfall',
    color: '#06b6d4',
    bg: 'rgba(6,182,212,0.12)',
    border: 'rgba(6,182,212,0.25)',
  },
  {
    id: 'forest',
    icon: '🌲',
    name: 'Forest',
    desc: 'Birds & wind',
    color: '#22c55e',
    bg: 'rgba(34,197,94,0.12)',
    border: 'rgba(34,197,94,0.25)',
  },
  {
    id: 'cafe',
    icon: '☕',
    name: 'Coffee Shop',
    desc: 'Ambient café chatter',
    color: '#f59e0b',
    bg: 'rgba(245,158,11,0.12)',
    border: 'rgba(245,158,11,0.25)',
  },
  {
    id: 'waves',
    icon: '🌊',
    name: 'Ocean Waves',
    desc: 'Coastal ambience',
    color: '#3b82f6',
    bg: 'rgba(59,130,246,0.12)',
    border: 'rgba(59,130,246,0.25)',
  },
  {
    id: 'white',
    icon: '🌫',
    name: 'White Noise',
    desc: 'Pure focus blocker',
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.12)',
    border: 'rgba(139,92,246,0.25)',
  },
];

// ── Audio generators ─────────────────────────────────────────────────────────

function createRainAudio(ctx, gain) {
  const bufferSize = 4096;
  const node = ctx.createScriptProcessor(bufferSize, 1, 1);
  node.onaudioprocess = (e) => {
    const out = e.outputBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      out[i] = (Math.random() * 2 - 1) * 0.35;
    }
  };
  // Low-pass filter for softer rain
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1800;
  filter.Q.value = 0.5;
  node.connect(filter);
  filter.connect(gain);
  return node;
}

function createWhiteNoise(ctx, gain) {
  const bufferSize = 4096;
  const node = ctx.createScriptProcessor(bufferSize, 1, 1);
  node.onaudioprocess = (e) => {
    const out = e.outputBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      out[i] = (Math.random() * 2 - 1) * 0.5;
    }
  };
  node.connect(gain);
  return node;
}

function createForestAudio(ctx, gain) {
  // Layered: wind (filtered noise) + occasional bird chirps
  const bufferSize = 4096;
  const windNode = ctx.createScriptProcessor(bufferSize, 1, 1);
  windNode.onaudioprocess = (e) => {
    const out = e.outputBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      out[i] = (Math.random() * 2 - 1) * 0.2;
    }
  };
  const windFilter = ctx.createBiquadFilter();
  windFilter.type = 'bandpass';
  windFilter.frequency.value = 400;
  windFilter.Q.value = 0.3;
  windNode.connect(windFilter);
  windFilter.connect(gain);

  // Bird chirps via oscillators at random intervals
  let birdTimer;
  function chirp() {
    const osc = ctx.createOscillator();
    const bGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(2000 + Math.random() * 1500, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(2500 + Math.random() * 1000, ctx.currentTime + 0.12);
    bGain.gain.setValueAtTime(0, ctx.currentTime);
    bGain.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 0.04);
    bGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.25);
    osc.connect(bGain);
    bGain.connect(gain);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.3);
    birdTimer = setTimeout(chirp, 1500 + Math.random() * 4000);
  }
  chirp();

  return { windNode, stopBirds: () => clearTimeout(birdTimer) };
}

function createWavesAudio(ctx, gain) {
  // Oscillating low-freq noise simulating waves
  const bufferSize = 8192;
  let phase = 0;
  const node = ctx.createScriptProcessor(bufferSize, 1, 1);
  node.onaudioprocess = (e) => {
    const out = e.outputBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      phase += 0.00008;
      const wave = Math.sin(phase) * 0.5 + 0.5;
      out[i] = (Math.random() * 2 - 1) * 0.4 * wave;
    }
  };
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 600;
  node.connect(filter);
  filter.connect(gain);
  return node;
}

function createCafeAudio(ctx, gain) {
  // Multiple random-frequency bursts simulating chatter + low background hum
  const bufferSize = 4096;
  const noiseNode = ctx.createScriptProcessor(bufferSize, 1, 1);
  noiseNode.onaudioprocess = (e) => {
    const out = e.outputBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      out[i] = (Math.random() * 2 - 1) * 0.15;
    }
  };
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 800;
  filter.Q.value = 1.5;
  noiseNode.connect(filter);
  filter.connect(gain);
  return noiseNode;
}

function createLoFiAudio(ctx, gain) {
  // Lo-fi: soft melody over filtered noise
  const notes = [261, 294, 329, 349, 392, 440, 493]; // C major scale
  const chords = [
    [261, 329, 392], // Cmaj
    [294, 370, 440], // Dm
    [349, 440, 523], // Fmaj
    [392, 493, 587], // Gmaj
  ];

  let stopped = false;
  let timeoutId;

  // Background filtered noise
  const bufferSize = 4096;
  const noiseNode = ctx.createScriptProcessor(bufferSize, 1, 1);
  noiseNode.onaudioprocess = (e) => {
    const out = e.outputBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      out[i] = (Math.random() * 2 - 1) * 0.04;
    }
  };
  noiseNode.connect(gain);

  // Melody notes
  function playNote() {
    if (stopped) return;
    const note = notes[Math.floor(Math.random() * notes.length)] * 2; // upper octave
    const osc = ctx.createOscillator();
    const nGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 2000;

    osc.type = 'triangle';
    osc.frequency.value = note;
    nGain.gain.setValueAtTime(0, ctx.currentTime);
    nGain.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 0.08);
    nGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.6);
    osc.connect(filter);
    filter.connect(nGain);
    nGain.connect(gain);
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.7);
    timeoutId = setTimeout(playNote, 400 + Math.random() * 600);
  }

  // Bass chord pads
  function playChord() {
    if (stopped) return;
    const chord = chords[Math.floor(Math.random() * chords.length)];
    chord.forEach(freq => {
      const osc = ctx.createOscillator();
      const cGain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq / 2; // lower octave
      cGain.gain.setValueAtTime(0, ctx.currentTime);
      cGain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.2);
      cGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);
      osc.connect(cGain);
      cGain.connect(gain);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 2);
    });
    setTimeout(playChord, 2000 + Math.random() * 1000);
  }

  playNote();
  playChord();

  return { noiseNode, stop: () => { stopped = true; clearTimeout(timeoutId); } };
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function FocusMusicCard() {
  const [active, setActive]     = useState(null); // sound id playing
  const [volume, setVolume]     = useState(0.6);
  const [timer, setTimer]       = useState(null); // 'off' | '15' | '30' | '60'
  const [timeLeft, setTimeLeft] = useState(null);
  const [visualizer, setViz]    = useState([4,6,8,5,7,3,9,6,4,7,8,5]); // bar heights

  const ctxRef    = useRef(null);
  const gainRef   = useRef(null);
  const nodesRef  = useRef([]);
  const timerRef  = useRef(null);
  const vizRef    = useRef(null);

  // Animate visualizer bars
  useEffect(() => {
    if (!active) { clearInterval(vizRef.current); return; }
    vizRef.current = setInterval(() => {
      setViz(prev => prev.map(v => {
        const delta = (Math.random() - 0.5) * 3;
        return Math.max(2, Math.min(16, v + delta));
      }));
    }, 120);
    return () => clearInterval(vizRef.current);
  }, [active]);

  // Volume change
  useEffect(() => {
    if (gainRef.current) gainRef.current.gain.setTargetAtTime(volume * 0.8, ctxRef.current.currentTime, 0.1);
  }, [volume]);

  // Timer countdown
  useEffect(() => {
    if (!timeLeft) return;
    if (timeLeft <= 0) { stop(); setTimeLeft(null); return; }
    const id = setTimeout(() => setTimeLeft(v => v - 1), 1000);
    return () => clearTimeout(id);
  }, [timeLeft]);

  const stop = useCallback(() => {
    nodesRef.current.forEach(n => {
      try { if (n.stop) n.stop(); if (n.disconnect) n.disconnect(); if (n.stopBirds) n.stopBirds(); if (n.stop_fn) n.stop_fn(); } catch {}
    });
    nodesRef.current = [];
    try { ctxRef.current?.close(); } catch {}
    ctxRef.current = null;
    gainRef.current = null;
    setActive(null);
    clearTimeout(timerRef.current);
  }, []);

  const play = useCallback((soundId) => {
    if (active === soundId) { stop(); return; }
    stop();

    const ctx  = new (window.AudioContext || window.webkitAudioContext)();
    const gain = ctx.createGain();
    gain.gain.value = volume * 0.8;
    gain.connect(ctx.destination);
    ctxRef.current  = ctx;
    gainRef.current = gain;

    const nodes = [];
    switch (soundId) {
      case 'rain':   nodes.push(createRainAudio(ctx, gain)); break;
      case 'white':  nodes.push(createWhiteNoise(ctx, gain)); break;
      case 'forest': { const f = createForestAudio(ctx, gain); nodes.push(f.windNode); nodes.push({ stopBirds: f.stopBirds, disconnect: () => {} }); break; }
      case 'waves':  nodes.push(createWavesAudio(ctx, gain)); break;
      case 'cafe':   nodes.push(createCafeAudio(ctx, gain)); break;
      case 'lofi':   { const l = createLoFiAudio(ctx, gain); nodes.push(l.noiseNode); nodes.push({ stop_fn: l.stop, disconnect: () => {} }); break; }
    }
    nodesRef.current = nodes;
    setActive(soundId);
  }, [active, volume, stop]);

  const setAutoTimer = (mins) => {
    clearTimeout(timerRef.current);
    if (!mins) { setTimeLeft(null); setTimer(null); return; }
    setTimer(mins);
    setTimeLeft(mins * 60);
  };

  const formatTime = (s) => {
    if (!s) return null;
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${String(sec).padStart(2, '0')}`;
  };

  const activeMeta = SOUNDS.find(s => s.id === active);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>

      {/* Now playing banner */}
      {active ? (
        <div style={{
          padding: '12px 16px', borderRadius: '14px',
          background: `linear-gradient(135deg, ${activeMeta.bg}, rgba(0,0,0,0))`,
          border: `1px solid ${activeMeta.border}`,
          display: 'flex', alignItems: 'center', gap: '12px',
        }}>
          {/* Visualizer */}
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '2px', height: '20px' }}>
            {visualizer.map((h, i) => (
              <div key={i} style={{
                width: '3px', height: `${h}px`, borderRadius: '2px',
                background: activeMeta.color,
                transition: 'height 0.12s ease',
                boxShadow: `0 0 4px ${activeMeta.color}88`,
              }} />
            ))}
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: 'var(--text-base)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
              Now Playing: {activeMeta.name}
            </p>
            {timeLeft && (
              <p className="caption" style={{ marginTop: '2px', color: activeMeta.color }}>
                ⏱ Stops in {formatTime(timeLeft)}
              </p>
            )}
          </div>
          <button
            onClick={stop}
            style={{
              padding: '6px 14px', borderRadius: '8px', border: 'none',
              background: 'rgba(239,68,68,0.15)', color: '#fca5a5',
              fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-bold)',
              cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
            }}
          >
            ■ Stop
          </button>
        </div>
      ) : (
        <div style={{
          padding: '12px 16px', borderRadius: '14px',
          background: 'var(--stat-bg)', border: '1px solid var(--card-border)',
          display: 'flex', alignItems: 'center', gap: '10px',
        }}>
          <span style={{ fontSize: '24px' }}>🎧</span>
          <div>
            <p style={{ margin: 0, fontSize: 'var(--text-base)', fontWeight: 'var(--fw-semi)', color: 'var(--text-primary)' }}>
              No sound playing
            </p>
            <p className="caption">Pick a sound below to start focusing</p>
          </div>
        </div>
      )}

      {/* Sound grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
        {SOUNDS.map(sound => {
          const isPlaying = active === sound.id;
          return (
            <button
              key={sound.id}
              onClick={() => play(sound.id)}
              style={{
                padding: '12px 8px', borderRadius: '14px',
                border: `1.5px solid ${isPlaying ? sound.border : 'var(--card-border)'}`,
                background: isPlaying ? sound.bg : 'var(--stat-bg)',
                cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '5px',
                transition: 'all 0.2s ease',
                transform: isPlaying ? 'scale(1.03)' : 'scale(1)',
                boxShadow: isPlaying ? `0 4px 16px ${sound.color}33` : 'none',
              }}
              onMouseEnter={e => !isPlaying && (e.currentTarget.style.background = 'var(--card-hover-bg)')}
              onMouseLeave={e => !isPlaying && (e.currentTarget.style.background = 'var(--stat-bg)')}
            >
              <span style={{
                fontSize: '24px',
                filter: isPlaying ? 'none' : 'grayscale(0.3)',
                animation: isPlaying ? 'blobFloat1 2s ease-in-out infinite' : 'none',
              }}>
                {sound.icon}
              </span>
              <span style={{
                fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-bold)',
                color: isPlaying ? sound.color : 'var(--text-primary)',
              }}>
                {sound.name}
              </span>
              <span className="caption" style={{ textAlign: 'center', lineHeight: 1.3 }}>
                {sound.desc}
              </span>
              {isPlaying && (
                <span style={{
                  fontSize: '8px', fontWeight: 'var(--fw-bold)',
                  color: sound.color, letterSpacing: '0.1em',
                  textTransform: 'uppercase',
                }}>
                  ● LIVE
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Volume slider */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <span style={{ fontSize: '16px', flexShrink: 0 }}>
          {volume < 0.1 ? '🔇' : volume < 0.5 ? '🔉' : '🔊'}
        </span>
        <input
          type="range"
          min="0" max="1" step="0.02"
          value={volume}
          onChange={e => setVolume(parseFloat(e.target.value))}
          style={{
            flex: 1, height: '4px', borderRadius: '2px',
            accentColor: activeMeta?.color || '#6366f1',
            cursor: 'pointer',
          }}
        />
        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-bold)', color: 'var(--text-muted)', width: '30px', textAlign: 'right' }}>
          {Math.round(volume * 100)}%
        </span>
      </div>

      {/* Sleep timer */}
      <div>
        <p className="label-upper" style={{ marginBottom: '8px' }}>Sleep Timer</p>
        <div style={{ display: 'flex', gap: '6px' }}>
          {[
            { label: 'Off',   val: null },
            { label: '15m',   val: 15   },
            { label: '30m',   val: 30   },
            { label: '60m',   val: 60   },
          ].map(({ label, val }) => (
            <button
              key={label}
              onClick={() => setAutoTimer(val)}
              style={{
                flex: 1, padding: '6px 4px', borderRadius: '8px',
                border: `1px solid ${timer === val ? 'rgba(99,102,241,0.4)' : 'var(--card-border)'}`,
                background: timer === val ? 'rgba(99,102,241,0.15)' : 'var(--stat-bg)',
                color: timer === val ? '#a5b4fc' : 'var(--text-muted)',
                fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-bold)',
                cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
                transition: 'all 0.2s',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Tip */}
      <div style={{
        padding: '10px 14px', borderRadius: '10px',
        background: 'rgba(99,102,241,0.06)',
        border: '1px solid rgba(99,102,241,0.12)',
      }}>
        <p className="caption" style={{ color: 'var(--text-muted)', lineHeight: 1.5 }}>
          💡 <strong style={{ color: 'var(--text-primary)' }}>Pro tip:</strong> Combine with the Pomodoro timer — start a sound when you begin a session and stop at the break.
        </p>
      </div>
    </div>
  );
}