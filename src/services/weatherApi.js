const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

export async function searchLocation(query) {
  if (!query.trim()) {
    return [];
  }

  const url =
    `${GEOCODING_URL}?name=${encodeURIComponent(query)}` +
    `&count=8&language=en&format=json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Location search failed");
  }

  const data = await response.json();

  return data.results || [];
}

export async function getWeather(latitude, longitude) {
  const params = new URLSearchParams({
    latitude,
    longitude,

    current: [
      "temperature_2m",
      "relative_humidity_2m",
      "apparent_temperature",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
      "wind_direction_10m",
      "visibility",
      "is_day",
    ].join(","),

    hourly: [
      "temperature_2m",
      "precipitation_probability",
      "precipitation",
      "weather_code",
      "wind_speed_10m",
      "relative_humidity_2m",
    ].join(","),

    daily: [
      "weather_code",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_probability_max",
      "precipitation_sum",
      "wind_speed_10m_max",
      "sunrise",
      "sunset",
    ].join(","),

    forecast_days: "7",

    forecast_hours: "168",

    timezone: "auto",

    temperature_unit: "celsius",

    wind_speed_unit: "kmh",

    precipitation_unit: "mm",
  });

  const response = await fetch(`${WEATHER_URL}?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Weather request failed");
  }

  return await response.json();
}

export async function getHistoricalWeather(
  latitude,
  longitude,
  startDate,
  endDate,
) {
  const params = new URLSearchParams({
    latitude,
    longitude,

    start_date: startDate,
    end_date: endDate,

    daily: [
      "temperature_2m_mean",
      "temperature_2m_max",
      "temperature_2m_min",
      "precipitation_sum",
    ].join(","),

    timezone: "auto",
    temperature_unit: "celsius",
    precipitation_unit: "mm",
  });

  const response = await fetch(
    `https://archive-api.open-meteo.com/v1/archive?${params.toString()}`,
  );

  if (!response.ok) {
    throw new Error("Historical weather request failed");
  }

  return await response.json();
}
