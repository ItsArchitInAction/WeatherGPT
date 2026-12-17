export function getWeatherDescription(code) {
  const descriptions = {
    0: "Clear Sky",

    1: "Mainly Clear",
    2: "Partly Cloudy",
    3: "Overcast",

    45: "Fog",
    48: "Depositing Rime Fog",

    51: "Light Drizzle",
    53: "Moderate Drizzle",
    55: "Dense Drizzle",

    56: "Light Freezing Drizzle",
    57: "Dense Freezing Drizzle",

    61: "Slight Rain",
    63: "Moderate Rain",
    65: "Heavy Rain",

    66: "Light Freezing Rain",
    67: "Heavy Freezing Rain",

    71: "Slight Snow",
    73: "Moderate Snow",
    75: "Heavy Snow",

    77: "Snow Grains",

    80: "Slight Rain Showers",
    81: "Moderate Rain Showers",
    82: "Violent Rain Showers",

    85: "Slight Snow Showers",
    86: "Heavy Snow Showers",

    95: "Thunderstorm",
    96: "Thunderstorm with Hail",
    99: "Thunderstorm with Heavy Hail",
  };

  return descriptions[code] || "Unknown Conditions";
}

export function getWeatherIcon(code) {
  if (code === 0) {
    return "☀️";
  }

  if ([1, 2].includes(code)) {
    return "🌤️";
  }

  if (code === 3) {
    return "☁️";
  }

  if ([45, 48].includes(code)) {
    return "🌫️";
  }

  if (code >= 51 && code <= 67) {
    return "🌧️";
  }

  if (code >= 71 && code <= 86) {
    return "🌨️";
  }

  if (code >= 95) {
    return "⛈️";
  }

  return "🌤️";
}

// Open-Meteo returns times as local-to-the-location strings without an offset
// (e.g. "2026-12-09T14:30"). Parsing them with `new Date()` and reading the
// hour back gives the hour *at the searched location*, which is what we want.
export function getGreeting(localTime) {
  let hour = localTime ? new Date(localTime).getHours() : NaN;

  if (Number.isNaN(hour)) {
    hour = new Date().getHours();
  }

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 17) {
    return "Good afternoon";
  }

  return "Good evening";
}

export function formatLocalTime(localTime) {
  const date = new Date(localTime);

  if (!localTime || Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
}
