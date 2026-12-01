// ==========================================
// 1. DOM Element Selectors & API Endpoints
// ==========================================
const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");
const unitToggleBtn = document.getElementById("unit-toggle");
const statusBanner = document.getElementById("status-banner");
const weatherCard = document.getElementById("weather-card");

const locationNameEl = document.getElementById("location-name");
const conditionTextEl = document.getElementById("condition-text");
const conditionIconEl = document.getElementById("condition-icon");
const tempValueEl = document.getElementById("temp-value");
const tempUnitEl = document.getElementById("temp-unit");
const feelsLikeEl = document.getElementById("feels-like");
const humidityEl = document.getElementById("humidity");
const windSpeedEl = document.getElementById("wind-speed");

const GEO_API = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_API = "https://api.open-meteo.com/v1/forecast";

// ==========================================
// 2. Application State
// ==========================================
let currentWeather = null; // Stores normalized metric payload
let unitSystem = "metric"; // "metric" (°C, km/h) | "imperial" (°F, mph)

// ==========================================
// 3. Payload Transformation & Unit Helpers
// ==========================================
function describeWeatherCode(code) {
  if (code === 0) return { label: "Clear Sky", icon: "☀️" };
  if (code <= 3) return { label: "Partly Cloudy", icon: "⛅" };
  if (code === 45 || code === 48) return { label: "Foggy", icon: "🌫️" };
  if (code >= 51 && code <= 67) return { label: "Rainy", icon: "🌧️" };
  if (code >= 71 && code <= 77) return { label: "Snowy", icon: "❄️" };
  if (code >= 80 && code <= 82) return { label: "Rain Showers", icon: "🌦️" };
  if (code >= 95) return { label: "Thunderstorm", icon: "⛈️" };
  return { label: "Overcast", icon: "☁️" };
}

function transformWeatherPayload(place, current) {
  const condition = describeWeatherCode(current.weather_code);
  return {
    city: place.name,
    country: place.country ?? "",
    tempC: current.temperature_2m,
    feelsLikeC: current.apparent_temperature,
    humidity: current.relative_humidity_2m,
    windKmh: current.wind_speed_10m,
    conditionLabel: condition.label,
    conditionIcon: condition.icon,
  };
}

function formatTemperature(celsius) {
  if (unitSystem === "imperial") {
    return Math.round((celsius * 9) / 5 + 32);
  }
  return Math.round(celsius);
}

function formatWind(kmh) {
  if (unitSystem === "imperial") {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  return `${Math.round(kmh)} km/h`;
}

// ==========================================
// 4. UI Render & Status Helpers
// ==========================================
function showStatus(message, isLoading = false) {
  statusBanner.textContent = message;
  statusBanner.classList.remove("hidden");
  statusBanner.classList.toggle("loading", isLoading);
}

function hideStatus() {
  statusBanner.textContent = "";
  statusBanner.classList.add("hidden");
  statusBanner.classList.remove("loading");
}

function renderWeather() {
  if (!currentWeather) return;

  const tempUnit = unitSystem === "metric" ? "°C" : "°F";
  const placeLabel = currentWeather.country
    ? `${currentWeather.city}, ${currentWeather.country}`
    : currentWeather.city;

  locationNameEl.textContent = placeLabel;
  conditionTextEl.textContent = currentWeather.conditionLabel;
  conditionIconEl.textContent = currentWeather.conditionIcon;
  tempValueEl.textContent = formatTemperature(currentWeather.tempC);
  tempUnitEl.textContent = tempUnit;
  feelsLikeEl.textContent = `${formatTemperature(currentWeather.feelsLikeC)}${tempUnit}`;
  humidityEl.textContent = `${currentWeather.humidity}%`;
  windSpeedEl.textContent = formatWind(currentWeather.windKmh);

  weatherCard.classList.remove("hidden");
}

// ==========================================
// 5. Two-Step Async Fetch Pipeline
// ==========================================
async function fetchCityWeather(cityName) {
  searchBtn.disabled = true;
  searchBtn.textContent = "Loading...";
  weatherCard.classList.add("hidden");
  showStatus(`Finding coordinates for "${cityName}"...`, true);

  try {
    // Step 1: Resolve city name -> latitude & longitude via Query String
    const geoParams = new URLSearchParams({
      name: cityName,
      count: "1",
      format: "json",
    });

    const geoRes = await fetch(`${GEO_API}?${geoParams}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!geoRes.ok) {
      throw new Error(`Geocoding service error (HTTP ${geoRes.status}).`);
    }

    const geoData = await geoRes.json();
    if (!geoData.results?.length) {
      throw new Error(`City "${cityName}" not found. Try another spelling.`);
    }

    const place = geoData.results[0];
    showStatus(`Fetching live weather for ${place.name}...`, true);

    // Step 2: Fetch forecast using resolved coordinates
    const weatherParams = new URLSearchParams({
      latitude: place.latitude,
      longitude: place.longitude,
      current: "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m",
    });

    const weatherRes = await fetch(`${FORECAST_API}?${weatherParams}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!weatherRes.ok) {
      throw new Error(`Weather API error (HTTP ${weatherRes.status}).`);
    }

    const weatherData = await weatherRes.json();
    currentWeather = transformWeatherPayload(place, weatherData.current);

    hideStatus();
    renderWeather();
  } catch (error) {
    if (error.name === "TimeoutError") {
      showStatus("Request timed out after 8 seconds.");
    } else {
      showStatus(error.message);
    }
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = "Check";
  }
}

// ==========================================
// 6. Event Listeners
// ==========================================
weatherForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;
  fetchCityWeather(city);
});

unitToggleBtn.addEventListener("click", () => {
  unitSystem = unitSystem === "metric" ? "imperial" : "metric";
  unitToggleBtn.textContent = unitSystem === "metric" ? "°C / km/h" : "°F / mph";
  renderWeather(); // Instant UI update from cached RAM state — zero network call!
});
