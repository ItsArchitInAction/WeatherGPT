import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

function HourlyWeatherChart({ weather }) {
  if (!weather?.hourly) {
    return null;
  }

  const { time, temperature_2m, precipitation_probability, wind_speed_10m } =
    weather.hourly;

  const chartData = time.slice(0, 24).map((hour, index) => {
    const date = new Date(hour);

    return {
      time: date.toLocaleTimeString("en-US", {
        hour: "numeric",
      }),

      temperature: Math.round(temperature_2m[index]),

      rain: precipitation_probability[index],

      wind: Math.round(wind_speed_10m[index]),
    };
  });

  return (
    <section className="card hourly-chart-card">
      <div className="card-header">
        <div>
          <span className="eyebrow">WEATHER ANALYTICS</span>

          <h2>Next 24 Hours</h2>
        </div>

        <span className="chart-unit">Temperature / Rain / Wind</span>
      </div>

      <div className="weather-chart">
        <ResponsiveContainer width="100%" height={280}>
          <LineChart
            data={chartData}
            margin={{
              top: 10,
              right: 15,
              left: -10,
              bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} />

            <XAxis
              dataKey="time"
              interval={2}
              tick={{
                fontSize: 9,
              }}
            />

            <YAxis
              tick={{
                fontSize: 9,
              }}
            />

            <Tooltip />

            <Legend
              wrapperStyle={{
                fontSize: "10px",
              }}
            />

            <Line
              type="monotone"
              dataKey="temperature"
              name="Temperature °C"
              stroke="#16825d"
              strokeWidth={2}
              dot={false}
            />

            <Line
              type="monotone"
              dataKey="rain"
              name="Rain Probability %"
              stroke="#258fca"
              strokeWidth={2}
              dot={false}
            />

            <Line
              type="monotone"
              dataKey="wind"
              name="Wind km/h"
              stroke="#8a6bbd"
              strokeWidth={2}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default HourlyWeatherChart;
