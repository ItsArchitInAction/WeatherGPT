import { getWeatherDescription, formatLocalTime } from "./weatherUtils";

export function getCurrentSummary(weather) {
  const current = weather.current;

  return {
    temperature: Math.round(current.temperature_2m),

    feelsLike: Math.round(current.apparent_temperature),

    humidity: current.relative_humidity_2m,

    wind: Math.round(current.wind_speed_10m),

    visibility: (current.visibility / 1000).toFixed(1),

    rainfall: current.precipitation,

    condition: getWeatherDescription(current.weather_code),
  };
}

export function getRainRisk(weather) {
  const probabilities =
    weather.hourly?.precipitation_probability?.slice(0, 24) || [];

  if (!probabilities.length) {
    return {
      level: "Unknown",
      value: 0,
      description: "Rainfall information is unavailable.",
    };
  }

  const max = Math.max(...probabilities);

  if (max >= 80) {
    return {
      level: "Very High",
      value: max,
      description: "Very high probability of precipitation today.",
    };
  }

  if (max >= 60) {
    return {
      level: "High",
      value: max,
      description: "High probability of precipitation today.",
    };
  }

  if (max >= 40) {
    return {
      level: "Moderate",
      value: max,
      description: "Moderate probability of precipitation today.",
    };
  }

  return {
    level: "Low",
    value: max,
    description: "Low probability of precipitation today.",
  };
}
/*
  Finds the most significant rain period in the next `hoursAhead` hours.

  - "Now" comes from weather.current.time, which is in the same local-to-the-
    location format as hourly.time, so plain string comparison is safe and does
    not depend on the browser's timezone.
  - A "rain period" is the unbroken run of hours around the peak whose
    precipitation probability is at or above `threshold`.
*/
export function getRainWindow(weather, hoursAhead = 24, threshold = 60) {
  const times = weather?.hourly?.time;
  const probabilities = weather?.hourly?.precipitation_probability;

  if (!times?.length || !probabilities?.length) {
    return null;
  }

  const nowHour = weather.current?.time
    ? weather.current.time.slice(0, 13) + ":00"
    : times[0];

  let start = times.findIndex((time) => time >= nowHour);

  if (start === -1) {
    start = 0;
  }

  const end = Math.min(start + hoursAhead, times.length);

  let peakIndex = start;

  for (let i = start; i < end; i++) {
    if ((probabilities[i] ?? 0) > (probabilities[peakIndex] ?? 0)) {
      peakIndex = i;
    }
  }

  const peak = probabilities[peakIndex] ?? 0;

  if (peak < threshold) {
    return { hasRain: false, peak };
  }

  let first = peakIndex;
  let last = peakIndex;

  while (first - 1 >= start && (probabilities[first - 1] ?? 0) >= threshold) {
    first--;
  }

  while (last + 1 < end && (probabilities[last + 1] ?? 0) >= threshold) {
    last++;
  }

  let totalMm = 0;

  for (let i = first; i <= last; i++) {
    totalMm += weather.hourly.precipitation?.[i] ?? 0;
  }

  const today = nowHour.slice(0, 10);

  const label = (isoTime) => {
    const time = formatLocalTime(isoTime);

    if (isoTime.slice(0, 10) === today) {
      return time;
    }

    const weekday = new Date(isoTime).toLocaleDateString("en-US", {
      weekday: "short",
    });

    return `${weekday} ${time}`;
  };

  // The window ends when the last rainy hour ends.
  const endTime = new Date(new Date(times[last]).getTime() + 3600000);

  const pad = (value) => String(value).padStart(2, "0");

  const endIso =
    `${endTime.getFullYear()}-${pad(endTime.getMonth() + 1)}-` +
    `${pad(endTime.getDate())}T${pad(endTime.getHours())}:00`;

  return {
    hasRain: true,
    peak,
    totalMm: Math.round(totalMm * 10) / 10,
    from: label(times[first]),
    to: label(endIso),
  };
}

