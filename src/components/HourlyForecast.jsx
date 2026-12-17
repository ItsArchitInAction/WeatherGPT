import {
  getWeatherDescription,
  getWeatherIcon,
} from "../services/weatherUtils";

function HourlyForecast({ weather }) {
  if (!weather?.hourly) {
    return null;
  }

  const { time, temperature_2m, precipitation_probability, weather_code } =
    weather.hourly;
  const next24Hours = time.slice(0, 24);
  return (
    <section className="card hourly-card">
      <div className="card-header">
        <div>
          <span className="eyebrow">HOURLY FORECAST</span>

          <h2>Next 24 Hours</h2>
        </div>

        <span className="chart-unit">Updated automatically</span>
      </div>

      <div className="hourly-scroll">
        {next24Hours.map((hour, index) => {
          const date = new Date(hour);

          const hourLabel = date.toLocaleTimeString("en-US", {
            hour: "numeric",
          });

          return (
            <div className="hour-item" key={hour}>
              <span className="hour-time">
                {index === 0 ? "Now" : hourLabel}
              </span>

              <span className="hour-icon">
                {getWeatherIcon(weather_code[index])}
              </span>

              <strong>{Math.round(temperature_2m[index])}°</strong>

              <span className="hour-rain">
                💧 {precipitation_probability[index]}%
              </span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default HourlyForecast;
