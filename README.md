![WeatherGPT banner](docs/banner.svg)

# WeatherGPT 🌦️

**A weather dashboard that turns forecast data into decisions — powered by weather intelligence and Gemini AI.**

WeatherGPT goes beyond displaying temperatures. It analyses weather conditions, calculates activity suitability scores, identifies potential risks, generates alerts, and lets users ask weather-related questions in plain English.

For example:

> "Should I play cricket tomorrow at 5 PM?"

WeatherGPT analyses the relevant forecast and provides a suitability score out of 100, along with the reasons behind its recommendation. Its AI-powered chat assistant makes interacting with weather information more natural and conversational.

**Live Demo:** [WeatherGPT](https://weathergpt-three-chi.vercel.app)

![Dashboard](docs/Dashboard.png)

![Weather Alert](docs/Weather_alert.png)

![Weather Map & Insights](docs/Weather_map&Insight.png)

![Hourly Forecast](docs/Hourly_Forcast.png)

![Weather Analytics & Engine](docs/Weather_analytics&Engine.png)

![Alert Center & AskGPT](docs/Alert_center&AskGPT.png)

---

## Features

- **Global Location Search:** Search for weather information for cities worldwide. Defaults to Pune.
- **Current Weather Conditions:** View temperature, humidity, wind speed, and other current conditions with plain-language insights.
- **Hourly Forecast:** Explore the next 24 hours of weather conditions with interactive charts.
- **7-Day Forecast:** View upcoming weather conditions and plan ahead.
- **Weather Risk Analysis:** Analyse rain, wind, heat, visibility, and thunderstorm risks.
- **Alert Centre:** Automatically identifies heavy rain, thunderstorms, strong winds, extreme heat, and low visibility.
- **Rainfall Advisory:** Provides the expected rainfall window, peak precipitation probability, and expected rainfall over the next 24 hours.
- **Interactive Weather Map:** Leaflet-based map with forecast-derived activity zones.
- **Climate Insights:** Explore temperature and rainfall trends using historical weather data from the last 30 days.
- **Ask WeatherGPT:** Ask weather-related questions in natural language using Gemini AI.
- **Activity Suitability Score:** Get a score from 0–100 for activities such as cricket, cycling, trekking, and travelling, with explanations for the result.

---

## AI Integration — Ask WeatherGPT

WeatherGPT integrates **Google Gemini** to make its chat assistant more conversational and capable of understanding natural-language weather questions.

Instead of relying exclusively on keyword matching and predefined response patterns, Gemini can interpret questions and generate contextual responses using the weather information supplied by the application.

### How it works

1. The user asks a question through the Ask WeatherGPT interface.
2. The frontend sends the question and relevant weather context to the backend.
3. A Vercel serverless API endpoint receives the request.
4. The backend securely communicates with the Google Gemini API using a server-side API key.
5. Gemini generates a response based on the supplied weather information.
6. The response is returned to the frontend and displayed in the chat interface.

### Example questions

- Will it rain tomorrow?
- What will the temperature be at 5 PM?
- Is tomorrow suitable for playing cricket?
- Should I carry an umbrella?
- Explain the current weather conditions.
- Is it a good day for outdoor activities?

### Why Gemini?

Gemini provides natural-language understanding and response generation, allowing users to interact with weather information without needing to understand technical weather parameters.

The API key is stored as a server-side environment variable and is not exposed in the frontend.

**Important:** Weather calculations, risk assessments, alerts, and suitability scores are handled by the application's weather logic. Gemini is used to interpret questions and explain the supplied weather context rather than independently replacing the weather calculation engines.

---

## System Architecture

WeatherGPT uses a React frontend, external weather APIs, rule-based weather intelligence services, and a serverless backend for Gemini integration.

```mermaid
flowchart TD
    U([User]) --> UI

    subgraph Browser["Frontend: React + Vite"]
        UI["App.jsx<br/>State and layout"]
        VIEW["UI Components<br/>Forecast, Risks, Alerts, Map, Climate"]
        API["weatherApi.js"]

        subgraph Logic["Weather Intelligence Services"]
            D["decisionEngine<br/>Activity suitability scoring"]
            I["weatherIntelligence<br/>Risk analysis and rainfall advisory"]
            A["alertEngine<br/>Threshold-based alerts"]
            Q["queryEngine<br/>Weather question processing"]
        end

        CHAT["Ask WeatherGPT Interface"]

        UI --> VIEW
        UI --> API
        UI --> CHAT
        VIEW --> I
        VIEW --> A
        Q --> D
        Q --> I
    end

    API --> G[(Open-Meteo Geocoding)]
    API --> F[(Open-Meteo Forecast)]
    API --> H[(Open-Meteo Archive)]

    CHAT -->|Question + Weather Context| BACKEND

    subgraph Backend["Vercel Serverless Backend"]
        BACKEND["/api/chat.js"]
        SEC["Server-side API Key"]
        BACKEND --> SEC
    end

    SEC --> GEMINI[(Google Gemini API)]
    GEMINI -->|Generated Response| BACKEND
    BACKEND --> CHAT

    VIEW --> OSM[(OpenStreetMap)]
```

### Main Components

| Component | Responsibility |
|---|---|
| React + Vite | Frontend interface and application state |
| Open-Meteo APIs | Weather forecasts, geocoding, and historical weather data |
| weatherIntelligence.js | Weather risk analysis and rainfall advisory |
| decisionEngine.js | Activity suitability scoring |
| alertEngine.js | Weather alert generation |
| queryEngine.js | Weather question processing |
| `/api/chat.js` | Backend endpoint for Gemini API requests |
| Google Gemini | Natural-language understanding and conversational responses |
| Vercel | Frontend hosting and serverless API deployment |
| Leaflet + OpenStreetMap | Interactive weather map |

---

## Activity Suitability Scoring

WeatherGPT calculates an activity suitability score starting at **100** and subtracts penalty points based on forecast conditions.

| Factor | Condition | Penalty |
|---|---|---:|
| Rain probability | ≥ 80% | −35 |
| Rain probability | ≥ 60% | −25 |
| Rain probability | ≥ 40% | −15 |
| Wind speed | ≥ 50 km/h | −30 |
| Wind speed | ≥ 35 km/h | −20 |
| Wind speed | ≥ 20 km/h | −5 |
| Temperature | ≥ 40°C | −30 |
| Temperature | ≥ 35°C | −20 |
| Temperature | ≥ 32°C | −8 |
| Thunderstorm | Weather code ≥ 95 | −40 |
| Visibility | < 1 km | −25 |
| Visibility | < 3 km | −15 |

### Score Interpretation

| Score | Recommendation |
|---|---|
| 75–100 | Excellent |
| 55–74 | Good |
| 35–54 | Caution |
| Below 35 | Not Recommended |

The system also returns the reasons behind the penalties so users can understand why an activity is recommended or discouraged.

These scores are heuristic estimates and should not be treated as official safety assessments.

---

## Weather Alert Thresholds

| Alert | Trigger |
|---|---|
| Heavy Rain | Probability ≥ 80%, or heavy-rain weather codes |
| Rain Expected | Probability ≥ 60% |
| Thunderstorm | Thunderstorm weather codes in the forecast |
| Elevated Wind | Wind speed ≥ 35 km/h |
| Strong Wind | Wind speed ≥ 50 km/h |
| High Heat | Daily maximum temperature ≥ 35°C |
| Extreme Heat | Daily maximum temperature ≥ 40°C |
| Reduced Visibility | Visibility < 3 km |
| Very Low Visibility | Visibility < 1 km |

---

## Tech Stack

### Frontend
- **React 19** — User interface development.
- **Vite** — Frontend development and build tooling.
- **Recharts** — Interactive weather charts.
- **Leaflet / React-Leaflet** — Interactive maps.
- **Lucide React** — Icons.

### Backend and AI
- **Node.js** — Backend runtime.
- **Vercel Serverless Functions** — Backend API endpoint.
- **Google Gemini API** — AI-powered weather conversations.
- **@google/genai** — Google GenAI SDK.
- **dotenv** — Local environment variable configuration, if used by the backend.

### Weather Data and Maps
- **Open-Meteo Forecast API** — Current and forecast weather data.
- **Open-Meteo Geocoding API** — City and location search.
- **Open-Meteo Archive API** — Historical weather data.
- **OpenStreetMap** — Map tiles.

### Deployment
- **Vercel** — Frontend hosting and serverless backend deployment.
- **GitHub** — Source code management.

---

## Project Structure

```text
WeatherGPT/
│
├── api/
│   └── chat.js                 # Gemini AI serverless API
│
├── docs/
│   ├── banner.svg
│   ├── Dashboard.png
│   ├── Weather_alert.png
│   ├── Weather_map&Insight.png
│   ├── Hourly_Forcast.png
│   ├── Weather_analytics&Engine.png
│   └── Alert_center&AskGPT.png
│
├── src/
│   ├── App.jsx                 # Main application and state
│   │
│   ├── components/
│   │   ├── AlertCenter.jsx
│   │   ├── ClimateInsights.jsx
│   │   ├── HourlyForecast.jsx
│   │   ├── HourlyWeatherChart.jsx
│   │   ├── RiskPanel.jsx
│   │   └── WeatherMap.jsx
│   │
│   └── services/
│       ├── weatherApi.js
│       ├── weatherUtils.js
│       ├── weatherIntelligence.js
│       ├── alertEngine.js
│       ├── decisionEngine.js
│       └── queryEngine.js
│
├── .env.local                  # Local environment variables (not committed)
├── .gitignore
├── package.json
├── index.html
└── vite.config.js
```

---

## Getting Started

### Prerequisites

- Node.js 20.19+ or 22.12+
- npm
- A Google Gemini API key
- Vercel CLI for running the backend locally

### 1. Clone the Repository

```bash
git clone https://github.com/ItsArchitInAction/WeatherGPT.git

cd WeatherGPT
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Gemini API Key

Create a `.env.local` file in the project root:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Get your API key through Google AI Studio.

**Security:** Never commit `.env.local` to GitHub. The Gemini API key must remain on the server side and should never be exposed through frontend environment variables such as `VITE_GEMINI_API_KEY`.

### 4. Run the Application Locally

Install the Vercel CLI if it is not already installed:

```bash
npm install -g vercel
```

Start the development environment:

```bash
vercel dev
```

This runs the frontend and makes the `/api/chat` serverless endpoint available locally.

### 5. Build for Production

```bash
npm run build
```

### 6. Run Linting

```bash
npm run lint
```

---

## Deployment

WeatherGPT is deployed on Vercel.

To deploy the application with Gemini integration:

1. Import the GitHub repository into Vercel.
2. Configure the project build settings.
3. Add `GEMINI_API_KEY` under the project's Environment Variables.
4. Ensure the variable is enabled for the required deployment environments.
5. Deploy or redeploy the application.

The frontend is served as a web application, while `/api/chat.js` runs as a serverless backend endpoint.

The Gemini API key is accessed by the backend and is not included in the public frontend bundle.

---

## Limitations

- Weather forecasts depend on the availability and accuracy of the Open-Meteo APIs.
- Gemini responses depend on API availability, model capacity, and configured usage limits.
- The AI assistant can only provide reliable weather-specific answers when the required information is included in the supplied weather context.
- The activity suitability score uses heuristic thresholds rather than scientifically validated activity-specific models.
- All activities currently share the same scoring thresholds. Cricket and trekking are not yet weighted differently.
- The map zones are visualisations derived from forecast probabilities. They are not radar imagery or official warning areas.
- Units are fixed to °C, km/h, and mm.
- Recent climate days can be missing because the archive API may lag by a few days. Incomplete days are excluded rather than shown as zero.
- WeatherGPT does not replace official weather forecasts, emergency alerts, or safety guidance.

---

## Roadmap

- Activity-specific suitability scoring profiles.
- Improved AI-based weather question understanding.
- Rule-based fallback for AI service failures.
- Debounced location search and request cancellation.
- Unit tests for scoring, alert generation, and question processing.
- Real radar map layers.
- Fahrenheit and mph unit conversion.
- More advanced historical weather analytics.

---

## Credits

- Weather data provided by [Open-Meteo](https://open-meteo.com/).
- Map data and tiles © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright).
- AI capabilities powered by [Google Gemini](https://ai.google.dev/).
- Hosting and serverless infrastructure by [Vercel](https://vercel.com/).

---

**Developed as a project exploring weather data, decision-support systems, frontend development, and AI-powered natural-language interaction.**