export function getWindRisk(weather) {
  const wind = weather.current?.wind_speed_10m || 0;

  if (wind >= 50) {
    return {
      level: "Very High",
      value: Math.round(wind),
      description: "Very strong winds are present.",
    };
  }

  if (wind >= 35) {
    return {
      level: "High",
      value: Math.round(wind),
      description: "Strong winds may affect outdoor activities.",
    };
  }

  if (wind >= 20) {
    return {
      level: "Moderate",
      value: Math.round(wind),
      description: "Moderate winds are present.",
    };
  }

  return {
    level: "Low",
    value: Math.round(wind),
    description: "Wind conditions are relatively calm.",
  };
}

export function getHeatRisk(weather) {
  const temperature = weather.current?.temperature_2m || 0;

  if (temperature >= 40) {
    return {
      level: "Very High",
      value: Math.round(temperature),
      description: "Extremely high temperature conditions.",
    };
  }

  if (temperature >= 35) {
    return {
      level: "High",
      value: Math.round(temperature),
      description: "High temperatures may cause heat stress.",
    };
  }

  if (temperature >= 30) {
    return {
      level: "Moderate",
      value: Math.round(temperature),
      description: "Warm conditions are present.",
    };
  }

  return {
    level: "Low",
    value: Math.round(temperature),
    description: "Temperature is within a relatively comfortable range.",
  };
}

export function getVisibilityRisk(weather) {
  const visibility = weather.current?.visibility || 0;

  const visibilityKm = visibility / 1000;

  if (visibilityKm < 1) {
    return {
      level: "Very High",
      value: visibilityKm.toFixed(1),
      description: "Very low visibility. Travel may be affected.",
    };
  }

  if (visibilityKm < 3) {
    return {
      level: "High",
      value: visibilityKm.toFixed(1),
      description: "Reduced visibility may affect travel.",
    };
  }

  if (visibilityKm < 5) {
    return {
      level: "Moderate",
      value: visibilityKm.toFixed(1),
      description: "Visibility is somewhat reduced.",
    };
  }

  return {
    level: "Low",
    value: visibilityKm.toFixed(1),
    description: "Visibility is generally good.",
  };
}

export function getThunderstormRisk(weather) {
  const codes = weather.hourly?.weather_code || [];

  const thunderstormDetected = codes.some((code) => code >= 95);

  if (thunderstormDetected) {
    return {
      level: "High",
      description: "Thunderstorm conditions appear in the forecast window.",
    };
  }

  return {
    level: "Low",
    description:
      "No thunderstorm conditions detected in the available forecast.",
  };
}

export function getOverallRisk(weather) {
  const risks = [
    getRainRisk(weather),
    getWindRisk(weather),
    getHeatRisk(weather),
    getVisibilityRisk(weather),
    getThunderstormRisk(weather),
  ];

  const priority = {
    "Very High": 4,
    High: 3,
    Moderate: 2,
    Low: 1,
    Unknown: 0,
  };

  let highest = risks[0];

  risks.forEach((risk) => {
    if (priority[risk.level] > priority[highest.level]) {
      highest = risk;
    }
  });

  return highest.level;
}

export function getWeatherInsight(weather) {
  const current = getCurrentSummary(weather);

  const rain = getRainRisk(weather);

  const wind = getWindRisk(weather);

  const heat = getHeatRisk(weather);

  const thunderstorm = getThunderstormRisk(weather);

  if (thunderstorm.level === "High") {
    return `Thunderstorm conditions appear in the forecast. Outdoor activities should be planned carefully and official weather warnings should be monitored.`;
  }

  if (rain.value >= 70) {
    return `Rainfall probability is elevated. Carry appropriate rain protection and monitor the forecast for changes.`;
  }

  if (wind.level === "High" || wind.level === "Very High") {
    return `Strong winds are present or expected. Outdoor activities may require additional caution.`;
  }

  if (heat.level === "High" || heat.level === "Very High") {
    return `Temperatures are high today. Stay hydrated and limit prolonged exposure to direct sunlight.`;
  }

  return `Weather conditions are currently ${current.condition.toLowerCase()} with temperatures around ${current.temperature}°C.`;
}
