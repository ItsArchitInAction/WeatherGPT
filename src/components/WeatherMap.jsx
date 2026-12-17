import {
  MapContainer,
  TileLayer,
  Circle,
  Popup,
  Marker,
  useMap,
} from "react-leaflet";

import { useEffect } from "react";

import "leaflet/dist/leaflet.css";

import {
  getWeatherDescription,
  getWeatherIcon,
} from "../services/weatherUtils";

function MapController({ location }) {
  const map = useMap();

  useEffect(() => {
    if (location) {
      map.setView(location, 10);
    }
  }, [location, map]);

  return null;
}

function WeatherMap({ location, weather }) {
  if (!location) {
    return null;
  }

  const temperature = weather?.current?.temperature_2m;

  const weatherCode = weather?.current?.weather_code;

  const precipitation = weather?.daily?.precipitation_probability_max?.[0];

  const wind = weather?.current?.wind_speed_10m;

  /*
    These circles are visualization zones
    around the selected location.

    They are derived from the current forecast
    but are NOT radar imagery or official warning zones.
  */

  const rainfallZones = [
    {
      position: [location[0] + 0.08, location[1] + 0.05],
      radius: precipitation >= 70 ? 6000 : precipitation >= 40 ? 4500 : 3000,
    },

    {
      position: [location[0] - 0.05, location[1] + 0.1],
      radius: precipitation >= 60 ? 5000 : 3000,
    },

    {
      position: [location[0] + 0.03, location[1] - 0.08],
      radius: 3000,
    },
  ];

  return (
    <div className="map-wrapper">
      <MapContainer
        center={location}
        zoom={10}
        scrollWheelZoom={false}
        className="weather-map"
      >
        <MapController location={location} />

        <TileLayer
          attribution="&copy; OpenStreetMap contributors"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Selected location */}

        <Marker position={location}>
          <Popup>
            <div className="weather-popup">
              <strong>WeatherGPT Location</strong>

              <div className="popup-weather">
                <span className="popup-icon">
                  {getWeatherIcon(weatherCode)}
                </span>

                <strong>
                  {temperature !== undefined
                    ? `${Math.round(temperature)}°C`
                    : "--"}
                </strong>
              </div>

              <span>
                {weatherCode !== undefined
                  ? getWeatherDescription(weatherCode)
                  : "Weather data unavailable"}
              </span>

              <hr />

              <span>🌧️ Rain probability: {precipitation ?? "--"}%</span>

              <span>
                💨 Wind:{" "}
                {wind !== undefined ? `${Math.round(wind)} km/h` : "--"}
              </span>
            </div>
          </Popup>
        </Marker>

        {/* Forecast-derived rainfall visualization */}

        {rainfallZones.map((zone, index) => (
          <Circle
            key={index}
            center={zone.position}
            radius={zone.radius}
            pathOptions={{
              fillOpacity: 0.18,
              color: "#258fca",
            }}
          >
            <Popup>
              <strong>Forecast Rainfall Zone</strong>
              <br />
              Precipitation probability near the selected location:
              <strong> {precipitation ?? "--"}%</strong>
              <br />
              <small>
                Visualization based on forecast data. Not radar imagery.
              </small>
            </Popup>
          </Circle>
        ))}
      </MapContainer>

      {/* Map information overlay */}

      <div className="map-overlay">
        <strong>Weather Intelligence Map</strong>

        <label>
          <span className="legend rainfall"></span>
          Rainfall Probability
        </label>

        <label>
          <span className="legend temperature"></span>
          Selected Location
        </label>

        <label>
          <span className="legend alert"></span>
          Weather Risk
        </label>
      </div>

      {/* Weather summary */}

      <div className="map-weather-summary">
        <div>
          <span>{getWeatherIcon(weatherCode)}</span>

          <div>
            <strong>
              {temperature !== undefined
                ? `${Math.round(temperature)}°C`
                : "--"}
            </strong>

            <small>
              {weatherCode !== undefined
                ? getWeatherDescription(weatherCode)
                : "Loading..."}
            </small>
          </div>
        </div>

        <div>
          <span>🌧️</span>

          <div>
            <strong>{precipitation ?? "--"}%</strong>

            <small>Rain probability</small>
          </div>
        </div>

        <div>
          <span>💨</span>

          <div>
            <strong>
              {wind !== undefined ? `${Math.round(wind)} km/h` : "--"}
            </strong>

            <small>Wind speed</small>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WeatherMap;
