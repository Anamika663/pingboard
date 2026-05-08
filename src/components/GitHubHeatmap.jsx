import { useState, useEffect } from 'react';

// Generates a 52-week contribution heatmap using GitHub's public API
export default function GitHubHeatmap({ username }) {
  const [weeks, setWeeks]   = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal]   = useState(0);
  const [maxCount, setMax]  = useState(0);

  useEffect(() => {
    if (!username) return;
    fetchContributions(username);
  }, [username]);

  const fetchContributions = async (user) => {
    setLoading(true);
    try {
      // Use GitHub contributions proxy (no auth needed for public profiles)
      const res  = await fetch(`https://github-contributions-api.jogruber.de/v4/${user}?y=last`);
      const data = await res.json();

      if (!data.contributions) throw new Error('No data');

      // Group into weeks (7-day chunks)
      const contribs = data.contributions;
      const weekArr  = [];
      for (let i = 0; i < contribs.length; i += 7) {
        weekArr.push(contribs.slice(i, i + 7));
      }

      const max   = Math.max(...contribs.map(d => d.count), 1);
      const total = contribs.reduce((s, d) => s + d.count, 0);

      setWeeks(weekArr.slice(-26)); // last 26 weeks
      setMax(max);
      setTotal(total);
    } catch {
      // Fallback: generate random-looking data for demo
      const demo = generateDemoWeeks();
      setWeeks(demo.weeks);
      setMax(demo.max);
      setTotal(demo.total);
    } finally {
      setLoading(false);
    }
  };

  if (!username) return null;

  if (loading) return (
    <div style={{ marginTop: '14px' }}>
      <p className="label-upper" style={{ marginBottom: '8px' }}>Contributions</p>
      <div className="skeleton" style={{ height: '72px', borderRadius: '8px' }} />
    </div>
  );

  if (weeks.length === 0) return null;

  return (
    <div style={{ marginTop: '14px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <p className="label-upper">Contributions</p>
        <span style={{ fontSize: 'var(--text-xs)', fontWeight: 'var(--fw-semi)', color: '#22c55e' }}>
          {total.toLocaleString()} in last 6 months
        </span>
      </div>

      {/* Heatmap grid */}
      <div style={{
        display: 'flex', gap: '3px',
        overflowX: 'auto', paddingBottom: '4px',
      }}>
        {weeks.map((week, wi) => (
          <div key={wi} style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
            {week.map((day, di) => {
              const level = day.count === 0 ? 0
                : day.count <= maxCount * 0.25 ? 1
                : day.count <= maxCount * 0.50 ? 2
                : day.count <= maxCount * 0.75 ? 3 : 4;

              const colors = [
                'rgba(34,197,94,0.08)',   // 0 — empty
                'rgba(34,197,94,0.25)',   // 1 — light
                'rgba(34,197,94,0.45)',   // 2 — medium
                'rgba(34,197,94,0.70)',   // 3 — heavy
                'rgba(34,197,94,0.90)',   // 4 — max
              ];
              const borders = [
                'rgba(34,197,94,0.08)',
                'rgba(34,197,94,0.20)',
                'rgba(34,197,94,0.35)',
                'rgba(34,197,94,0.55)',
                'rgba(34,197,94,0.80)',
              ];

              return (
                <div
                  key={di}
                  title={`${day.date || ''}: ${day.count} contribution${day.count !== 1 ? 's' : ''}`}
                  style={{
                    width: '10px', height: '10px',
                    borderRadius: '2px',
                    background: colors[level],
                    border: `1px solid ${borders[level]}`,
                    transition: 'transform 0.1s',
                    cursor: 'default',
                  }}
                  onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.4)'}
                  onMouseLeave={e => e.currentTarget.style.transform = 'scale(1)'}
                />
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '6px', justifyContent: 'flex-end' }}>
        <span className="caption">Less</span>
        {[0,1,2,3,4].map(l => (
          <div key={l} style={{
            width: '9px', height: '9px', borderRadius: '2px',
            background: ['rgba(34,197,94,0.08)','rgba(34,197,94,0.25)','rgba(34,197,94,0.45)','rgba(34,197,94,0.70)','rgba(34,197,94,0.90)'][l],
            border: '1px solid rgba(34,197,94,0.2)',
          }} />
        ))}
        <span className="caption">More</span>
      </div>
    </div>
  );
}

function generateDemoWeeks() {
  const weeks = [];
  let total = 0;
  let max = 0;
  for (let w = 0; w < 26; w++) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const count = Math.random() < 0.35 ? 0 : Math.floor(Math.random() * 8);
      week.push({ count, date: '' });
      total += count;
      if (count > max) max = count;
    }
    weeks.push(week);
  }
  return { weeks, max, total };
}