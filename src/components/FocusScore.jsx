import { useApp } from '../context/AppContext';

function calcScore({ todaySessions, completionRate, streak, weekTotal }) {
  // Weighted formula:
  // Sessions (40%) — max 6 sessions = 40 pts
  // Completion rate (35%) — 100% = 35 pts
  // Streak bonus (15%) — 7+ days = 15 pts
  // Week consistency (10%) — 7 sessions in week = 10 pts
  const sessionScore     = Math.min((todaySessions / 6) * 40, 40);
  const completionScore  = (completionRate / 100) * 35;
  const streakScore      = Math.min((streak / 7) * 15, 15);
  const weekScore        = Math.min((weekTotal / 7) * 10, 10);
  return Math.round(sessionScore + completionScore + streakScore + weekScore);
}

function getGrade(score) {
  if (score >= 90) return { label: 'Exceptional',  color: '#22c55e', emoji: '🏆' };
  if (score >= 75) return { label: 'Excellent',    color: '#6366f1', emoji: '🚀' };
  if (score >= 60) return { label: 'Good',         color: '#3b82f6', emoji: '⚡' };
  if (score >= 40) return { label: 'Building',     color: '#f59e0b', emoji: '📈' };
  return               { label: 'Getting Started', color: '#8892b0', emoji: '🌱' };
}

export default function FocusScore() {
  const { analytics } = useApp();
  const { todaySessions, completionRate, streak, weekTotal } = analytics;

  const score = calcScore({ todaySessions, completionRate, streak, weekTotal });
  const grade = getGrade(score);

  // SVG ring
  const r    = 38;
  const circ = 2 * Math.PI * r;
  const dash = circ - (score / 100) * circ;

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '20px',
      padding: '18px 22px',
      borderRadius: '16px',
      background: 'var(--card-bg)',
      border: '1px solid var(--card-border)',
      backdropFilter: 'blur(20px)',
      marginBottom: '20px',
      boxShadow: 'var(--card-shadow)',
      animation: 'fadeInUp 0.4s ease both',
      flexWrap: 'wrap',
    }}>

      {/* Score ring */}
      <div style={{ position: 'relative', width: '90px', height: '90px', flexShrink: 0 }}>
        <svg width="90" height="90" viewBox="0 0 90 90">
          {/* Track */}
          <circle cx="45" cy="45" r={r} fill="none" stroke="var(--stat-bg)" strokeWidth="7" />
          {/* Score arc */}
          <circle
            cx="45" cy="45" r={r}
            fill="none"
            stroke={grade.color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dash}
            transform="rotate(-90 45 45)"
            className="score-ring"
            style={{
              transition: 'stroke-dashoffset 1s cubic-bezier(.4,0,.2,1)',
              filter: `drop-shadow(0 0 6px ${grade.color}88)`,
            }}
          />
        </svg>
        {/* Number in center */}
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
        }}>
          <span className="score-number" style={{
            fontSize: '24px', fontWeight: 900,
            color: grade.color, lineHeight: 1,
            textShadow: `0 0 16px ${grade.color}55`,
          }}>
            {score}
          </span>
          <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontWeight: 600 }}>/ 100</span>
        </div>
      </div>

      {/* Label + breakdown */}
      <div style={{ flex: 1, minWidth: '180px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
          <span style={{ fontSize: '20px' }}>{grade.emoji}</span>
          <span style={{ fontSize: '16px', fontWeight: 800, color: 'var(--text-primary)' }}>
            Focus Score
          </span>
          <span style={{
            padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 700,
            background: `${grade.color}18`, color: grade.color,
            border: `1px solid ${grade.color}33`,
          }}>
            {grade.label}
          </span>
        </div>

        {/* Mini breakdown bars */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
          <ScoreBar label="Sessions" value={Math.min((todaySessions/6)*100,100)} color="#6366f1" max={40} current={Math.round((todaySessions/6)*40)} />
          <ScoreBar label="Tasks"    value={completionRate}                      color="#22c55e" max={35} current={Math.round((completionRate/100)*35)} />
          <ScoreBar label="Streak"   value={Math.min((streak/7)*100,100)}        color="#f59e0b" max={15} current={Math.round(Math.min((streak/7)*15,15))} />
          <ScoreBar label="Week"     value={Math.min((weekTotal/7)*100,100)}     color="#06b6d4" max={10} current={Math.round(Math.min((weekTotal/7)*10,10))} />
        </div>
      </div>

      {/* Tips */}
      <div style={{
        padding: '12px 16px', borderRadius: '12px',
        background: `${grade.color}0d`,
        border: `1px solid ${grade.color}22`,
        minWidth: '160px', maxWidth: '220px',
      }}>
        <p style={{ margin: 0, fontSize: '11px', fontWeight: 700, color: grade.color, marginBottom: '4px' }}>
          💡 To improve
        </p>
        <p style={{ margin: 0, fontSize: '11px', color: 'var(--text-muted)', lineHeight: 1.5 }}>
          {score < 40  && 'Complete your first Pomodoro session to start scoring!'}
          {score >= 40 && score < 60 && 'Finish more tasks and keep your streak alive.'}
          {score >= 60 && score < 75 && 'Hit 6 sessions today to reach Excellent!'}
          {score >= 75 && score < 90 && 'Keep the streak going for max score!'}
          {score >= 90 && 'Perfect day! You\'re crushing it 🔥'}
        </p>
      </div>
    </div>
  );
}

function ScoreBar({ label, value, color, max, current }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <span style={{ width: '50px', fontSize: '10px', color: 'var(--text-muted)', fontWeight: 500, flexShrink: 0 }}>
        {label}
      </span>
      <div style={{ flex: 1, height: '4px', borderRadius: '2px', background: 'var(--stat-bg)', overflow: 'hidden' }}>
        <div style={{
          height: '100%', width: `${value}%`, borderRadius: '2px',
          background: color, transition: 'width 0.8s cubic-bezier(.4,0,.2,1)',
          boxShadow: `0 0 6px ${color}66`,
        }} />
      </div>
      <span style={{ width: '32px', fontSize: '10px', color, fontWeight: 700, textAlign: 'right', flexShrink: 0 }}>
        {current}/{max}
      </span>
    </div>
  );
}