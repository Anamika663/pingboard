import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';

const AppContext = createContext();

// ── Date helpers ─────────────────────────────────────────────────────────────
const dateStr = (d = new Date()) => d.toDateString();
const dayName = (d = new Date()) => ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][d.getDay()];

export function AppProvider({ children }) {
  const [githubData, setGithubData] = useState({
    user: null,
    repos: [],
    lastUsername: localStorage.getItem('pingboard-last-github') || '',
  });

  const [weatherData, setWeatherData] = useState(null);

  const [tasks, setTasks] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pingboard-tasks')) || []; }
    catch { return []; }
  });

  const [sessions, setSessions] = useState(() => {
    try { return JSON.parse(localStorage.getItem('pingboard-sessions')) || []; }
    catch { return []; }
  });

  // ── Persist ──────────────────────────────────────────────────────────────
  useEffect(() => {
    localStorage.setItem('pingboard-tasks', JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem('pingboard-sessions', JSON.stringify(sessions));
  }, [sessions]);

  useEffect(() => {
    if (githubData.lastUsername)
      localStorage.setItem('pingboard-last-github', githubData.lastUsername);
  }, [githubData.lastUsername]);

  // ── Task helpers ─────────────────────────────────────────────────────────
  const addTask = useCallback((text, priority = 'medium', source = 'manual') => {
    const task = {
      id: Date.now(),
      text,
      priority,
      source,
      completed: false,
      createdAt: new Date().toISOString(),
    };
    setTasks(prev => [...prev, task]);
    return task;
  }, []);

  const toggleTask = useCallback((id) => {
    setTasks(prev =>
      prev.map(t => t.id === id
        ? { ...t, completed: !t.completed, completedAt: !t.completed ? new Date().toISOString() : null }
        : t)
    );
  }, []);

  const deleteTask = useCallback((id) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  }, []);

  // ── Session helpers ──────────────────────────────────────────────────────
  const logSession = useCallback((type = 'work') => {
    setSessions(prev => [
      ...prev,
      {
        id: Date.now(),
        type,
        completedAt: new Date().toISOString(),
        date: dateStr(),
      },
    ]);
  }, []);

  // ── Analytics (memoized) ─────────────────────────────────────────────────
  const analytics = useMemo(() => {
    const workSessions = sessions.filter(s => s.type === 'work');

    // Today
    const todayStr = dateStr();
    const todaySessions = workSessions.filter(s => s.date === todayStr).length;

    // Last 7 days bar chart data
    const last7 = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const ds = dateStr(d);
      return {
        day:   dayName(d),
        date:  ds,
        count: workSessions.filter(s => s.date === ds).length,
        isToday: ds === todayStr,
      };
    });

    // Streak — count consecutive days with at least 1 session going backwards from today
    let streak = 0;
    const check = new Date();
    while (true) {
      const ds = dateStr(check);
      const hasSessions = workSessions.some(s => s.date === ds);
      if (!hasSessions) break;
      streak++;
      check.setDate(check.getDate() - 1);
    }

    // Total focus time (minutes)
    const totalMinutes = workSessions.length * 25;

    // Best day
    const dayCounts = {};
    workSessions.forEach(s => {
      dayCounts[s.date] = (dayCounts[s.date] || 0) + 1;
    });
    const bestDayCount = Math.max(0, ...Object.values(dayCounts));

    // Completion rate (tasks completed vs created today)
    const todayTasks    = tasks.filter(t => {
      const created = new Date(t.createdAt).toDateString();
      return created === todayStr;
    });
    const completedToday = todayTasks.filter(t => t.completed).length;
    const completionRate = todayTasks.length > 0
      ? Math.round((completedToday / todayTasks.length) * 100)
      : 0;

    // Weekly total
    const weekTotal = last7.reduce((sum, d) => sum + d.count, 0);

    // Max for chart scaling
    const maxCount = Math.max(1, ...last7.map(d => d.count));

    return {
      todaySessions,
      last7,
      streak,
      totalMinutes,
      bestDayCount,
      completionRate,
      weekTotal,
      maxCount,
      totalSessions: workSessions.length,
    };
  }, [sessions, tasks]);

  return (
    <AppContext.Provider value={{
      githubData, setGithubData,
      weatherData, setWeatherData,
      tasks, addTask, toggleTask, deleteTask,
      sessions, logSession,
      todaySessions: analytics.todaySessions,
      analytics,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);