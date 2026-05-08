import { useEffect, useState } from 'react';
import GitHubHeatmap from './GitHubHeatmap';
import useGitHub from '../hooks/useGitHub';
import { useApp } from '../context/AppContext';

const LANG_COLORS = {
  JavaScript:'#f1e05a', TypeScript:'#3178c6', Python:'#3572A5',
  HTML:'#e34c26', CSS:'#563d7c', React:'#61dafb', Vue:'#41b883',
  Java:'#b07219', 'C++':'#f34b7d', Go:'#00ADD8', Rust:'#dea584',
  Ruby:'#701516', PHP:'#4F5D95', Swift:'#ffac45', Kotlin:'#A97BFF',
};

export default function GitHubCard() {
  const { user, repos, loading, error, searchUser } = useGitHub();
  const { githubData, setGithubData, addTask } = useApp();
  const [view, setView] = useState('repos'); // 'repos' | 'activity'

  useEffect(() => {
    if (githubData.lastUsername && !githubData.user) searchUser(githubData.lastUsername);
  }, []);

  useEffect(() => {
    if (user) setGithubData(prev => ({ ...prev, user, repos }));
  }, [user, repos]);

  const handleSearch = (username) => {
    if (!username) return;
    setGithubData(prev => ({ ...prev, lastUsername: username }));
    searchUser(username);
  };

  // Language stats
  const langCount = {};
  repos.forEach(r => { if (r.language) langCount[r.language] = (langCount[r.language] || 0) + 1; });
  const totalLang = Object.values(langCount).reduce((a, b) => a + b, 0);
  const topLangs  = Object.entries(langCount).sort((a, b) => b[1] - a[1]).slice(0, 4);

  if (loading) return <SkeletonGitHub />;

  if (!user) return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      <SearchBar defaultValue={githubData.lastUsername} onSearch={handleSearch} />
      {error && <ErrorBanner message={error} />}
      <EmptyGitHub />
    </div>
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', height: '100%' }}>

      {/* Search */}
      <SearchBar defaultValue={user.login} onSearch={handleSearch} />

      {/* Profile header */}
      <div style={{
        display: 'flex', gap: '12px', alignItems: 'center',
        padding: '12px 14px', borderRadius: '14px',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.10), rgba(139,92,246,0.06))',
        border: '1px solid rgba(99,102,241,0.18)',
      }}>
        <img src={user.avatar_url} alt="" style={{
          width: '52px', height: '52px', borderRadius: '50%',
          border: '2px solid rgba(99,102,241,0.35)',
          boxShadow: '0 0 0 3px rgba(99,102,241,0.1)',
        }} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: 0, fontWeight: 800, fontSize: '15px', color: 'var(--text-primary)' }}>
            {user.name || user.login}
          </p>
          <p style={{ margin: '2px 0', color: '#818cf8', fontSize: 'var(--text-sm)' }}>@{user.login}</p>
          {user.bio && (
            <p style={{ margin: 0, color: 'var(--text-muted)', fontSize: 'var(--text-sm)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user.bio}
            </p>
          )}
        </div>
        <a href={`https://github.com/${user.login}`} target="_blank" rel="noreferrer" style={{
          padding: '6px 12px', borderRadius: '8px', fontSize: '11px', fontWeight: 600,
          background: 'rgba(99,102,241,0.15)', color: '#818cf8', textDecoration: 'none',
          border: '1px solid rgba(99,102,241,0.25)', flexShrink: 0,
          transition: 'background 0.2s',
        }}>
          View ↗
        </a>
      </div>

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
        {[
          { icon: '📦', label: 'Repos',     value: user.public_repos, color: '#818cf8' },
          { icon: '👥', label: 'Followers', value: user.followers,    color: '#22c55e' },
          { icon: '📡', label: 'Following', value: user.following,    color: '#f59e0b' },
        ].map(({ icon, label, value, color }) => (
          <div key={label} style={{
            padding: '10px 8px', borderRadius: '12px', textAlign: 'center',
            background: 'var(--stat-bg)', border: '1px solid var(--card-border)',
          }}>
            <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-muted)', fontWeight: 'var(--fw-bold)', textTransform: 'uppercase', letterSpacing: 'var(--ls-wider)' }}>{icon} {label}</p>
            <p style={{ margin: '4px 0 0', fontSize: 'var(--text-xl)', fontWeight: 'var(--fw-xblack)', color }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Language bar */}
      {topLangs.length > 0 && (
        <div>
          <div style={{ display: 'flex', height: '6px', borderRadius: '3px', overflow: 'hidden', gap: '2px', marginBottom: '8px' }}>
            {topLangs.map(([lang, count]) => (
              <div key={lang} style={{
                flex: count, background: LANG_COLORS[lang] || '#6366f1',
                transition: 'flex 0.5s ease',
                borderRadius: '3px',
              }} />
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
            {topLangs.map(([lang, count]) => (
              <span key={lang} style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                fontSize: '11px', color: 'var(--text-muted)',
              }}>
                <span style={{
                  width: '8px', height: '8px', borderRadius: '50%',
                  background: LANG_COLORS[lang] || '#6366f1', flexShrink: 0,
                }} />
                {lang} <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{Math.round((count / totalLang) * 100)}%</span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Contribution Heatmap */}
      {user && <GitHubHeatmap username={user.login} />}

      {/* Tab switcher */}
      <div style={{ display: 'flex', gap: '4px', background: 'var(--stat-bg)', borderRadius: '10px', padding: '3px' }}>
        {[
          { key: 'repos',    label: '📁 Top Repos'   },
          { key: 'activity', label: '⚡ Activity'     },
        ].map(({ key, label }) => (
          <button key={key} onClick={() => setView(key)} style={{
            flex: 1, padding: '6px', borderRadius: '8px', border: 'none',
            background: view === key ? 'rgba(99,102,241,0.2)' : 'transparent',
            color: view === key ? '#818cf8' : 'var(--text-muted)',
            fontSize: '11px', fontWeight: view === key ? 700 : 400,
            cursor: 'pointer', fontFamily: 'Outfit, sans-serif', transition: 'all 0.2s',
          }}>
            {label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '6px' }}>
        {view === 'repos' && repos.slice(0, 5).map(repo => (
          <RepoRow key={repo.id} repo={repo} onAddTask={() => addTask(`Work on: ${repo.name}`, 'medium', 'github')} />
        ))}
        {view === 'activity' && repos
          .filter(r => r.pushed_at)
          .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
          .slice(0, 5)
          .map(repo => (
            <ActivityRow key={repo.id} repo={repo} />
          ))
        }
      </div>
    </div>
  );
}

function RepoRow({ repo, onAddTask }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '10px',
      padding: '9px 12px', borderRadius: '11px',
      background: 'var(--stat-bg)', border: '1px solid var(--card-border)',
      transition: 'background 0.15s, transform 0.15s',
    }}
    onMouseEnter={e => { e.currentTarget.style.background = 'var(--card-hover-bg)'; e.currentTarget.style.transform = 'translateX(2px)'; }}
    onMouseLeave={e => { e.currentTarget.style.background = 'var(--stat-bg)';       e.currentTarget.style.transform = 'translateX(0)'; }}
    >
      <div style={{ flex: 1, minWidth: 0 }}>
        <a href={repo.html_url} target="_blank" rel="noreferrer" style={{
          color: '#818cf8', fontSize: '13px', fontWeight: 600, textDecoration: 'none',
        }}>
          {repo.name}
        </a>
        {repo.description && (
          <p style={{ margin: '2px 0 0', color: 'var(--text-muted)', fontSize: 'var(--text-sm)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {repo.description}
          </p>
        )}
        <div style={{ display: 'flex', gap: '10px', marginTop: '3px', alignItems: 'center' }}>
          {repo.language && (
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '10px', color: 'var(--text-muted)' }}>
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: LANG_COLORS[repo.language] || '#6366f1' }} />
              {repo.language}
            </span>
          )}
          {repo.stargazers_count > 0 && (
            <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>⭐ {repo.stargazers_count}</span>
          )}
        </div>
      </div>
      <button onClick={onAddTask} style={{
        padding: '4px 9px', borderRadius: '7px', border: 'none',
        background: 'rgba(99,102,241,0.15)', color: '#818cf8',
        fontSize: '11px', cursor: 'pointer', fontFamily: 'Outfit, sans-serif',
        transition: 'background 0.15s', flexShrink: 0, fontWeight: 600,
      }}
      onMouseEnter={e => e.target.style.background = 'rgba(99,102,241,0.28)'}
      onMouseLeave={e => e.target.style.background = 'rgba(99,102,241,0.15)'}
      >
        + Task
      </button>
    </div>
  );
}

function ActivityRow({ repo }) {
  const when = repo.pushed_at
    ? timeAgo(new Date(repo.pushed_at))
    : null;
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: '10px',
      padding: '9px 12px', borderRadius: '11px',
      background: 'var(--stat-bg)', border: '1px solid var(--card-border)',
    }}>
      <span style={{ fontSize: '16px', flexShrink: 0 }}>⚡</span>
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{ margin: 0, fontSize: '12px', fontWeight: 600, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          Pushed to <span style={{ color: '#818cf8' }}>{repo.name}</span>
        </p>
        {when && <p style={{ margin: '2px 0 0', fontSize: '11px', color: 'var(--text-muted)' }}>{when}</p>}
      </div>
    </div>
  );
}

function timeAgo(date) {
  const s = Math.floor((Date.now() - date) / 1000);
  if (s < 60)   return 'just now';
  if (s < 3600) return `${Math.floor(s/60)}m ago`;
  if (s < 86400)return `${Math.floor(s/3600)}h ago`;
  return `${Math.floor(s/86400)}d ago`;
}

function SearchBar({ defaultValue = '', onSearch }) {
  const [val, setVal] = useState(defaultValue);
  return (
    <div style={{ display: 'flex', gap: '8px' }}>
      <div className="input-wrap" style={{ flex: 1 }}>
        <span className="input-icon">👾</span>
        <input
          className="pb-input"
          value={val}
          onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && onSearch(val.trim())}
          placeholder="GitHub username…"
        />
      </div>
      <button className="btn btn-primary" onClick={() => onSearch(val.trim())} style={{ padding: '10px 16px', fontSize: '13px' }}>
        Search
      </button>
    </div>
  );
}

function ErrorBanner({ message }) {
  return (
    <div style={{ padding: '10px 14px', borderRadius: '10px', background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.22)', color: '#fca5a5', fontSize: '13px' }}>
      ⚠️ {message}
    </div>
  );
}

function EmptyGitHub() {
  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '32px 16px', gap: '10px', color: 'var(--text-muted)', textAlign: 'center' }}>
      <span style={{ fontSize: '42px' }}>👾</span>
      <p style={{ margin: 0, fontSize: '14px', fontWeight: 700, color: 'var(--text-primary)' }}>Search a GitHub user</p>
      <p style={{ margin: 0, fontSize: '12px' }}>Load repos to power the AI assistant and get task suggestions</p>
    </div>
  );
}

function SkeletonGitHub() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <div style={{ height: '42px', borderRadius: '12px' }} className="skeleton" />
      <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
        <div style={{ width: '52px', height: '52px', borderRadius: '50%' }} className="skeleton" />
        <div style={{ flex: 1 }}>
          <div style={{ height: '16px', width: '60%', marginBottom: '8px', borderRadius: '6px' }} className="skeleton" />
          <div style={{ height: '12px', width: '40%', borderRadius: '6px' }} className="skeleton" />
        </div>
      </div>
      {[...Array(3)].map((_, i) => (
        <div key={i} style={{ height: '52px', borderRadius: '11px', animationDelay: `${i*0.1}s` }} className="skeleton" />
      ))}
    </div>
  );
}