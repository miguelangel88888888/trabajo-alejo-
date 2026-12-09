import { MAX_HISTORY_ITEMS, TEMPERATURE_UNITS, WIND_UNITS } from "../config.js";
import {
  formatLocalMeasurementTime,
  formatNumber,
  getCityLocation
} from "../utils/formatters.js";
import { fromCelsius } from "../utils/temperature.js";

let loading = false;

// Guarda referencias a los elementos que la interfaz actualiza dinámicamente.
const elements = {
  form: document.querySelector("#city-search"),
  searchButton: document.querySelector("#search-button"),
  status: document.querySelector("#app-status"),
  results: document.querySelector("#city-results"),
  resultsList: document.querySelector("#city-results-list"),
  weatherPanel: document.querySelector("#weather-panel"),
  weatherCity: document.querySelector("#weather-city"),
  weatherLocation: document.querySelector("#weather-location"),
  weatherTemperature: document.querySelector("#weather-temperature"),
  weatherDescription: document.querySelector("#weather-description"),
  weatherWind: document.querySelector("#weather-wind"),
  weatherTime: document.querySelector("#weather-time"),
  historyList: document.querySelector("#history-list"),
  historyEmpty: document.querySelector("#history-empty"),
  historyCount: document.querySelector("#history-count"),
  historySort: document.querySelector("#history-sort"),
  temperatureUnit: document.querySelector("#temperature-unit"),
  windUnit: document.querySelector("#wind-unit")
};

// Muestra un aviso accesible. La región siempre existe en la página
// (aunque esté vacía) para que los lectores de pantalla anuncien cada cambio.
export function setStatus(message, type = "info") {
  elements.status.textContent = message;
  elements.status.className = message ? `status-message status-message--${type}` : "status-message";
}

// Desactiva controles durante peticiones y comunica el estado de carga.
// buttonLabel es el texto que muestra el botón mientras se espera.
export function setLoading(isLoading, message = "", buttonLabel = "Consultando...") {
  loading = Boolean(isLoading);
  elements.form.setAttribute("aria-busy", String(loading));
  elements.searchButton.disabled = loading;
  elements.searchButton.textContent = loading ? buttonLabel : "Buscar";
  elements.temperatureUnit.disabled = loading;
  elements.windUnit.disabled = loading;
  for (const button of document.querySelectorAll("[data-async-action]")) {
    button.disabled = loading;
  }
  if (loading && message) {
    setStatus(message, "loading");
  }
}

// Sincroniza los selectores con las preferencias guardadas.
export function setSelections(temperatureUnit, windUnit, historySort) {
  elements.temperatureUnit.value = temperatureUnit;
  elements.windUnit.value = windUnit;
  elements.historySort.value = historySort;
}

// Oculta los datos anteriores cuando ya no corresponden a la consulta actual.
export function hideWeather() {
  elements.weatherPanel.hidden = true;
}

// Limpia la lista de coincidencias antes de una búsqueda nueva.
export function hideCityResults() {
  elements.results.hidden = true;
  elements.resultsList.replaceChildren();
}

// Construye una etiqueta segura con nombre, región y país de una ciudad.
function createCityLabel(city) {
  const wrapper = document.createElement("span");
  wrapper.className = "city-label";
  const name = document.createElement("strong");
  name.textContent = city.name;
  const location = document.createElement("span");
  location.textContent = getCityLocation(city);
  wrapper.append(name, location);
  return wrapper;
}

// Muestra botones para que el usuario elija entre resultados coincidentes.
export function renderCityResults(cities, onSelect) {
  elements.resultsList.replaceChildren();
  for (const city of cities) {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = "result-button";
    button.dataset.asyncAction = "true";
    button.disabled = loading;
    button.append(createCityLabel(city));
    button.addEventListener("click", () => onSelect(city));
    item.append(button);
    elements.resultsList.append(item);
  }
  elements.results.hidden = cities.length === 0;
}

// Actualiza la tarjeta con clima, unidades y hora local de la medición.
export function renderWeather(city, weather, temperatureUnit, windUnit) {
  const temperature = TEMPERATURE_UNITS[temperatureUnit];
  const wind = WIND_UNITS[windUnit];
  elements.weatherCity.textContent = city.name;
  elements.weatherLocation.textContent = getCityLocation(city);
  elements.weatherTemperature.textContent = `${formatNumber(weather.temperature)} ${temperature.label}`;
  elements.weatherDescription.textContent = weather.description;
  elements.weatherWind.textContent = `${formatNumber(weather.windSpeed)} ${wind.label}`;
  elements.weatherTime.textContent = formatLocalMeasurementTime(weather.time);
  elements.weatherPanel.hidden = false;
}

// Texto de la temperatura guardada, convertida a la unidad seleccionada.
function formatHistoryTemperature(city, temperatureUnit) {
  if (!Number.isFinite(city.temperatureCelsius)) {
    return "Sin dato";
  }
  const value = fromCelsius(city.temperatureCelsius, temperatureUnit);
  return `${formatNumber(value)} ${TEMPERATURE_UNITS[temperatureUnit].label}`;
}

// Construye una entrada del historial con acciones de consultar y eliminar.
function createHistoryItem(city, temperatureUnit, onSelect, onRemove) {
  const item = document.createElement("li");
  item.className = "history-item";
  const temperatureText = formatHistoryTemperature(city, temperatureUnit);

  const selectButton = document.createElement("button");
  selectButton.type = "button";
  selectButton.className = "history-city";
  selectButton.dataset.asyncAction = "true";
  selectButton.disabled = loading;
  selectButton.append(createCityLabel(city));
  selectButton.setAttribute(
    "aria-label",
    `Consultar clima de ${city.name}, ${getCityLocation(city)}. Última temperatura: ${temperatureText}`
  );
  selectButton.addEventListener("click", () => onSelect(city));

  const temperature = document.createElement("span");
  temperature.className = "history-temperature";
  temperature.setAttribute("aria-hidden", "true");
  temperature.textContent = temperatureText;

  const removeButton = document.createElement("button");
  removeButton.type = "button";
  removeButton.className = "button button-remove";
  removeButton.dataset.asyncAction = "true";
  removeButton.disabled = loading;
  removeButton.textContent = "Eliminar";
  removeButton.setAttribute("aria-label", `Eliminar ${city.name} del historial`);
  removeButton.addEventListener("click", () => onRemove(city));

  item.append(selectButton, temperature, removeButton);
  return item;
}

// Dibuja el historial (ya ordenado) y actualiza su contador y mensaje vacío.
export function renderHistory(history, temperatureUnit, onSelect, onRemove) {
  elements.historyList.replaceChildren();
  for (const city of history) {
    elements.historyList.append(createHistoryItem(city, temperatureUnit, onSelect, onRemove));
  }
  elements.historyEmpty.hidden = history.length > 0;
  elements.historySort.disabled = history.length < 2;
  elements.historyCount.textContent = `${history.length}/${MAX_HISTORY_ITEMS}`;
}
