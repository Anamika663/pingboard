import { useState } from 'react';

// Uses Groq (Llama 3.3) — FREE, no credit card, very fast
// Get key at: https://console.groq.com → API Keys
// Add to .env: VITE_GROQ_API_KEY=gsk_...

const SYSTEM_PROMPT = `You are PingBoard AI, a focused productivity assistant for developers.
Given the user's GitHub repos, current tasks, and weather context, help them plan their work day.

Always respond with ONLY a valid JSON object — no markdown, no explanation, no backticks — in this exact shape:
{
  "greeting": "one short motivational line (max 12 words)",
  "summary": "one sentence overview of the suggested plan",
  "plan": [
    {
      "task": "specific task title (max 8 words)",
      "duration": 25,
      "type": "work",
      "repo": "repo name or null",
      "priority": "high"
    }
  ],
  "tip": "one actionable productivity tip for today"
}

Rules:
- "type" is always "work" or "break"
- "priority" is always "high", "medium", or "low"
- "duration" is 25 for work, 5 for short break, 15 for long break
- Suggest 3 to 6 work sessions maximum
- If repos are provided, at least half the tasks should reference a specific repo
- Be specific and developer-focused, not generic
- Return ONLY the JSON object, absolutely nothing else`;

export function useAI() {
  const [response, setResponse] = useState(null);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState(null);

  const askAI = async ({ prompt, repos = [], tasks = [], weather = null }) => {
    setLoading(true);
    setError(null);
    setResponse(null);

    const apiKey = import.meta.env.VITE_GROQ_API_KEY;

    if (!apiKey) {
      setError('Missing VITE_GROQ_API_KEY in .env — get a free key at console.groq.com');
      setLoading(false);
      return null;
    }

    const context = buildContext({ repos, tasks, weather });

    try {
      const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'llama-3.3-70b-versatile',
          max_tokens: 800,
          temperature: 0.7,
          messages: [
            { role: 'system', content: SYSTEM_PROMPT },
            { role: 'user',   content: `Context:\n${context}\n\nUser request: ${prompt}\n\nRespond with ONLY the JSON object.` },
          ],
        }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data?.error?.message || 'Groq API request failed');

      const raw    = data.choices?.[0]?.message?.content || '';
      const clean  = raw.replace(/```json|```/g, '').trim();
      const parsed = JSON.parse(clean);

      setResponse(parsed);
      return parsed;

    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearResponse = () => {
    setResponse(null);
    setError(null);
  };

  return { response, loading, error, askAI, clearResponse };
}

function buildContext({ repos, tasks, weather }) {
  const parts = [];

  if (weather) {
    parts.push(`Weather: ${weather.temp}°C, ${weather.description} in ${weather.city}. Feels like ${weather.feelsLike}°C.`);
  }

  if (repos.length > 0) {
    const repoList = repos
      .slice(0, 6)
      .map(r => `  • ${r.name}${r.description ? ': ' + r.description : ''} (${r.language || 'unknown'})`)
      .join('\n');
    parts.push(`GitHub repos:\n${repoList}`);
  } else {
    parts.push('GitHub repos: none loaded yet');
  }

  if (tasks.length > 0) {
    const pending = tasks.filter(t => !t.completed);
    const done    = tasks.filter(t => t.completed);
    parts.push(`Current tasks: ${pending.length} pending, ${done.length} completed today.`);
    if (pending.length > 0) {
      parts.push('Pending: ' + pending.map(t => t.text).join(', '));
    }
  } else {
    parts.push('Current tasks: none');
  }

  return parts.join('\n');
}