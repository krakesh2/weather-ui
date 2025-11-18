import { useState, useEffect } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [unit, setUnit] = useState("C");
  const [search, setSearch] = useState();
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const API_KEY = "268a8e5bdfe2c8956ad80e2fe76b1e15"; // Your key (valid!)

  const BASE_URL = "https://api.openweathermap.org/data/2.5";

  // Helpers
  const toF = (c) => ((c * 9) / 5 + 32).toFixed(1);
  const display = (c) => (unit === "C" ? c.toFixed(1) : toF(c));

  // Fetch ANY city worldwide
  const fetchWeather = async (city) => {
    setLoading(true);
    setError("");

    try {
      // 1. Current weather (works for 200,000+ cities)
      const curRes = await axios.get(`${BASE_URL}/weather`, {
        params: { q: city, appid: API_KEY, units: "metric" },
      });

      // 2. 5-day forecast (works for 200,000+ cities)
      const foreRes = await axios.get(`${BASE_URL}/forecast`, {
        params: { q: city, appid: API_KEY, units: "metric" },
      });

      setWeather(curRes.data);

      // Group forecast by day (pick highest temp & lowest temp)
      const dailyTemps = {};
      foreRes.data.list.forEach((item) => {
        const date = item.dt_txt.split(" ")[0];
        if (!dailyTemps[date]) {
          dailyTemps[date] = { max: -Infinity, min: Infinity, condition: item.weather[0].main };
        }
        dailyTemps[date].max = Math.max(dailyTemps[date].max, item.main.temp);
        dailyTemps[date].min = Math.min(dailyTemps[date].min, item.main.temp);
      });

      const dailyForecast = Object.entries(dailyTemps)
        .slice(0, 5)
        .map(([date, data]) => ({
          date,
          ...data,
          dayName: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
        }));

      setForecast(dailyForecast);
    } catch (err) {
      setError(err.response?.data?.message === "city not found" ? "City not found" : "Error fetching weather");
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWeather(search);
  }, []);

  if (loading) {
    return (
      <div className="app">
        <div className="container">
          <div className="loading">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <div className="container">
        {/* Search */}
        <div className="search-bar">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Any city in the world..."
            onKeyDown={(e) => e.key === "Enter" && fetchWeather(search)}
          />
          <button onClick={() => fetchWeather(search)}>GO</button>
        </div>

        {error && <div className="error">{error}</div>}

        {/* Current Weather */}
        {weather && (
          <div className="current-weather">
            <div className="temp-section">
              <h2>{weather.name}</h2>
              <div className="temp">
                <span className="condition-icon">
                  {weather.weather[0].main === "Clear" ? "☀️" :
                   weather.weather[0].main === "Clouds" ? "☁️" :
                   weather.weather[0].main === "Rain" ? "🌧️" :
                   weather.weather[0].main === "Snow" ? "❄️" : "🌫️"}
                </span>
                <span className="temp-value">{display(weather.main.temp)}°</span>
              </div>
              <p className="condition">{weather.weather[0].description}</p>
            </div>

            <div className="details">
              <div className="feels-like">
                Feels like <strong>{display(weather.main.feels_like)}°{unit}</strong>
              </div>
              <div className="detail-item">
                <span>↑ {display(weather.main.temp_max)}°</span>
                <span className="label">High</span>
              </div>
              <div className="detail-item">
                <span>↓ {display(weather.main.temp_min)}°</span>
                <span className="label">Low</span>
              </div>
              <div className="detail-item">
                <span>💧 {weather.main.humidity}%</span>
                <span className="label">Humidity</span>
              </div>
              <div className="detail-item">
                <span>💨 {(weather.wind.speed * 3.6).toFixed(1)} kph</span>
                <span className="label">Wind</span>
              </div>
              <div className="detail-item">
                <span>📍 {weather.main.pressure} hPa</span>
                <span className="label">Pressure</span>
              </div>
            </div>

            <div className="unit-toggle">
              <button className={unit === "C" ? "active" : ""} onClick={() => setUnit("C")}>°C</button>
              <button className={unit === "F" ? "active" : ""} onClick={() => setUnit("F")}>°F</button>
            </div>
          </div>
        )}

        {/* 5-Day Forecast */}
        {forecast.length > 0 && (
          <div className="forecast">
            <h3>Extended Forecast</h3>
            <div className="forecast-grid">
              {forecast.map((day, idx) => (
                <div key={idx} className="forecast-day">
                  <div className="day-name">{day.dayName}</div>
                  <div className="sun-icon">☀️</div>
                  <div className="forecast-condition">{day.condition}</div>
                  <div className="forecast-temps">
                    {display(day.max)}° / {display(day.min)}°
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;