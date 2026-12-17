import { useEffect, useState } from "react";

import HourlyForecast from "./components/HourlyForecast";

import HourlyWeatherChart from "./components/HourlyWeatherChart";

import RiskPanel from "./components/RiskPanel";

import { answerWeatherQuery } from "./services/queryEngine";

import AlertCenter from "./components/AlertCenter";

import {
  getCurrentSummary,
  getRainRisk,
  getRainWindow,
  getWeatherInsight,
} from "./services/weatherIntelligence";

import {
  searchLocation,
  getWeather,
  getHistoricalWeather,
} from "./services/weatherApi";

import {
  getWeatherDescription,
  getWeatherIcon,
  getGreeting,
  formatLocalTime,
} from "./services/weatherUtils";

import {
  CloudSun,
  MapPin,
  Search,
  Bell,
  Droplets,
  Wind,
  Eye,
  Umbrella,
  Send,
  Bot,
  User,
  Menu,
  Sun,
  CloudRain,
  Cloud,
} from "lucide-react";

import WeatherMap from "./components/WeatherMap";

import ClimateInsights from "./components/ClimateInsights";

import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      type: "bot",
      text: "Hello! I'm WeatherGPT. Ask me anything about weather, forecasts, alerts, or climate.",
    },
  ]);

  const [location, setLocation] = useState({
    name: "Pune",
    country: "India",
    latitude: 18.5204,
    longitude: 73.8567,
  });

  const [weather, setWeather] = useState(null);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [climate, setClimate] = useState(null);

  const [climateLoading, setClimateLoading] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  const [searchResults, setSearchResults] = useState([]);

  const [activeSection, setActiveSection] = useState("dashboard");

  useEffect(() => {
    loadWeather(location.latitude, location.longitude);
  }, [location.latitude, location.longitude]);

  useEffect(() => {
    loadClimate(location.latitude, location.longitude);
  }, [location.latitude, location.longitude]);

  function navigateToSection(sectionId) {
    setActiveSection(sectionId);
    if (sectionId === "dashboard") {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
      return;
    }

    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  }

  async function loadWeather(latitude, longitude) {
    try {
      setLoading(true);
      setError("");

      const data = await getWeather(latitude, longitude);

      setWeather(data);
    } catch (err) {
      console.error(err);

      setError("Unable to load weather data.");
    } finally {
      setLoading(false);
    }
  }

  async function loadClimate(latitude, longitude) {
    try {
      setClimateLoading(true);

      const end = new Date();

      const start = new Date();

      start.setDate(start.getDate() - 30);

      const formatDate = (date) => date.toISOString().split("T")[0];

      const data = await getHistoricalWeather(
        latitude,
        longitude,
        formatDate(start),
        formatDate(end),
      );

      setClimate(data);
    } catch (err) {
      console.error(err);
    } finally {
      setClimateLoading(false);
    }
  }

  async function handleSearch(event) {
    const value = event.target.value;

    setSearchQuery(value);

    if (value.length < 2) {
      setSearchResults([]);

      return;
    }

    try {
      const results = await searchLocation(value);

      setSearchResults(results);
    } catch (err) {
      console.error(err);
    }
  }

  function selectLocation(place) {
    setLocation({
      name: place.name,
      country: place.country,
      latitude: place.latitude,
      longitude: place.longitude,
    });

    setSearchQuery("");

    setSearchResults([]);
  }

  const sendMessage = async () => {
    if (!message.trim()) return;

    const question = message;
    setMessage("");
    setMessages((prev) => [...prev, { type: "user", text: question }]);

    const text = await getWeatherResponse(question);
    setMessages((prev) => [...prev, { type: "bot", text }]);
  };

  async function getWeatherResponse(question) {
    if (!weather) return answerWeatherQuery(question, weather, location);

    // send 48 hours, not all 168, to keep cost down
    const hourly = Object.fromEntries(
      Object.entries(weather.hourly).map(([key, values]) => [
        key,
        values.slice(0, 48),
      ]),
    );

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          context: {
            location,
            current: weather.current,
            hourly,
            daily: weather.daily,
          },
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
      return data.text;
    } catch (err) {
      console.error(err);
      // fall back to the rule-based engine
      const fallback = answerWeatherQuery(question, weather, location);
      return `Gemini error: ${err.message}\n\n${fallback}`;
    }
  }

  return (
    <div className="app">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="logo">
          <div className="logo-icon">
            <CloudSun size={24} />
          </div>
          <div>
            <h2>WeatherGPT</h2>
            <span>Weather Intelligence</span>
          </div>
        </div>

        <nav>
          <button
            className={`nav-item ${activeSection === "dashboard" ? "active" : ""}`}
            onClick={() => navigateToSection("dashboard")}
          >
            <CloudSun size={20} />
            Dashboard
          </button>

          <button
            className={`nav-item ${activeSection === "chat" ? "active" : ""}`}
            onClick={() => navigateToSection("chat")}
          >
            <Bot size={20} />
            Ask WeatherGPT
          </button>

          <button
            className={`nav-item ${activeSection === "forecast" ? "active" : ""}`}
            onClick={() => navigateToSection("forecast")}
          >
            <CloudRain size={20} />
            Forecast
          </button>

          <button
            className={`nav-item ${activeSection === "alerts" ? "active" : ""}`}
            onClick={() => navigateToSection("alerts")}
          >
            <Bell size={20} />
            Weather Alerts
          </button>

          <button
            className={`nav-item ${activeSection === "map" ? "active" : ""}`}
            onClick={() => navigateToSection("map")}
          >
            <MapPin size={20} />
            Weather Map
          </button>

          <button
            className={`nav-item ${activeSection === "climate" ? "active" : ""}`}
            onClick={() => navigateToSection("climate")}
          >
            <Cloud size={20} />
            Climate Insights
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="status-dot"></div>
          <div>
            <strong>Weather services</strong>
            <span>Prototype mode</span>
          </div>
        </div>
      </aside>

      {/* MAIN */}
      <main className="main">
        {/* HEADER */}
        <header className="header">
          <div className="mobile-menu">
            <Menu />
          </div>

          <div className="location">
            <MapPin size={18} />
            <div>
              <span>Current Location</span>
              <strong>
                {location.name}, {location.country}
              </strong>
            </div>
          </div>

          <div className="header-actions">
            <div className="search-container">
              <div className="search-box">
                <Search size={18} />

                <input
                  value={searchQuery}
                  onChange={handleSearch}
                  placeholder="Search location..."
                />
              </div>

              {searchResults.length > 0 && (
                <div className="search-results">
                  {searchResults.map((place) => (
                    <button
                      key={`${place.id}-${place.latitude}`}
                      onClick={() => selectLocation(place)}
                    >
                      <MapPin size={15} />

                      <div>
                        <strong>{place.name}</strong>

                        <span>
                          {place.admin1 ? `${place.admin1}, ` : ""}
                          {place.country}
                        </span>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </header>

        {/* CONTENT */}
        <div className="content">
          <div className="welcome">
            <div>
              <span className="eyebrow">AI WEATHER INTELLIGENCE</span>
              <h1>{getGreeting(weather?.current?.time)} 👋</h1>
              <p>
                Here's what's happening with the weather in {location.name}{" "}
                today.
              </p>
            </div>

            <div className="updated">
              {weather
                ? `Updated ${formatLocalTime(weather.current.time)}, ${location.name} time`
                : "Updating…"}
            </div>
          </div>

          {error && <div className="error-message">{error}</div>}

          {/* WEATHER HERO */}
          <section className="weather-hero">
            <div className="hero-left">
              <div className="weather-icon-large">
                <CloudSun size={72} />
              </div>

              <div className="temperature">
                {weather ? Math.round(weather.current.temperature_2m) : "--"}
                <span>°C</span>
              </div>

              <h2>
                {weather
                  ? getWeatherDescription(weather.current.weather_code)
                  : "Loading weather..."}
              </h2>

              <p>
                Feels like{" "}
                <strong>
                  {weather
                    ? `${Math.round(weather.current.apparent_temperature)}°C `
                    : "--"}
                </strong>
              </p>
            </div>

            <div className="hero-location">
              <MapPin size={18} />
              {location.name}, {location.country}
            </div>
          </section>

          {/* STATS */}
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">
                <Droplets />
              </div>
              <div>
                <span>Humidity</span>
                <strong>{weather?.current?.relative_humidity_2m}%</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <Wind />
              </div>
              <div>
                <span>Wind Speed</span>
                <strong>
                  {weather
                    ? `${Math.round(weather.current.wind_speed_10m)} km/h`
                    : "--"}
                </strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <Eye />
              </div>
              <div>
                <span>Visibility</span>
                <strong>
                  {weather
                    ? `${(weather.current.visibility / 1000).toFixed(1)} km`
                    : "--"}
                </strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">
                <Umbrella />
              </div>
              <div>
                <span>Rain Probability</span>
                <strong>
                  {weather
                    ? `${weather.daily.precipitation_probability_max[0]}%`
                    : "--"}
                </strong>
              </div>
            </div>
          </div>

          <div id="dashboard" className="dashboard-grid">
            {/* FORECAST */}
            <section id="forecast" className="card forecast-card">
              <div className="card-header">
                <div>
                  <span className="eyebrow">FORECAST</span>
                  <h2>7-Day Weather</h2>
                </div>

                <button className="text-button">View details →</button>
              </div>

              {weather && (
                <section className="card intelligence-card">
                  <div className="intelligence-title">
                    <div className="bot-avatar">🤖</div>

                    <div>
                      <span className="eyebrow">WEATHERGPT INTELLIGENCE</span>

                      <h2>What you should know</h2>
                    </div>
                  </div>

                  <div className="intelligence-content">
                    <div className="insight-item">
                      <span>🌧️</span>

                      <div>
                        <strong>Precipitation Risk</strong>

                        <p>
                          {getRainRisk(weather).level} —{" "}
                          {getRainRisk(weather).value}% maximum probability in
                          the forecast window.
                        </p>
                      </div>
                    </div>

                    <div className="insight-item">
                      <span>🌡️</span>

                      <div>
                        <strong>Temperature</strong>

                        <p>
                          Currently {Math.round(weather.current.temperature_2m)}{" "}
                          °C with a feels-like temperature of{" "}
                          {Math.round(weather.current.apparent_temperature)}°C.
                        </p>
                      </div>
                    </div>

                    <div className="insight-item">
                      <span>💨</span>

                      <div>
                        <strong>Wind</strong>

                        <p>
                          Wind speed is{" "}
                          {Math.round(weather.current.wind_speed_10m)} km/h.
                        </p>
                      </div>
                    </div>
                  </div>
                </section>
              )}

              <div className="feature-grid">
                <section className="card map-card">
                  <div className="card-header">
                    <div>
                      <span className="eyebrow">WEATHER MAP</span>
                      <h2>Weather Activity</h2>
                    </div>

                    <span className="map-status">Forecast-based view</span>
                  </div>

                  <div id="map">
                    <WeatherMap
                      location={[location.latitude, location.longitude]}
                      weather={weather}
                    />
                  </div>
                </section>

                <section className="card climate-card">
                  {climateLoading ? (
                    <div className="loading-card">
                      Loading historical climate data...
                    </div>
                  ) : (
                    <div id="climate">
                      <ClimateInsights climate={climate} />
                    </div>
                  )}
                </section>
              </div>

              <div className="forecast-list">
                {weather?.daily?.time.map((date, index) => {
                  const weatherCode = weather.daily.weather_code[index];

                  const dayName =
                    index === 0
                      ? "Today"
                      : new Date(date).toLocaleDateString("en-US", {
                          weekday: "short",
                        });

                  return (
                    <div className="forecast-day" key={date}>
                      <span className="day">{dayName}</span>

                      <div className="forecast-icon">
                        {getWeatherIcon(weatherCode)}
                      </div>

                      <div className="temps">
                        <strong>
                          {Math.round(weather.daily.temperature_2m_max[index])}°
                        </strong>

                        <span>
                          {Math.round(weather.daily.temperature_2m_min[index])}°
                        </span>
                      </div>

                      <span className="rain">
                        💧 {weather.daily.precipitation_probability_max[index]}%
                      </span>
                    </div>
                  );
                })}
              </div>

              {weather && (
                <>
                  <HourlyForecast weather={weather} />
                  <HourlyWeatherChart weather={weather} />
                  <RiskPanel weather={weather} />
                  <div id="alerts">
                    <AlertCenter weather={weather} />
                  </div>
                </>
              )}
            </section>

            {/* ALERT */}
            <section className="card alert-card">
              {(() => {
                const rainWindow = weather ? getRainWindow(weather) : null;

                return (
                  <>
                    <div className="alert-header">
                      <div className="alert-symbol">
                        {rainWindow && !rainWindow.hasRain ? "✅" : "⚠️"}
                      </div>

                      <div>
                        <span className="eyebrow">WEATHER ALERT</span>
                        <h2>Rainfall Advisory</h2>
                      </div>
                    </div>

                    {!rainWindow ? (
                      <p>Loading the rainfall outlook for {location.name}…</p>
                    ) : rainWindow.hasRain ? (
                      <>
                        <p>
                          Rain is likely in {location.name} over the next 24
                          hours, with a peak chance of {rainWindow.peak}%
                          {rainWindow.totalMm > 0
                            ? ` and about ${rainWindow.totalMm} mm expected`
                            : ""}
                          .
                        </p>

                        <div className="alert-time">
                          <strong>Expected</strong>
                          <span>
                            {rainWindow.from} – {rainWindow.to}
                          </span>
                        </div>
                      </>
                    ) : (
                      <>
                        <p>
                          No significant rain is expected in {location.name}{" "}
                          over the next 24 hours.
                        </p>

                        <div className="alert-time">
                          <strong>Highest chance</strong>
                          <span>{rainWindow.peak}%</span>
                        </div>
                      </>
                    )}

                    <button
                      className="alert-button"
                      onClick={() => navigateToSection("alerts")}
                    >
                      View alert details
                    </button>
                  </>
                );
              })()}
            </section>
          </div>

          {/* WEATHERGPT */}
          <section id="chat" className="chat-section">
            <div className="chat-header">
              <div className="bot-avatar">
                <Bot size={22} />
              </div>

              <div>
                <h2>Ask WeatherGPT</h2>
                <p>Understand weather using natural language</p>
              </div>

              <span className="online">
                <span></span> Online
              </span>
            </div>

            <div className="chat-messages">
              {messages.map((msg, index) => (
                <div key={index} className={`message ${msg.type}`}>
                  <div className="message-avatar">
                    {msg.type === "bot" ? (
                      <Bot size={17} />
                    ) : (
                      <User size={17} />
                    )}
                  </div>

                  <div className="message-bubble">{msg.text}</div>
                </div>
              ))}
            </div>

            <div className="suggestions">
              <button onClick={() => setMessage("Will it rain today?")}>
                🌧️ Rain today?
              </button>

              <button onClick={() => setMessage("What's tomorrow's weather?")}>
                📅 Tomorrow
              </button>

              <button onClick={() => setMessage("Is it good for travelling?")}>
                🚗 Travel conditions
              </button>

              <button onClick={() => setMessage("How strong is the wind?")}>
                💨 Wind
              </button>

              <button onClick={() => setMessage("What's the humidity?")}>
                💧 Humidity
              </button>
            </div>

            <div className="chat-input">
              <input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") sendMessage();
                }}
                placeholder="Ask WeatherGPT anything..."
              />

              <button onClick={sendMessage}>
                <Send size={19} />
              </button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
export default App;
