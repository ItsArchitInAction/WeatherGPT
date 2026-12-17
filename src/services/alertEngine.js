import { getWeatherDescription } from "./weatherUtils";

export function generateWeatherAlerts(weather) {
  if (!weather) {
    return [];
  }

  const alerts = [];

  const current = weather.current;
  const hourly = weather.hourly;
  const daily = weather.daily;

  // --------------------------------
  // 1. HEAVY RAIN ALERT
  // --------------------------------

  const rainProbability = Math.max(...(hourly?.precipitation_probability || [0]), );

  const heavyRainDetected = hourly?.weather_code?.some(
    (code) => code === 65 || code === 82,
  );

  if (rainProbability >= 80 || heavyRainDetected) {
    alerts.push({
      id: "heavy-rain",
      severity: "high",
      icon: "🌧️",
      title: "Heavy Rain Risk",
      description:
        "High precipitation probability or heavy rainfall conditions are present in the forecast.",
      recommendation:
        "Carry rain protection and avoid unnecessary travel during intense rainfall.",
    });
  } else if (rainProbability >= 60) {
    alerts.push({
      id: "rain",
      severity: "moderate",
      icon: "🌧️",
      title: "Rainfall Expected",
      description:
        "There is a significant probability of precipitation in the forecast.",
      recommendation:
        "Keep rain protection available and monitor changing conditions.",
    });
  }

  // --------------------------------
  // 2. THUNDERSTORM ALERT
  // --------------------------------

  const thunderstormDetected = hourly?.weather_code?.some((code) => code >= 95);

  if (thunderstormDetected) {
    alerts.push({
      id: "thunderstorm",
      severity: "high",
      icon: "⛈️",
      title: "Thunderstorm Risk",
      description:
        "Thunderstorm conditions appear within the available forecast.",
      recommendation:
        "Avoid exposed outdoor locations and seek shelter if thunderstorm activity develops.",
    });
  }

  // --------------------------------
  // 3. STRONG WIND ALERT
  // --------------------------------

  const maximumWind = Math.max(...(hourly?.wind_speed_10m || [0]));

  if (maximumWind >= 50) {
    alerts.push({
      id: "strong-wind",
      severity: "high",
      icon: "💨",
      title: "Strong Wind Risk",
      description: `Forecast wind speeds may reach approximately ${Math.round(
        maximumWind,
      )} km/h.`,
      recommendation:
        "Secure loose outdoor objects and use additional caution while travelling.",
    });
  } else if (maximumWind >= 35) {
    alerts.push({
      id: "wind",
      severity: "moderate",
      icon: "💨",
      title: "Elevated Wind",
      description: `Wind speeds may reach approximately ${Math.round(
        maximumWind,
      )} km/h.`,
      recommendation: "Outdoor activities may require additional caution.",
    });
  }

  // --------------------------------
  // 4. EXTREME HEAT
  // --------------------------------

  const maximumTemperature = Math.max(...(daily?.temperature_2m_max || [0]));

  if (maximumTemperature >= 40) {
    alerts.push({
      id: "extreme-heat",
      severity: "high",
      icon: "🔥",
      title: "Extreme Heat Risk",
      description: `Forecast temperatures may reach approximately ${Math.round(
        maximumTemperature,
      )}°C.`,
      recommendation:
        "Stay hydrated and avoid prolonged exposure to extreme heat.",
    });
  } else if (maximumTemperature >= 35) {
    alerts.push({
      id: "heat",
      severity: "moderate",
      icon: "🌡️",
      title: "High Temperature",
      description: `Temperatures may reach approximately ${Math.round(
        maximumTemperature,
      )}°C.`,
      recommendation:
        "Stay hydrated and limit prolonged exposure to direct sunlight.",
    });
  }

  // --------------------------------
  // 5. LOW VISIBILITY
  // --------------------------------

  const visibility = (current?.visibility || 0) / 1000;

  if (visibility < 1) {
    alerts.push({
      id: "visibility",
      severity: "high",
      icon: "🌫️",
      title: "Very Low Visibility",
      description: `Current visibility is approximately ${visibility.toFixed(
        1,
      )} km.`,
      recommendation:
        "Travel with caution and avoid unnecessary journeys if visibility deteriorates further.",
    });
  } else if (visibility < 3) {
    alerts.push({
      id: "reduced-visibility",
      severity: "moderate",
      icon: "🌫️",
      title: "Reduced Visibility",
      description: `Current visibility is approximately ${visibility.toFixed(
        1,
      )} km.`,
      recommendation: "Use additional caution while travelling.",
    });
  }

  // --------------------------------
  // NO ALERT
  // --------------------------------

  if (alerts.length === 0) {
    alerts.push({
      id: "normal",
      severity: "low",
      icon: "✅",
      title: "No Significant Weather Risk",
      description: `Current conditions are ${getWeatherDescription(
        current?.weather_code,
      ).toLowerCase()}.`,
      recommendation:
        "Continue monitoring the forecast for changing conditions.",
    });
  }

  return alerts;
}
