import { useState, useCallback } from 'react';

export function useWeather() {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const fetchWeather = useCallback(async (city) => {
    if (!city) return;
    setLoading(true);
    setError(null);

    const apiKey = import.meta.env.VITE_WEATHER_API_KEY;

    try {
      const res  = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${apiKey}&units=metric`
      );
      const data = await res.json();

      if (!res.ok) throw new Error(data.message || 'City not found');

      setWeather({
        city:        data.name,
        temp:        data.main.temp,
        feelsLike:   data.main.feels_like,
        humidity:    data.main.humidity,
        description: data.weather[0].description,
        windSpeed:   data.wind.speed,
        icon:        data.weather[0].icon,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { weather, loading, error, fetchWeather };
}