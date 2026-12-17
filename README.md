![WeatherGPT banner](docs/banner.svg)

# WeatherGPT

A weather dashboard that turns forecast data into decisions. Instead of only showing temperatures, it scores weather risks, raises alerts, and answers plain-English questions such as *"Should I play cricket tomorrow at 5 PM?"* with a 0–100 suitability score and the reasons behind it.

**Live demo:** [weathergpt-three-chi.vercel.app](https://weathergpt-three-chi.vercel.app)

![Dashboard](docs/Dashboard.png)
![Weather Alert](docs/Weather_alert.png)
![Weather Map & Insights](docs/Weather_map&Insight.png)
![Hourly Forcast](docs/Hourly_Forcast.png)
![Weather Analytics & Engine](docs/Weather_analytics&Engine.png)
![Alert center & AskGPT](docs/Alert_center&AskGPT.png)

## Features

- **Location search** for any city worldwide (defaults to Pune).
- **Current conditions** with a plain-language insight.
- **Hourly forecast and chart** for the next 24 hours, plus a **7-day outlook**.
- **Risk analysis** for rain, wind, heat, visibility and thunderstorms, with an overall risk level.
- **Alert centre** that flags heavy rain, thunderstorms, strong wind, extreme heat and low visibility.
- **Rainfall advisory** driven by the forecast: the time window, peak chance and expected rainfall for the next 24 hours.
- **Weather map** (Leaflet + OpenStreetMap) with forecast-based activity zones.
- **Climate insights**: temperature and rainfall trend for the last 30 days.
- **Ask WeatherGPT**: a chat assistant for rain, wind, temperature, humidity, tomorrow's weather, and activity decisions.

## System architecture

```mermaid
flowchart TD
    U([User]) --> UI

    subgraph Browser["Browser: React + Vite app"]
        UI["App.jsx<br/>state and layout"]
        API["weatherApi.js"]
        VIEW["Components<br/>forecast, risks, alerts, map, climate"]
        subgraph Logic["Rule-based services"]
            Q["queryEngine<br/>chat answers"]
            D["decisionEngine<br/>suitability score"]
            I["weatherIntelligence<br/>risks and rain window"]
            A["alertEngine<br/>threshold alerts"]
        end
        UI --> API
        UI --> VIEW
        UI -->|question| Q
        Q --> D
        Q --> I
        VIEW --> I
        VIEW --> A
    end

    API --> G[(Open-Meteo Geocoding)]
    API --> F[(Open-Meteo Forecast)]
    API --> H[(Open-Meteo Archive)]
    VIEW --> OSM[(OpenStreetMap tiles)]
```

The app has no backend or database of its own. The browser calls the public APIs directly, and Vercel serves the built static files.

### The chat assistant

The assistant is **rule-based, not an LLM**. For each question it:

1. Detects an **activity** (cricket, cycling, trekking, travel, and so on).
2. Extracts the **day** (today, tomorrow, day after tomorrow) and an optional **hour** ("5 PM").
3. Finds the **closest hourly forecast entry** to that moment.
4. Either answers directly (rain, wind, humidity, temperature) or runs the suitability score.

Because the parser is a separate module, it could later be swapped for an LLM with the current rules as a fallback.

### Suitability score

The score starts at 100 and subtracts penalties. The reasons for each penalty are returned to the user.

| Factor | Condition | Penalty |
| --- | --- | --- |
| Rain probability | ≥ 80% / ≥ 60% / ≥ 40% | −35 / −25 / −15 |
| Wind | ≥ 50 / ≥ 35 / ≥ 20 km/h | −30 / −20 / −5 |
| Temperature | ≥ 40 / ≥ 35 / ≥ 32 °C | −30 / −20 / −8 |
| Thunderstorm | forecast weather code ≥ 95 | −40 |
| Visibility | < 1 km / < 3 km | −25 / −15 |

**Result:** 75+ Excellent, 55–74 Good, 35–54 Caution, below 35 Not Recommended.

### Alert thresholds

| Alert | Trigger |
| --- | --- |
| Heavy rain | Probability ≥ 80%, or heavy rain weather codes |
| Rain expected | Probability ≥ 60% |
| Thunderstorm | Thunderstorm weather codes in the forecast |
| Wind | ≥ 35 km/h (elevated), ≥ 50 km/h (strong) |
| Heat | Daily max ≥ 35 °C (high), ≥ 40 °C (extreme) |
| Visibility | < 3 km (reduced), < 1 km (very low) |

## Tech stack

- **React 19** and **Vite**
- **Recharts** for charts, **Leaflet / react-leaflet** for the map, **lucide-react** for icons
- **Open-Meteo** forecast, geocoding and historical archive APIs (free, no API key)
- Deployed on **Vercel**

## Project structure

```
src/
├── App.jsx                     # state, data loading, page layout
├── components/
│   ├── AlertCenter.jsx         # alert cards
│   ├── ClimateInsights.jsx     # 30-day history chart and summary
│   ├── HourlyForecast.jsx      # next 24 hours
│   ├── HourlyWeatherChart.jsx  # temperature / rain chart
│   ├── RiskPanel.jsx           # risk levels
│   └── WeatherMap.jsx          # Leaflet map
└── services/
    ├── weatherApi.js           # Open-Meteo requests
    ├── weatherUtils.js         # weather codes, icons, greeting, time formatting
    ├── weatherIntelligence.js  # risk levels, rain window
    ├── alertEngine.js          # alert generation
    ├── decisionEngine.js       # suitability scoring
    └── queryEngine.js          # chat question parsing and answers
```

## Getting started

Requires Node.js 20.19+ or 22.12+ (a Vite 8 requirement).

```bash
npm install
npm run dev      # start the dev server
npm run build    # production build
npm run lint     # run ESLint
```

No API keys or environment variables are needed.

## Limitations

- The chat uses keyword and pattern matching, so unusual phrasing may not be understood.
- All activities currently share the same scoring thresholds. Cricket and trekking are not weighted differently.
- Thresholds are reasonable heuristics, not validated against official guidance.
- The map zones are visualisations derived from forecast probabilities. They are **not radar imagery** or official warning areas.
- Units are fixed to °C, km/h and mm.
- Recent climate days can be missing because the archive API lags a few days; incomplete days are excluded rather than shown as zero.
- This app does not replace official weather warnings.

## Roadmap

- Per-activity scoring profiles
- LLM-based question parsing with the rule engine as a fallback
- Debounced search and request cancellation
- Unit tests for the scoring and parsing logic
- Real radar tiles, and a °F / mph toggle

## Credits

Weather data by [Open-Meteo](https://open-meteo.com/). Map tiles © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors.