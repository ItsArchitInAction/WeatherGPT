import { getWeatherDescription } from "./weatherUtils";

function getDecisionLevel(score) {
  if (score >= 75) {
    return "Excellent";
  }

  if (score >= 55) {
    return "Good";
  }

  if (score >= 35) {
    return "Caution";
  }

  return "Not Recommended";
}

function evaluateConditions(temperature, rain, wind, thunderstorm, visibility) {
  let score = 100;
  const reasons = [];

  // Rain
  if (rain >= 80) {
    score -= 35;
    reasons.push("high probability of precipitation");
  } else if (rain >= 60) {
    score -= 25;
    reasons.push("significant chance of rain");
  } else if (rain >= 40) {
    score -= 15;
    reasons.push("moderate chance of rain");
  }

  // Wind
  if (wind >= 50) {
    score -= 30;
    reasons.push("strong winds");
  } else if (wind >= 35) {
    score -= 20;
    reasons.push("elevated wind speeds");
  } else if (wind >= 20) {
    score -= 5;
  }

  // Temperature
  if (temperature >= 40) {
    score -= 30;
    reasons.push("extreme heat");
  } else if (temperature >= 35) {
    score -= 20;
    reasons.push("high temperature");
  } else if (temperature >= 32) {
    score -= 8;
  }

  // Thunderstorm
  if (thunderstorm) {
    score -= 40;
    reasons.push("thunderstorm conditions");
  }

  // Visibility
  if (visibility < 1) {
    score -= 25;
    reasons.push("very low visibility");
  } else if (visibility < 3) {
    score -= 15;
    reasons.push("reduced visibility");
  }

  return {
    score: Math.max(0, score),
    reasons,
  };
}

export function evaluateActivity(
  weather,
  activity,
  dayOffset = 0,
  targetHour = null,
) {
  if (!weather?.hourly) {
    return null;
  }

  const now = new Date();

  const targetDate = new Date(now);

  targetDate.setDate(targetDate.getDate() + dayOffset);

  if (targetHour !== null) {
    targetDate.setHours(targetHour, 0, 0, 0);
  }

  let closestIndex = 0;
  let smallestDifference = Infinity;

  weather.hourly.time.forEach((time, index) => {
    const forecastDate = new Date(time);

    const difference = Math.abs(forecastDate.getTime() - targetDate.getTime());

    if (difference < smallestDifference) {
      smallestDifference = difference;

      closestIndex = index;
    }
  });

  const temperature = Math.round(weather.hourly.temperature_2m[closestIndex]);

  const rain = weather.hourly.precipitation_probability[closestIndex];

  const wind = Math.round(weather.hourly.wind_speed_10m[closestIndex]);

  const weatherCode = weather.hourly.weather_code[closestIndex];

  const thunderstorm = weatherCode >= 95;

  const visibility = (weather.current?.visibility || 0) / 1000;

  const evaluation = evaluateConditions(
    temperature,
    rain,
    wind,
    thunderstorm,
    visibility,
  );

  return {
    activity,
    temperature,
    rain,
    wind,
    visibility,
    condition: getWeatherDescription(weatherCode),
    score: evaluation.score,
    level: getDecisionLevel(evaluation.score),
    reasons: evaluation.reasons,
    forecastTime: weather.hourly.time[closestIndex],
  };
}
