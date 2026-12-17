import { getCurrentSummary, getRainRisk } from "./weatherIntelligence";

import { getWeatherDescription } from "./weatherUtils";

import { evaluateActivity } from "./decisionEngine";

function findForecastIndex(weather, dayOffset = 0, targetHour = null) {
  if (!weather?.hourly?.time) {
    return 0;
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

  return closestIndex;
}

function extractHour(query) {
  const match = query.match(/(\d{1,2})(?::(\d{2}))?\s*(am|pm)?/i);

  if (!match) {
    return null;
  }

  let hour = Number(match[1]);

  const period = match[3]?.toLowerCase();

  if (period === "pm" && hour !== 12) {
    hour += 12;
  }

  if (period === "am" && hour === 12) {
    hour = 0;
  }

  return hour;
}

function extractDayOffset(query) {
  if (query.includes("day after tomorrow")) {
    return 2;
  }

  if (query.includes("tomorrow")) {
    return 1;
  }

  if (query.includes("today") || query.includes("tonight")) {
    return 0;
  }

  return 0;
}

function detectActivity(query) {
  const activities = [
    "cricket",
    "football",
    "trekking",
    "travel",
    "driving",
    "cycling",
    "running",
    "walking",
    "picnic",
    "event",
    "outdoor",
    "camping",
  ];

  return activities.find((activity) => query.includes(activity)) || null;
}

function formatForecastTime(weather, index) {
  const date = new Date(weather.hourly.time[index]);

  return date.toLocaleString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

function getActivityAdvice(activity, temperature, rain, wind) {
  if (rain >= 70) {
    return `⚠️ High precipitation probability (${rain}%). WeatherGPT recommends reconsidering or preparing an alternative plan.`;
  }

  if (rain >= 40) {
    return `🌧️ There is a moderate chance of precipitation (${rain}%). Keep a backup plan available.`;
  }

  if (wind >= 35) {
    return `💨 Wind speeds around ${wind} km/h may affect outdoor activities.`;
  }

  if (temperature >= 35) {
    return `🌡️ The temperature is quite high (${temperature}°C). Stay hydrated and avoid prolonged sun exposure.`;
  }

  if (activity === "cricket") {
    return "🏏 Conditions appear reasonably suitable for cricket based on the available forecast.";
  }

  if (activity === "cycling") {
    return "🚴 Conditions appear reasonably suitable for cycling based on the available forecast.";
  }

  if (activity === "trekking") {
    return "🥾 Conditions appear reasonably suitable for trekking based on the available forecast.";
  }

  return "🌤️ Conditions appear generally suitable for outdoor activity based on the available forecast.";
}

export function answerWeatherQuery(query, weather, location) {
  if (!weather) {
    return "I'm still retrieving the latest weather information.";
  }

  const text = query.toLowerCase().trim();

  const current = getCurrentSummary(weather);

  const rain = getRainRisk(weather);

  const activity = detectActivity(text);

  const targetHour = extractHour(text);

  const dayOffset = extractDayOffset(text);

  /*
    ACTIVITY + DATE + TIME
  */

  if (
    activity &&
    (text.includes("should") ||
      text.includes("can") ||
      text.includes("good") ||
      text.includes("suitable") ||
      text.includes("safe") ||
      text.includes("recommend"))
  ) {
    const decision = evaluateActivity(weather, activity, dayOffset, targetHour);

    if (!decision) {
      return "I don't have enough forecast data to evaluate this activity.";
    }

    const forecastDate = new Date(decision.forecastTime);

    const formattedTime = forecastDate.toLocaleString("en-IN", {
      weekday: "short",
      day: "numeric",
      month: "short",
      hour: "numeric",
      minute: "2-digit",
    });

    const reasons =
      decision.reasons.length > 0
        ? decision.reasons.map((reason) => `• ${reason}`).join("\n")
        : "• No major weather risks detected";

    return `
🤖 WeatherGPT Decision Intelligence

📍 Location:
${location.name}

🏷️ Activity:
${activity}

🕐 Forecast:
${formattedTime}

🌡️ Temperature:
${decision.temperature}°C

🌧️ Rain probability:
${decision.rain}%

💨 Wind:
${decision.wind} km/h

🌤️ Conditions:
${decision.condition}

━━━━━━━━━━━━━━━━━━

🎯 Suitability Score:
${decision.score}/100

✅ Decision:
${decision.level}

⚠️ Factors considered:
${reasons}

This recommendation is based on available forecast data and does not replace official weather warnings.
  `;
  }

  /*
    ACTIVITY MENTIONED, BUT NOT PHRASED AS A DECISION QUESTION
    (e.g. "cricket tomorrow evening"). Without the `if (activity)` guard this
    block ran for every remaining query and made the rain, wind, humidity,
    tomorrow and fallback branches below unreachable.
  */

  if (activity) {
    const index = findForecastIndex(weather, dayOffset, targetHour);

    const temperature = Math.round(weather.hourly.temperature_2m[index]);

    const precipitation = weather.hourly.precipitation_probability[index];

    const wind = Math.round(weather.hourly.wind_speed_10m[index]);

    return `
🤖 WeatherGPT Activity Assessment

📍 Location:
${location.name}

🏷️ Activity:
${activity}

🕐 Forecast:
${formatForecastTime(weather, index)}

🌡️ Temperature:
${temperature}°C

🌧️ Precipitation probability:
${precipitation}%

💨 Wind:
${wind} km/h

${getActivityAdvice(activity, temperature, precipitation, wind)}

This assessment is based on forecast data and does not replace official weather warnings.
    `;
  }

  /*
    SPECIFIC TIME
  */

  if (
    targetHour !== null &&
    (text.includes("weather") ||
      text.includes("temperature") ||
      text.includes("rain") ||
      text.includes("wind"))
  ) {
    const index = findForecastIndex(weather, dayOffset, targetHour);

    const temperature = Math.round(weather.hourly.temperature_2m[index]);

    const precipitation = weather.hourly.precipitation_probability[index];

    const wind = Math.round(weather.hourly.wind_speed_10m[index]);

    const code = weather.hourly.weather_code[index];

    return `
🕐 WeatherGPT Time-Specific Forecast

📍 ${location.name}

🗓️ Forecast:
${formatForecastTime(weather, index)}

🌡️ Temperature:
${temperature}°C

🌤️ Conditions:
${getWeatherDescription(code)}

🌧️ Rain probability:
${precipitation}%

💨 Wind:
${wind} km/h
    `;
  }

  /*
    TOMORROW
  */

  if (text.includes("tomorrow")) {
    const index = findForecastIndex(weather, 1);

    const temperature = Math.round(weather.hourly.temperature_2m[index]);

    const precipitation = weather.hourly.precipitation_probability[index];

    const code = weather.hourly.weather_code[index];

    return `
📅 Tomorrow in ${location.name}

🌡️ Temperature:
${temperature}°C

🌤️ Conditions:
${getWeatherDescription(code)}

🌧️ Precipitation probability:
${precipitation}%

💨 Wind:
${Math.round(weather.hourly.wind_speed_10m[index])} km/h
    `;
  }

  /*
    RAIN
  */

  if (text.includes("rain") || text.includes("umbrella")) {
    return `
🌧️ Rain Analysis for ${location.name}

Current condition:
${current.condition}

Maximum precipitation probability
in the forecast window:
${rain.value}%

Risk level:
${rain.level}

${rain.description}
    `;
  }

  /*
    TEMPERATURE
  */

  if (
    text.includes("temperature") ||
    text.includes("hot") ||
    text.includes("cold")
  ) {
    return `
🌡️ Current Temperature

📍 ${location.name}

Temperature:
${current.temperature}°C

Feels like:
${current.feelsLike}°C

Condition:
${current.condition}
    `;
  }

  /*
    WIND
  */

  if (text.includes("wind")) {
    return `
💨 Wind Conditions

📍 ${location.name}

Wind speed:
${current.wind} km/h

Wind direction:
${weather.current.wind_direction_10m}°

Visibility:
${current.visibility} km
    `;
  }

  /*
    HUMIDITY
  */

  if (text.includes("humidity")) {
    return `
💧 Humidity

📍 ${location.name}

Current humidity:
${current.humidity}%
    `;
  }

  /*
    DEFAULT
  */

  return `
🤖 WeatherGPT

I can analyze weather for ${location.name}.

Try asking:

• Will it rain today?
• What's tomorrow's weather?
• What's the weather tomorrow at 5 PM?
• Should I play cricket tomorrow at 5 PM?
• Is cycling good tomorrow morning?
• Is it good for travelling?
• How strong is the wind?
• What's the humidity?
  `;
}
