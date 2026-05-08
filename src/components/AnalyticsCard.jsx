import { useApp } from '../context/AppContext';

export default function AnalyticsCard() {
  const { analytics } = useApp();
  const {
    last7, streak, totalMinutes, bestDayCount,
    completionRate, weekTotal, maxCount, totalSessions, todaySessions,
  } = analytics;

  const totalHours = Math.floor(totalMinutes / 60);
  const totalMins  = totalMinutes % 60;
  const focusPct   = Math.min((todaySessions / 6) * 100, 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

      {/* ── Top 3 hero stats ──────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '12px' }}>

        <HeroStat
          icon="🔥"
          value={streak}
          unit={streak === 1 ? 'day' : 'days'}
          label="Current Streak"
          gradient="linear-gradient(135deg, #f97316, #ef4444)"
          glow="rgba(249,115,22,0.25)"
          empty={streak === 0}
          emptyText="No streak yet"
        />
        <HeroStat
          icon="⏱"
          value={totalHours > 0 ? `${totalHours}h ${totalMins}m` : `${totalMinutes}m`}
          label="Total Focus Time"
          gradient="linear-gradient(135deg, #6366f1, #8b5cf6)"
          glow="rgba(99,102,241,0.25)"
          empty={totalMinutes === 0}
          emptyText="0m"
        />
        <HeroStat
          icon="📅"
          value={weekTotal}
          unit="sessions"
          label="This Week"
          gradient="linear-gradient(135deg, #22c55e, #16a34a)"
          glow="rgba(34,197,94,0.25)"
          empty={weekTotal === 0}
          emptyText="0 sessions"
        />
      </div>

      {/* ── Weekly bar chart ──────────────────────────────────────────────── */}
      <div style={{
        padding: '16px 20px 12px',
        borderRadius: '14px',
        background: 'var(--stat-bg)',
        border: '1px solid var(--card-border)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
          <span style={{
            color: 'var(--text-primary)',
            fontSize: '13px',
            fontWeight: 600,
            letterSpacing: '0.02em',
          }}>
            Last 7 Days
          </span>
          <span style={{
            fontSize: '12px',
            padding: '3px 10px',
            borderRadius: '20px',
            background: bestDayCount > 0
              ? 'rgba(99,102,241,0.15)'
              : 'rgba(156,163,175,0.1)',
            color: bestDayCount > 0 ? '#818cf8' : 'var(--text-muted)',
            fontWeight: 500,
          }}>
            Best: {bestDayCount} session{bestDayCount !== 1 ? 's' : ''}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '90px' }}>
          {last7.map(({ day, count, isToday }) => {
            const pct  = maxCount > 0 ? count / maxCount : 0;
            const barH = pct > 0 ? Math.max(pct * 70, 12) : 4;

            return (
              <div key={day} style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '6px',
                height: '100%',
                justifyContent: 'flex-end',
              }}>
                {count > 0 && (
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: isToday ? '#a5b4fc' : 'var(--text-muted)',
                  }}>
                    {count}
                  </span>
                )}
                <div style={{
                  width: '100%',
                  height: `${barH}px`,
                  borderRadius: '6px 6px 3px 3px',
                  background: isToday
                    ? 'linear-gradient(180deg, #818cf8, #6366f1)'
                    : count > 0
                    ? 'linear-gradient(180deg, rgba(99,102,241,0.6), rgba(99,102,241,0.35))'
                    : 'rgba(156,163,175,0.12)',
                  boxShadow: isToday && count > 0
                    ? '0 0 12px rgba(99,102,241,0.5)'
                    : 'none',
                  border: isToday
                    ? '1px solid rgba(129,140,248,0.4)'
                    : '1px solid transparent',
                  transition: 'all 0.3s ease',
                  minHeight: '4px',
                }} />
                <span style={{
                  fontSize: '10px',
                  fontWeight: isToday ? 700 : 500,
                  color: isToday ? '#818cf8' : 'var(--text-muted)',
                  letterSpacing: '0.02em',
                }}>
                  {isToday ? 'Today' : day}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Bottom 4 stats ────────────────────────────────────────────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '12px' }}>

        {/* Completion rate */}
        <StatBox label="Task Completion" accent="#22c55e">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CircleRing value={completionRate} color="#22c55e" />
            <div>
              <p style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                {completionRate}<span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>%</span>
              </p>
              <p style={{ margin: '3px 0 0', fontSize: '10px', color: 'var(--text-muted)' }}>today</p>
            </div>
          </div>
        </StatBox>

        {/* Today goal */}
        <StatBox label="Today's Focus Goal" accent="#6366f1">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <CircleRing value={focusPct} color="#6366f1" />
            <div>
              <p style={{ margin: 0, fontSize: '22px', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
                {todaySessions}<span style={{ fontSize: '13px', fontWeight: 500, color: 'var(--text-muted)' }}>/6</span>
              </p>
              <p style={{ margin: '3px 0 0', fontSize: '10px', color: 'var(--text-muted)' }}>sessions</p>
            </div>
          </div>
        </StatBox>

        {/* All-time */}
        <StatBox label="All-Time Sessions" accent="#8b5cf6">
          <p style={{ margin: 0, fontSize: '28px', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 }}>
            {totalSessions}
          </p>
          <p style={{ margin: '6px 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>
            🍅 {(totalSessions * 25 / 60).toFixed(1)}h deep work
          </p>
        </StatBox>

        {/* Streak */}
        <StatBox
          label="Streak Status"
          accent={streak >= 3 ? '#f97316' : '#6b7280'}
          highlight={streak >= 3}
        >
          <p style={{
            margin: 0,
            fontSize: '26px',
            fontWeight: 800,
            lineHeight: 1,
            background: streak >= 3
              ? 'linear-gradient(135deg, #f97316, #ef4444)'
              : 'none',
            WebkitBackgroundClip: streak >= 3 ? 'text' : 'unset',
            WebkitTextFillColor: streak >= 3 ? 'transparent' : 'var(--text-primary)',
            color: streak >= 3 ? 'transparent' : 'var(--text-primary)',
          }}>
            {streak >= 7 ? '🔥🔥' : streak >= 3 ? '🔥' : '❄️'} {streak}d
          </p>
          <p style={{ margin: '6px 0 0', fontSize: '10px', color: 'var(--text-muted)' }}>
            {streak === 0 ? 'Start a session!'
              : streak >= 7 ? 'On fire! 🚀'
              : streak >= 3 ? 'Great momentum!'
              : 'Building habit...'}
          </p>
        </StatBox>
      </div>
    </div>
  );
}

// ── Hero stat card ────────────────────────────────────────────────────────────
function HeroStat({ icon, value, unit, label, gradient, glow, empty, emptyText }) {
  return (
    <div style={{
      padding: '16px',
      borderRadius: '14px',
      background: empty
        ? 'var(--stat-bg)'
        : `linear-gradient(135deg, ${glow} 0%, transparent 100%)`,
      border: `1px solid ${empty ? 'var(--card-border)' : glow}`,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Subtle glow blob */}
      {!empty && (
        <div style={{
          position: 'absolute',
          top: '-20px', right: '-20px',
          width: '80px', height: '80px',
          borderRadius: '50%',
          background: glow,
          filter: 'blur(24px)',
          pointerEvents: 'none',
        }} />
      )}

      <span style={{ fontSize: '22px', display: 'block', marginBottom: '8px' }}>{icon}</span>

      <p style={{
        margin: 0,
        fontSize: '26px',
        fontWeight: 800,
        lineHeight: 1,
        background: empty ? 'none' : gradient,
        WebkitBackgroundClip: empty ? 'unset' : 'text',
        WebkitTextFillColor: empty ? 'var(--text-muted)' : 'transparent',
        color: empty ? 'var(--text-muted)' : 'transparent',
      }}>
        {empty ? emptyText : value}
        {!empty && unit && (
          <span style={{
            fontSize: '12px',
            marginLeft: '4px',
            background: gradient,
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            {unit}
          </span>
        )}
      </p>

      <p style={{ margin: '6px 0 0', fontSize: '11px', color: 'var(--text-muted)', fontWeight: 500 }}>
        {label}
      </p>
    </div>
  );
}

// ── Stat box ─────────────────────────────────────────────────────────────────
function StatBox({ label, accent, highlight, children }) {
  return (
    <div style={{
      padding: '14px',
      borderRadius: '14px',
      background: highlight ? `rgba(249,115,22,0.06)` : 'var(--stat-bg)',
      border: `1px solid ${highlight ? 'rgba(249,115,22,0.2)' : 'var(--card-border)'}`,
    }}>
      <p style={{
        margin: '0 0 10px',
        fontSize: '10px',
        fontWeight: 600,
        color: accent,
        textTransform: 'uppercase',
        letterSpacing: '0.08em',
      }}>
        {label}
      </p>
      {children}
    </div>
  );
}

// ── SVG circle progress ring ──────────────────────────────────────────────────
function CircleRing({ value = 0, color = '#6366f1', size = 44 }) {
  const r    = 17;
  const circ = 2 * Math.PI * r;
  const pct  = Math.min(Math.max(value, 0), 100);
  const dash = circ - (pct / 100) * circ;

  return (
    <svg width={size} height={size} viewBox="0 0 44 44" style={{ flexShrink: 0 }}>
      <circle cx="22" cy="22" r={r} fill="none" stroke="rgba(156,163,175,0.15)" strokeWidth="4" />
      <circle
        cx="22" cy="22" r={r}
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={circ}
        strokeDashoffset={dash}
        transform="rotate(-90 22 22)"
        style={{
          transition: 'stroke-dashoffset 0.6s ease',
          filter: `drop-shadow(0 0 4px ${color}88)`,
        }}
      />
    </svg>
  );
}