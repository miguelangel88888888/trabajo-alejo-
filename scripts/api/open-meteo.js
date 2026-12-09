import { API_ENDPOINTS, TEMPERATURE_UNITS, WIND_UNITS } from "../config.js";

// Centraliza la petición HTTP y convierte respuestas fallidas en errores claros.
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Open-Meteo respondió con HTTP ${response.status}.`);
  }
  return response.json();
}

// Busca coincidencias de ciudades usando el servicio de geocodificación.
export async function searchCities(query) {
  const url = new URL(API_ENDPOINTS.geocoding);
  url.search = new URLSearchParams({
    name: query,
    count: "10",
    language: "es",
    format: "json"
  });

  const data = await fetchJson(url);
  if (data.results !== undefined && !Array.isArray(data.results)) {
    throw new Error("La respuesta de geocodificación no tiene un formato válido.");
  }
  return data.results ?? [];
}

// Solicita las condiciones actuales en las unidades elegidas por el usuario.
export async function fetchCurrentWeather(city, temperatureUnit, windUnit) {
  const temperature = TEMPERATURE_UNITS[temperatureUnit];
  const wind = WIND_UNITS[windUnit];
  if (!temperature || !wind) {
    throw new Error("La unidad seleccionada no es válida.");
  }

  const url = new URL(API_ENDPOINTS.forecast);
  url.search = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    current: "temperature_2m,wind_speed_10m,weather_code",
    temperature_unit: temperature.api,
    wind_speed_unit: wind.api,
    timezone: "auto"
  });

  const data = await fetchJson(url);
  const current = data.current;
  if (
    !current ||
    !Number.isFinite(current.temperature_2m) ||
    !Number.isFinite(current.wind_speed_10m) ||
    !Number.isFinite(current.weather_code) ||
    typeof current.time !== "string"
  ) {
    throw new Error("La respuesta del clima no contiene datos actuales válidos.");
  }
  return current;
}
