import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

function ClimateInsights({ climate }) {
  if (!climate?.daily) {
    return null;
  }

  const {
    time,
    temperature_2m_mean,
    temperature_2m_max,
    temperature_2m_min,
    precipitation_sum,
  } = climate.daily;

  // The archive API lags a few days behind today, so the most recent days come
  // back as null. Drop incomplete days instead of treating null as 0, which
  // would drag averages down and draw false dips on the chart.
  const days = time
    .map((date, index) => ({
      // Add a time so the date is read as local, not UTC (avoids off-by-one
      // labels in timezones behind UTC).
      date: new Date(`${date}T00:00`),
      average: temperature_2m_mean[index],
      maximum: temperature_2m_max[index],
      minimum: temperature_2m_min[index],
      rainfall: precipitation_sum[index],
    }))
    .filter((day) =>
      [day.average, day.maximum, day.minimum, day.rainfall].every(
        (value) => value !== null && value !== undefined,
      ),
    );

  if (days.length === 0) {
    return null;
  }

  const formatDay = (date) =>
    date.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const chartData = days.map((day) => ({
    date: formatDay(day.date),
    average: Math.round(day.average),
    maximum: Math.round(day.maximum),
    minimum: Math.round(day.minimum),
    rainfall: day.rainfall,
  }));

  const dateRange = `${formatDay(days[0].date)} – ${formatDay(
    days[days.length - 1].date,
  )}`;

  const averageTemperature =
    days.reduce((sum, day) => sum + day.average, 0) / days.length;

  const totalRainfall = days.reduce((sum, day) => sum + day.rainfall, 0);

  const hottest = Math.max(...days.map((day) => day.maximum));

  return (
    <section className="card climate-card">
      <div className="card-header">
        <div>
          <span className="eyebrow">CLIMATE INSIGHTS</span>

          <h2>Recent Weather Trend</h2>
        </div>

        <span className="chart-unit">{dateRange}</span>
      </div>

      <div className="climate-summary">
        <div>
          <span>Avg Temperature</span>

          <strong>{averageTemperature.toFixed(1)}°C</strong>
        </div>

        <div>
          <span>Total Rainfall</span>

          <strong>{totalRainfall.toFixed(1)} mm</strong>
        </div>

        <div>
          <span>Highest Temperature</span>

          <strong>{hottest.toFixed(1)}°C</strong>
        </div>
      </div>

      <div className="climate-chart">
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
              dataKey="date"
              interval={6}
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

            <Line
              type="monotone"
              dataKey="average"
              name="Average °C"
              stroke="#16825d"
              strokeWidth={2}
              dot={false}
            />

            <Line
              type="monotone"
              dataKey="maximum"
              name="Maximum °C"
              stroke="#d88935"
              strokeWidth={1.5}
              dot={false}
            />

            <Line
              type="monotone"
              dataKey="minimum"
              name="Minimum °C"
              stroke="#258fca"
              strokeWidth={1.5}
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default ClimateInsights;
