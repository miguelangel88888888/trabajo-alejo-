// Endpoints públicos usados para buscar ciudades y consultar el clima.
export const API_ENDPOINTS = {
  geocoding: "https://geocoding-api.open-meteo.com/v1/search",
  forecast: "https://api.open-meteo.com/v1/forecast"
};

// Nombres de las claves persistidas para historial y preferencias.
export const STORAGE_KEYS = {
  history: "clima.dashboard.history",
  historySort: "clima.dashboard.historySort",
  temperatureUnit: "clima.dashboard.temperatureUnit",
  windUnit: "clima.dashboard.windUnit"
};

// Valores iniciales y límites usados por la aplicación.
export const DEFAULT_TEMPERATURE_UNIT = "celsius";
export const DEFAULT_WIND_UNIT = "km/h";
export const DEFAULT_HISTORY_SORT = "recent";
export const MAX_HISTORY_ITEMS = 5;

// Relaciona los valores internos con los parámetros y etiquetas visibles.
export const TEMPERATURE_UNITS = {
  celsius: { api: "celsius", label: "°C" },
  fahrenheit: { api: "fahrenheit", label: "°F" }
};

export const WIND_UNITS = {
  "km/h": { api: "kmh", label: "km/h" },
  "m/s": { api: "ms", label: "m/s" },
  mph: { api: "mph", label: "mph" }
};

// Criterios disponibles para ordenar el historial (requisito del aprendiz 17).
export const HISTORY_SORT_OPTIONS = {
  recent: "Más recientes",
  "name-asc": "Nombre (A-Z)",
  "name-desc": "Nombre (Z-A)",
  "temperature-desc": "Temperatura (mayor a menor)",
  "temperature-asc": "Temperatura (menor a mayor)"
};
