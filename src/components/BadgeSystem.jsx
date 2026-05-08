import { useMemo } from 'react';
import { useApp } from '../context/AppContext';

const ALL_BADGES = [
  // Streak badges
  { id: 'streak-1',  icon: '🌱', name: 'First Step',     desc: '1 day streak',          condition: s => s.streak >= 1  },
  { id: 'streak-3',  icon: '🔥', name: 'On Fire',         desc: '3 day streak',          condition: s => s.streak >= 3  },
  { id: 'streak-7',  icon: '⚡', name: 'Weekly Warrior',  desc: '7 day streak',          condition: s => s.streak >= 7  },
  { id: 'streak-30', icon: '🏆', name: 'Month Master',    desc: '30 day streak',         condition: s => s.streak >= 30 },
  // Session badges
  { id: 'sessions-1',  icon: '🍅', name: 'First Pomodoro', desc: 'Complete 1 session',   condition: s => s.totalSessions >= 1  },
  { id: 'sessions-10', icon: '💪', name: 'Getting Serious', desc: '10 total sessions',   condition: s => s.totalSessions >= 10 },
  { id: 'sessions-50', icon: '🚀', name: 'Focus Machine',  desc: '50 total sessions',    condition: s => s.totalSessions >= 50 },
  { id: 'sessions-100',icon: '💎', name: 'Century Club',   desc: '100 total sessions',   condition: s => s.totalSessions >= 100},
  // Daily goal
  { id: 'goal-1',  icon: '🎯', name: 'Goal Getter',      desc: 'Hit daily goal once',   condition: s => s.goalHits >= 1  },
  { id: 'goal-5',  icon: '🌟', name: 'Consistent',       desc: 'Hit daily goal 5 times',condition: s => s.goalHits >= 5  },
  { id: 'goal-20', icon: '👑', name: 'Elite',             desc: 'Hit daily goal 20 times',condition: s => s.goalHits >= 20 },
  // Score
  { id: 'score-50', icon: '📈', name: 'Rising Star',      desc: 'Score 50+ in a day',    condition: s => s.bestScore >= 50 },
  { id: 'score-80', icon: '🎖', name: 'High Performer',   desc: 'Score 80+ in a day',    condition: s => s.bestScore >= 80 },
  { id: 'score-95', icon: '🏅', name: 'Perfectionist',    desc: 'Score 95+ in a day',    condition: s => s.bestScore >= 95 },
  // Tasks
  { id: 'tasks-10',  icon: '✅', name: 'Task Crusher',    desc: 'Complete 10 tasks',     condition: s => s.totalTasksDone >= 10  },
  { id: 'tasks-50',  icon: '⚙️', name: 'Productivity Pro',desc: 'Complete 50 tasks',     condition: s => s.totalTasksDone >= 50  },
];

function calcStats(analytics, tasks) {
  const totalTasksDone = tasks.filter(t => t.completed).length;
  // goalHits = days where todaySessions >= 6
  const dayMap = {};
  analytics.last7.forEach(d => { dayMap[d.date] = d.count; });
  const goalHits = Object.values(dayMap).filter(c => c >= 6).length;
  // bestScore approximation from sessions
  const bestScore = Math.min(
    Math.round((analytics.bestDayCount / 6) * 40 + (analytics.completionRate / 100) * 35 + Math.min((analytics.streak / 7) * 25, 25)),
    100
  );
  return {
    streak:        analytics.streak,
    totalSessions: analytics.totalSessions,
    goalHits,
    bestScore,
    totalTasksDone,
  };
}

