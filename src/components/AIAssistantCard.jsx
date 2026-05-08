import { useState } from 'react';
import { useAI } from '../hooks/useAI';
import { useApp } from '../context/AppContext';

const QUICK_PROMPTS = [
  { label: '🗓 Plan my day', prompt: 'Plan my full work day with focused Pomodoro sessions.' },
  { label: '🔀 Suggest from repos', prompt: 'Suggest specific development tasks based on my GitHub repos.' },
  { label: '⚡ Quick win', prompt: 'Suggest one high-impact task I can finish in one Pomodoro session.' },
  { label: '🔄 Review tasks', prompt: 'Review my current task list and suggest how to prioritize it.' },
];

const PRIORITY_COLORS = {
  high:   { dot: '#ef4444', bg: 'rgba(239,68,68,0.12)',   text: '#fca5a5' },
  medium: { dot: '#f59e0b', bg: 'rgba(245,158,11,0.12)',  text: '#fcd34d' },
  low:    { dot: '#22c55e', bg: 'rgba(34,197,94,0.12)',   text: '#86efac' },
};

export default function AIAssistantCard() {
  const { githubData, weatherData, tasks, addTask } = useApp();
  const { response, loading, error, askAI, clearResponse } = useAI();
  const [input, setInput] = useState('');
  const [addedIds, setAddedIds] = useState(new Set());

  const handleAsk = async (promptText) => {
    const text = promptText || input.trim();
    if (!text) return;
    setInput('');
    setAddedIds(new Set());
    await askAI({
      prompt: text,
      repos: githubData.repos,
      tasks,
      weather: weatherData,
    });
  };

  const handleAddTask = (item) => {
    addTask(item.task, item.priority || 'medium', 'ai');
    setAddedIds(prev => new Set([...prev, item.task]));
  };

  const handleAddAll = () => {
    response?.plan
      ?.filter(item => item.type === 'work' && !addedIds.has(item.task))
      .forEach(item => handleAddTask(item));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', height: '100%' }}>

      {/* Quick prompt chips */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
        {QUICK_PROMPTS.map(({ label, prompt }) => (
          <button
            key={label}
            onClick={() => handleAsk(prompt)}
            disabled={loading}
            style={{
              padding: '6px 12px',
              borderRadius: '20px',
              border: '1px solid var(--card-border)',
              background: 'var(--stat-bg)',
              color: 'var(--text-primary)',
              fontSize: '12px',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              opacity: loading ? 0.5 : 1,
              fontFamily: 'Outfit, sans-serif',
            }}
            onMouseEnter={e => !loading && (e.target.style.background = 'rgba(99,102,241,0.2)')}
            onMouseLeave={e => (e.target.style.background = 'var(--stat-bg)')}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Custom input */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAsk()}
          placeholder="Ask anything… e.g. 'What should I focus on today?'"
          disabled={loading}
          style={{
            flex: 1,
            padding: '10px 14px',
            borderRadius: '10px',
            border: '1px solid var(--card-border)',
            background: 'var(--input-bg)',
            color: 'var(--text-primary)',
            fontSize: '13px',
            outline: 'none',
            fontFamily: 'Outfit, sans-serif',
          }}
        />
        <button
          onClick={() => handleAsk()}
          disabled={loading || !input.trim()}
          style={{
            padding: '10px 16px',
            borderRadius: '10px',
            border: 'none',
            background: input.trim() && !loading
              ? 'linear-gradient(135deg, #6366f1, #8b5cf6)'
              : 'var(--stat-bg)',
            color: '#fff',
            cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
            fontSize: '16px',
            transition: 'all 0.2s',
          }}
        >
          {loading ? <LoadingDots /> : '↑'}
        </button>
      </div>

      {/* Response area */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {loading && <ThinkingState />}

        {error && (
          <div style={{
            padding: '14px',
            borderRadius: '10px',
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.25)',
            color: '#fca5a5',
            fontSize: '13px',
          }}>
            ⚠️ {error}
          </div>
        )}

        {response && !loading && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Greeting */}
            <div style={{
              padding: '12px 14px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))',
              border: '1px solid rgba(99,102,241,0.2)',
            }}>
              <p style={{ margin: 0, color: 'var(--text-primary)', fontSize: '14px', fontWeight: 500 }}>
                ✨ {response.greeting}
              </p>
              {response.summary && (
                <p style={{ margin: '6px 0 0', color: 'var(--text-muted)', fontSize: '12px' }}>
                  {response.summary}
                </p>
              )}
            </div>

            {/* Plan items */}
            {response.plan?.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ color: 'var(--text-muted)', fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                    Suggested Plan
                  </span>
                  <button
                    onClick={handleAddAll}
                    style={{
                      padding: '4px 10px',
                      borderRadius: '6px',
                      border: '1px solid rgba(99,102,241,0.3)',
                      background: 'rgba(99,102,241,0.1)',
                      color: '#a5b4fc',
                      fontSize: '11px',
                      cursor: 'pointer',
                      fontFamily: 'Outfit, sans-serif',
                    }}
                  >
                    + Add all to Pomodoro
                  </button>
                </div>

                {response.plan.map((item, i) => {
                  const pc = PRIORITY_COLORS[item.priority] || PRIORITY_COLORS.medium;
                  const isAdded = addedIds.has(item.task);
                  const isBreak = item.type === 'break';

                  return (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '10px',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        background: isBreak ? 'rgba(34,197,94,0.06)' : 'var(--stat-bg)',
                        border: `1px solid ${isBreak ? 'rgba(34,197,94,0.15)' : 'var(--card-border)'}`,
                        opacity: isAdded ? 0.6 : 1,
                        transition: 'opacity 0.2s',
                      }}
                    >
                      {/* Type icon */}
                      <span style={{ fontSize: '16px', flexShrink: 0 }}>
                        {isBreak ? '☕' : '🎯'}
                      </span>

                      {/* Task info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <p style={{
                          margin: 0,
                          color: 'var(--text-primary)',
                          fontSize: '13px',
                          fontWeight: 500,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}>
                          {item.task}
                        </p>
                        <div style={{ display: 'flex', gap: '6px', marginTop: '3px', flexWrap: 'wrap' }}>
                          <span style={{ color: 'var(--text-muted)', fontSize: '11px' }}>
                            ⏱ {item.duration}m
                          </span>
                          {item.repo && (
                            <span style={{ color: '#818cf8', fontSize: '11px' }}>
                              · {item.repo}
                            </span>
                          )}
                          {!isBreak && (
                            <span style={{
                              fontSize: '10px',
                              padding: '1px 6px',
                              borderRadius: '4px',
                              background: pc.bg,
                              color: pc.text,
                            }}>
                              {item.priority}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Add button */}
                      {!isBreak && (
                        <button
                          onClick={() => handleAddTask(item)}
                          disabled={isAdded}
                          style={{
                            padding: '5px 10px',
                            borderRadius: '7px',
                            border: 'none',
                            background: isAdded ? 'rgba(34,197,94,0.15)' : 'rgba(99,102,241,0.2)',
                            color: isAdded ? '#86efac' : '#a5b4fc',
                            fontSize: '11px',
                            cursor: isAdded ? 'default' : 'pointer',
                            flexShrink: 0,
                            fontFamily: 'Outfit, sans-serif',
                            transition: 'all 0.2s',
                          }}
                        >
                          {isAdded ? '✓ Added' : '+ Add'}
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {/* Tip */}
            {response.tip && (
              <div style={{
                padding: '10px 14px',
                borderRadius: '10px',
                background: 'rgba(245,158,11,0.08)',
                border: '1px solid rgba(245,158,11,0.2)',
                color: '#fcd34d',
                fontSize: '12px',
              }}>
                💡 {response.tip}
              </div>
            )}

            {/* Clear button */}
            <button
              onClick={clearResponse}
              style={{
                alignSelf: 'flex-start',
                padding: '5px 12px',
                borderRadius: '7px',
                border: '1px solid var(--card-border)',
                background: 'transparent',
                color: 'var(--text-muted)',
                fontSize: '12px',
                cursor: 'pointer',
                fontFamily: 'Outfit, sans-serif',
              }}
            >
              Clear
            </button>
          </div>
        )}

        {!response && !loading && !error && <EmptyState />}
      </div>
    </div>
  );
}

function ThinkingState() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {[...Array(3)].map((_, i) => (
        <div key={i} style={{
          height: i === 0 ? '52px' : '48px',
          borderRadius: '10px',
          background: 'var(--stat-bg)',
          animation: 'pulse 1.5s infinite',
          animationDelay: `${i * 0.15}s`,
        }} />
      ))}
      <p style={{ color: 'var(--text-muted)', fontSize: '12px', textAlign: 'center', margin: '8px 0' }}>
        AI is thinking…
      </p>
    </div>
  );
}

function LoadingDots() {
  return (
    <span style={{ display: 'inline-flex', gap: '3px', alignItems: 'center' }}>
      {[0, 1, 2].map(i => (
        <span
          key={i}
          style={{
            width: '4px', height: '4px',
            borderRadius: '50%',
            background: 'white',
            animation: 'pulse 1s infinite',
            animationDelay: `${i * 0.2}s`,
          }}
        />
      ))}
    </span>
  );
}

function EmptyState() {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '32px 16px',
      gap: '8px',
      color: 'var(--text-muted)',
      textAlign: 'center',
    }}>
      <span style={{ fontSize: '36px' }}>🤖</span>
      <p style={{ margin: 0, fontSize: '14px', fontWeight: 500, color: 'var(--text-primary)' }}>
        Your AI productivity co-pilot
      </p>
      <p style={{ margin: 0, fontSize: '12px' }}>
        Search a GitHub user first, then ask me to plan your day.
      </p>
    </div>
  );
}