import {
  DEFAULT_HISTORY_SORT,
  DEFAULT_TEMPERATURE_UNIT,
  DEFAULT_WIND_UNIT,
  HISTORY_SORT_OPTIONS,
  MAX_HISTORY_ITEMS,
  STORAGE_KEYS,
  TEMPERATURE_UNITS,
  WIND_UNITS
} from "../config.js";
import { getCityIdentity } from "../utils/formatters.js";

// Lee JSON de localStorage y usa un valor seguro si falta o está dañado.
function readJson(key, fallback, isValid) {
  let serialized;
  try {
    serialized = localStorage.getItem(key);
  } catch (error) {
    console.error(`No se pudo leer ${key} desde localStorage.`, error);
    return fallback;
  }

  if (serialized === null) {
    return fallback;
  }

  try {
    const value = JSON.parse(serialized);
    if (isValid(value)) {
      return value;
    }
    console.warn(`El valor guardado en ${key} no tiene el formato esperado.`);
  } catch (error) {
    console.warn(`Se encontró información dañada en ${key}; se usará el valor predeterminado.`, error);
  }
  return fallback;
}

// Guarda valores serializados e informa si el navegador rechazó el guardado.
function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.error(`No se pudo guardar ${key} en localStorage.`, error);
    return false;
  }
}

// Comprueba que una entrada guardada tenga los datos mínimos de una ciudad.
function isValidCity(city) {
  return Boolean(
    city &&
    typeof city.name === "string" &&
    city.name.trim() &&
    Number.isFinite(city.latitude) &&
    Number.isFinite(city.longitude)
  );
}

// Conserva solo los datos que la aplicación usa, no toda la respuesta de la API.
function pickCityData(city, temperatureCelsius) {
  const data = {
    id: city.id,
    name: city.name,
    admin1: city.admin1,
    country: city.country,
    latitude: city.latitude,
    longitude: city.longitude
  };
  if (Number.isFinite(temperatureCelsius)) {
    data.temperatureCelsius = temperatureCelsius;
  }
  return data;
}

// Carga un historial válido, sin duplicados y limitado a cinco ciudades.
export function loadHistory() {
  const stored = readJson(STORAGE_KEYS.history, [], Array.isArray);
  const unique = [];
  const seen = new Set();
  for (const city of stored) {
    if (!isValidCity(city)) {
      console.warn("Se omitió una ciudad inválida del historial guardado.");
      continue;
    }
    const identity = getCityIdentity(city);
    if (!seen.has(identity)) {
      seen.add(identity);
      unique.push(pickCityData(city, city.temperatureCelsius));
    }
    if (unique.length === MAX_HISTORY_ITEMS) {
      break;
    }
  }
  return unique;
}

// Persiste el historial sin permitir que supere el máximo configurado.
export function saveHistory(history) {
  return writeJson(STORAGE_KEYS.history, history.slice(0, MAX_HISTORY_ITEMS));
}

// Recupera y guarda la unidad de temperatura seleccionada.
export function loadTemperatureUnit() {
  return readJson(
    STORAGE_KEYS.temperatureUnit,
    DEFAULT_TEMPERATURE_UNIT,
    (unit) => Object.hasOwn(TEMPERATURE_UNITS, unit)
  );
}

export function saveTemperatureUnit(unit) {
  return writeJson(STORAGE_KEYS.temperatureUnit, unit);
}

// Recupera y guarda la unidad de velocidad del viento seleccionada.
export function loadWindUnit() {
  return readJson(
    STORAGE_KEYS.windUnit,
    DEFAULT_WIND_UNIT,
    (unit) => Object.hasOwn(WIND_UNITS, unit)
  );
}

export function saveWindUnit(unit) {
  return writeJson(STORAGE_KEYS.windUnit, unit);
}

// Recupera y guarda el criterio de orden elegido para el historial.
export function loadHistorySort() {
  return readJson(
    STORAGE_KEYS.historySort,
    DEFAULT_HISTORY_SORT,
    (criterion) => Object.hasOwn(HISTORY_SORT_OPTIONS, criterion)
  );
}

export function saveHistorySort(criterion) {
  return writeJson(STORAGE_KEYS.historySort, criterion);
}

// Coloca la ciudad consultada al inicio, con su temperatura, y elimina copias anteriores.
export function addCityToHistory(history, city, temperatureCelsius) {
  const identity = getCityIdentity(city);
  return [
    pickCityData(city, temperatureCelsius),
    ...history.filter((item) => getCityIdentity(item) !== identity)
  ].slice(0, MAX_HISTORY_ITEMS);
}

// Actualiza la temperatura de una ciudad que ya está en el historial sin moverla.
export function updateCityTemperature(history, city, temperatureCelsius) {
  const identity = getCityIdentity(city);
  return history.map((item) =>
    getCityIdentity(item) === identity ? pickCityData(item, temperatureCelsius) : item
  );
}

// Quita del historial únicamente la ciudad solicitada.
export function removeCityFromHistory(history, cityToRemove) {
  const identity = getCityIdentity(cityToRemove);
  return history.filter((city) => getCityIdentity(city) !== identity);
}