export default function BadgeSystem() {
  const { analytics, tasks } = useApp();
  const stats   = useMemo(() => calcStats(analytics, tasks), [analytics, tasks]);
  const earned  = ALL_BADGES.filter(b => b.condition(stats));
  const locked  = ALL_BADGES.filter(b => !b.condition(stats));
  const nextBadge = locked[0];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h3 className="subheading" style={{ margin: 0 }}>Achievements</h3>
          <p className="caption" style={{ marginTop: '3px' }}>
            {earned.length} / {ALL_BADGES.length} badges earned
          </p>
        </div>
        {/* Progress pill */}
        <div style={{
          padding: '4px 12px', borderRadius: '20px',
          background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))',
          border: '1px solid rgba(99,102,241,0.2)',
        }}>
          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--fw-bold)', color: '#a5b4fc' }}>
            {Math.round((earned.length / ALL_BADGES.length) * 100)}% complete
          </span>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: '5px', borderRadius: '3px', background: 'var(--stat-bg)', overflow: 'hidden' }}>
        <div style={{
          height: '100%',
          width: `${(earned.length / ALL_BADGES.length) * 100}%`,
          borderRadius: '3px',
          background: 'linear-gradient(90deg, #6366f1, #8b5cf6)',
          transition: 'width 0.6s ease',
          boxShadow: '0 0 8px rgba(99,102,241,0.5)',
        }} />
      </div>

      {/* Earned badges */}
      {earned.length > 0 && (
        <div>
          <p className="label-upper" style={{ marginBottom: '10px' }}>Earned</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {earned.map(badge => (
              <BadgePill key={badge.id} badge={badge} earned />
            ))}
          </div>
        </div>
      )}

      {/* Next badge */}
      {nextBadge && (
        <div style={{
          padding: '12px 14px', borderRadius: '13px',
          background: 'rgba(99,102,241,0.06)',
          border: '1px dashed rgba(99,102,241,0.25)',
        }}>
          <p className="label-upper" style={{ marginBottom: '8px', color: '#818cf8' }}>Next Badge</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '28px', filter: 'grayscale(1)', opacity: 0.5 }}>{nextBadge.icon}</span>
            <div>
              <p style={{ margin: 0, fontSize: 'var(--text-base)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
                {nextBadge.name}
              </p>
              <p className="caption">{nextBadge.desc}</p>
            </div>
          </div>
        </div>
      )}

      {/* Locked badges (collapsed) */}
      {locked.length > 1 && (
        <div>
          <p className="label-upper" style={{ marginBottom: '10px' }}>Locked</p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
            {locked.slice(1).map(badge => (
              <BadgePill key={badge.id} badge={badge} earned={false} />
            ))}
          </div>
        </div>
      )}

      {earned.length === 0 && (
        <div style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>
          <span style={{ fontSize: '36px', display: 'block', marginBottom: '8px' }}>🎖</span>
          <p className="body-secondary">Complete Pomodoro sessions to earn badges!</p>
        </div>
      )}
    </div>
  );
}

function BadgePill({ badge, earned }) {
  return (
    <div
      title={badge.desc}
      style={{
        display: 'flex', alignItems: 'center', gap: '6px',
        padding: '6px 12px', borderRadius: '20px',
        background: earned
          ? 'linear-gradient(135deg, rgba(99,102,241,0.12), rgba(139,92,246,0.08))'
          : 'var(--stat-bg)',
        border: `1px solid ${earned ? 'rgba(99,102,241,0.25)' : 'var(--card-border)'}`,
        opacity: earned ? 1 : 0.45,
        transition: 'transform 0.15s, box-shadow 0.15s',
        cursor: 'default',
        animation: earned ? 'scaleIn 0.3s ease both' : 'none',
      }}
      onMouseEnter={e => earned && (e.currentTarget.style.transform = 'translateY(-2px)')}
      onMouseLeave={e => (e.currentTarget.style.transform = 'translateY(0)')}
    >
      <span style={{ fontSize: '16px', filter: earned ? 'none' : 'grayscale(1)' }}>
        {badge.icon}
      </span>
      <span style={{
        fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-bold)',
        color: earned ? '#a5b4fc' : 'var(--text-muted)',
      }}>
        {badge.name}
      </span>
    </div>
  );
}