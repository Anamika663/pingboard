import { useApp } from '../context/AppContext';

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return { text: 'Good morning',    icon: '🌅' };
  if (h < 17) return { text: 'Good afternoon',  icon: '☀️' };
  if (h < 21) return { text: 'Good evening',    icon: '🌆' };
  return             { text: 'Late night grind', icon: '🌙' };
}

function getWeatherInsight(weather) {
  if (!weather) return null;
  const desc = (weather.description || '').toLowerCase();
  const temp = weather.temp;
  if (desc.includes('rain') || desc.includes('storm'))
    return { text: 'Rainy day — perfect for deep focus sessions 🌧', color: '#93c5fd' };
  if (temp > 35)
    return { text: 'Hot outside — stay cool and stay productive 🥵', color: '#fca5a5' };
  if (desc.includes('clear') || desc.includes('sunny'))
    return { text: 'Beautiful day! Crush your tasks first ☀️', color: '#fde68a' };
  return { text: `${weather.description} in ${weather.city} — good day to focus 🎯`, color: '#a5b4fc' };
}

export default function TodaysFocus() {
  const { githubData, weatherData, tasks, todaySessions } = useApp();
  const greeting       = getGreeting();
  const weatherInsight = getWeatherInsight(weatherData);

  const pendingTasks = tasks.filter(t => !t.completed);
  const doneTasks    = tasks.filter(t => t.completed);
  const highPriority = pendingTasks.filter(t => t.priority === 'high');

  const focusGoal = 6;
  const focusPct  = Math.min((todaySessions / focusGoal) * 100, 100);

  return (
    <div className="todays-focus" style={{
      borderRadius: '18px',
      border: '1px solid var(--card-border)',
      background: 'var(--card-bg)',
      backdropFilter: 'blur(20px)',
      padding: '20px 24px',
      marginBottom: '20px',
      boxShadow: 'var(--card-shadow)',
    }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'flex-start', justifyContent: 'space-between' }}>

        {/* Greeting */}
        <div style={{ minWidth: '200px' }}>
          <h2 className="heading-xl" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {greeting.icon} {greeting.text}
          </h2>
          {weatherInsight
            ? <p className="body-secondary" style={{ marginTop: '5px', color: weatherInsight.color, fontWeight: 'var(--fw-medium)' }}>
                {weatherInsight.text}
              </p>
            : <p className="body-secondary" style={{ marginTop: '5px' }}>
                Search weather for context-aware insights ☁️
              </p>
          }
        </div>

        {/* Task pills */}
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <StatPill icon="📋" label="Pending"   value={pendingTasks.length} color="#a5b4fc" />
          <StatPill icon="✅" label="Completed" value={doneTasks.length}    color="#86efac" />
          {highPriority.length > 0 &&
            <StatPill icon="🔥" label="High priority" value={highPriority.length} color="#fca5a5" />
          }
        </div>

        {/* Focus bar */}
        <div style={{ minWidth: '170px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '7px' }}>
            <span className="caption">Today's focus</span>
            <span style={{ fontSize: 'var(--text-sm)', fontWeight: 'var(--fw-bold)', color: 'var(--text-primary)' }}>
              {todaySessions} / {focusGoal}
            </span>
          </div>
          <div style={{ height: '6px', borderRadius: '3px', background: 'var(--stat-bg)', overflow: 'hidden' }}>
            <div style={{
              height: '100%', width: `${focusPct}%`, borderRadius: '3px',
              background: focusPct >= 100
                ? 'linear-gradient(90deg,#22c55e,#86efac)'
                : 'linear-gradient(90deg,#6366f1,#8b5cf6)',
              transition: 'width 0.4s ease',
            }} />
          </div>
          <p className="caption" style={{ marginTop: '5px', color: focusPct >= 100 ? '#86efac' : 'var(--text-muted)' }}>
            {todaySessions === 0 ? 'Start your first Pomodoro! 🍅'
              : focusPct >= 100  ? 'Goal reached! Amazing work 🎉'
              : `${focusGoal - todaySessions} sessions to go`}
          </p>
        </div>
      </div>

      {/* GitHub row */}
      {githubData.user && (
        <div style={{
          marginTop: '14px', paddingTop: '14px', borderTop: '1px solid var(--card-border)',
          display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap',
        }}>
          <img src={githubData.user.avatar_url} alt="" style={{ width: '22px', height: '22px', borderRadius: '50%' }} />
          <span className="body-secondary">
            Repos from{' '}
            <span style={{ color: 'var(--text-primary)', fontWeight: 'var(--fw-bold)' }}>
              @{githubData.user.login}
            </span>
          </span>
          {githubData.repos.slice(0, 3).map(r => (
            <span key={r.id} style={{
              padding: '2px 9px', borderRadius: '20px', fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-semi)',
              background: 'rgba(99,102,241,0.10)', border: '1px solid rgba(99,102,241,0.18)', color: '#a5b4fc',
            }}>
              {r.name}
            </span>
          ))}
          {githubData.repos.length > 3 && (
            <span className="caption">+{githubData.repos.length - 3} more</span>
          )}
          <span style={{
            marginLeft: 'auto', fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-medium)',
            padding: '3px 9px', borderRadius: '6px',
            background: 'rgba(99,102,241,0.07)', color: 'var(--text-muted)',
          }}>
            💡 Ask AI to suggest tasks from repos
          </span>
        </div>
      )}

      {/* High priority preview */}
      {highPriority.length > 0 && (
        <div style={{
          marginTop: '12px', paddingTop: '12px', borderTop: '1px solid var(--card-border)',
          display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap',
        }}>
          <span className="caption" style={{ flexShrink: 0 }}>🔥 Focus on:</span>
          {highPriority.slice(0, 2).map(t => (
            <span key={t.id} className="truncate" style={{
              padding: '3px 10px', borderRadius: '20px', maxWidth: '200px',
              fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-semi)',
              background: 'rgba(239,68,68,0.09)', border: '1px solid rgba(239,68,68,0.18)', color: '#fca5a5',
            }}>
              {t.text}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function StatPill({ icon, label, value, color }) {
  return (
    <div className="stat-pill" style={{
      display: 'flex', alignItems: 'center', gap: '8px',
      padding: '8px 14px', borderRadius: '12px',
      background: 'var(--stat-bg)', border: '1px solid var(--card-border)',
    }}>
      <span style={{ fontSize: '16px' }}>{icon}</span>
      <div>
        <p className="metric-md" style={{ color, lineHeight: 1 }}>{value}</p>
        <p className="caption" style={{ marginTop: '1px' }}>{label}</p>
      </div>
    </div>
  );
}