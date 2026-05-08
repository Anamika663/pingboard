import { useEffect } from 'react';
import { useWeather } from '../hooks/useWeather'; 
import { useApp } from '../context/AppContext';

const DEFAULT_CITY = localStorage.getItem('pingboard-default-city') || 'Indore';

export default function WeatherCard() {
  const { weather, loading, error, fetchWeather } = useWeather();
  const { setWeatherData } = useApp();

  // Auto-fetch on mount
  useEffect(() => {
    fetchWeather(DEFAULT_CITY);
  }, []); // eslint-disable-line

  // Sync to AppContex
  useEffect(() => {
    if (weather) setWeatherData(weather);
  }, [weather]); // eslint-disable-line

  const handleSearch = (city) => {
    if (city) {
      localStorage.setItem('pingboard-default-city', city);
      fetchWeather(city);
    }
  };

  // ── Skeleton ──────────────────────────────────────────────────────────────
  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ height: '80px', borderRadius: '10px', background: 'var(--stat-bg)', animation: 'pulse 1.5s infinite' }} />
        <div style={{ display: 'flex', gap: '8px' }}>
          {[...Array(3)].map((_, i) => (
            <div key={i} style={{ flex: 1, height: '60px', borderRadius: '8px', background: 'var(--stat-bg)', animation: 'pulse 1.5s infinite', animationDelay: `${i * 0.1}s` }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* City search */}
      <CitySearch defaultValue={DEFAULT_CITY} onSearch={handleSearch} />

      {error && (
        <div style={{
          padding: '10px 14px', borderRadius: '10px',
          background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)',
          color: '#fca5a5', fontSize: '13px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <span>⚠️ {error}</span>
          <button
            onClick={() => fetchWeather(DEFAULT_CITY)}
            style={{
              background: 'rgba(239,68,68,0.2)', border: 'none', borderRadius: '6px',
              color: '#fca5a5', padding: '4px 10px', cursor: 'pointer', fontSize: '12px',
              fontFamily: 'Outfit, sans-serif',
            }}
          >
            Retry
          </button>
        </div>
      )}

      {weather && (
        <>
          {/* Main temp display */}
          <div style={{
            padding: '16px', borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))',
            border: '1px solid rgba(99,102,241,0.2)',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          }}>
            <div>
              <p style={{ margin: 0, color: 'var(--text-primary)', fontSize: '42px', fontWeight: 700, lineHeight: 1 }}>
                {Math.round(weather.temp)}°
              </p>
              <p style={{ margin: '4px 0 0', color: 'var(--text-muted)', fontSize: '14px', textTransform: 'capitalize' }}>
                {weather.description}
              </p>
              <p style={{ margin: '4px 0 0', color: '#a5b4fc', fontSize: '13px', fontWeight: 500 }}>
                📍 {weather.city}
              </p>
            </div>
            <WeatherIcon description={weather.description} />
          </div>

          {/* Stats */}
          <div style={{ display: 'flex', gap: '8px' }}>
            {[
              { icon: '🌡', label: 'Feels like', value: `${Math.round(weather.feelsLike)}°` },
              { icon: '💧', label: 'Humidity', value: `${weather.humidity}%` },
              { icon: '💨', label: 'Wind', value: `${Math.round(weather.windSpeed)} m/s` },
            ].map(({ icon, label, value }) => (
              <div key={label} style={{
                flex: 1, padding: '10px 8px', borderRadius: '10px',
                background: 'var(--stat-bg)', border: '1px solid var(--card-border)',
                textAlign: 'center',
              }}>
                <p style={{ margin: 0, fontSize: '18px' }}>{icon}</p>
                <p style={{ margin: '4px 0 0', color: 'var(--text-primary)', fontWeight: 600, fontSize: '14px' }}>
                  {value}
                </p>
                <p style={{ margin: '2px 0 0', color: 'var(--text-muted)', fontSize: '10px' }}>{label}</p>
              </div>
            ))}
          </div>
        </>
      )}

      {!weather && !loading && !error && (
        <div style={{ textAlign: 'center', padding: '24px', color: 'var(--text-muted)' }}>
          <span style={{ fontSize: '36px' }}>⛅</span>
          <p style={{ margin: '8px 0 0', fontSize: '13px' }}>Search a city above</p>
        </div>
      )}
    </div>
  );
}

function CitySearch({ defaultValue, onSearch }) {
  const handleKey = (e) => {
    if (e.key === 'Enter') onSearch(e.target.value.trim());
  };
  return (
    <div style={{ display: 'flex', gap: '8px' }}>
      <input
        defaultValue={defaultValue}
        onKeyDown={handleKey}
        placeholder="City name…"
        id="weather-input"
        style={{
          flex: 1, padding: '8px 12px', borderRadius: '8px',
          border: '1px solid var(--card-border)', background: 'var(--input-bg)',
          color: 'var(--text-primary)', fontSize: '13px', outline: 'none',
          fontFamily: 'Outfit, sans-serif',
        }}
      />
      <button
        onClick={() => onSearch(document.getElementById('weather-input').value.trim())}
        style={{
          padding: '8px 14px', borderRadius: '8px', border: 'none',
          background: 'linear-gradient(135deg, #06b6d4, #3b82f6)',
          color: '#fff', cursor: 'pointer', fontSize: '13px',
          fontFamily: 'Outfit, sans-serif',
        }}
      >
        Go
      </button>
    </div>
  );
}

function WeatherIcon({ description = '' }) {
  const d = description.toLowerCase();
  let icon = '🌤';
  if (d.includes('clear') || d.includes('sunny')) icon = '☀️';
  else if (d.includes('rain') || d.includes('drizzle')) icon = '🌧';
  else if (d.includes('storm') || d.includes('thunder')) icon = '⛈';
  else if (d.includes('snow')) icon = '❄️';
  else if (d.includes('cloud')) icon = '☁️';
  else if (d.includes('mist') || d.includes('fog') || d.includes('haze')) icon = '🌫';
  return <span style={{ fontSize: '56px' }}>{icon}</span>;
}