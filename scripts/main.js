import { findCities, getCityWeather } from "./services/weather-service.js";
import {
  addCityToHistory,
  loadHistory,
  loadHistorySort,
  loadTemperatureUnit,
  loadWindUnit,
  removeCityFromHistory,
  saveHistory,
  saveHistorySort,
  saveTemperatureUnit,
  saveWindUnit,
  updateCityTemperature
} from "./services/storage-service.js";
import {
  hideCityResults,
  hideWeather,
  renderCityResults,
  renderHistory,
  renderWeather,
  setLoading,
  setSelections,
  setStatus
} from "./ui/render.js";
import { sortHistory } from "./utils/history-sort.js";

const searchForm = document.querySelector("#city-search");
const cityInput = document.querySelector("#city-name");
const temperatureUnitSelect = document.querySelector("#temperature-unit");
const windUnitSelect = document.querySelector("#wind-unit");
const historySortSelect = document.querySelector("#history-sort");

// Única fuente de verdad: historial, preferencias y ciudad activa.
// El historial se guarda siempre de la más reciente a la más antigua;
// el orden elegido solo cambia cómo se muestra.
const state = {
  history: loadHistory(),
  historySort: loadHistorySort(),
  temperatureUnit: loadTemperatureUnit(),
  windUnit: loadWindUnit(),
  selectedCity: null
};

// Prepara los controles y dibuja el historial inicial.
setSelections(state.temperatureUnit, state.windUnit, state.historySort);
showHistory();

searchForm.addEventListener("submit", handleSearch);
temperatureUnitSelect.addEventListener("change", handleTemperatureUnitChange);
windUnitSelect.addEventListener("change", handleWindUnitChange);
historySortSelect.addEventListener("change", handleHistorySortChange);

// Dibuja el historial con el orden y la unidad de temperatura actuales.
function showHistory() {
  renderHistory(
    sortHistory(state.history, state.historySort),
    state.temperatureUnit,
    loadCityWeather,
    deleteHistoryCity
  );
}

// Avisa en pantalla si algo no pudo guardarse en el navegador.
function warnIfNotSaved(saved, description) {
  if (!saved) {
    setStatus(`No se pudo guardar ${description} en este navegador.`, "error");
  }
  return saved;
}

// Valida la búsqueda, consulta la geocodificación y decide el siguiente paso.
async function handleSearch(event) {
  event.preventDefault();
  const query = cityInput.value.trim();
  hideCityResults();

  if (query.length < 2) {
    setStatus("Escribe al menos 2 caracteres para buscar una ciudad.", "error");
    cityInput.focus();
    return;
  }

  let cities;
  setLoading(true, "Buscando ciudades...", "Buscando...");
  try {
    cities = await findCities(query);
  } catch (error) {
    console.error("Falló la búsqueda de ciudades.", error);
    setStatus("Ocurrió un error al buscar ciudades. Revisa tu conexión e intenta de nuevo.", "error");
    return;
  } finally {
    setLoading(false);
  }

  if (cities.length === 0) {
    setStatus("No se encontró ninguna ciudad con ese nombre.", "error");
    return;
  }
  if (cities.length > 1) {
    renderCityResults(cities, loadCityWeather);
    setStatus("Hay varios resultados. Selecciona la ciudad correcta.", "info");
    return;
  }
  await loadCityWeather(cities[0]);
}

// Obtiene y presenta el clima de una ciudad.
// moveToTop = true: la ciudad pasa al inicio del historial (consulta nueva).
// moveToTop = false: solo se actualiza su temperatura (cambio de unidades).
async function loadCityWeather(city, moveToTop = true) {
  const { temperatureUnit, windUnit } = state;
  state.selectedCity = city;
  hideCityResults();
  hideWeather();
  setLoading(true, "Cargando información del clima...");

  try {
    const weather = await getCityWeather(city, temperatureUnit, windUnit);
    renderWeather(city, weather, temperatureUnit, windUnit);

    state.history = moveToTop
      ? addCityToHistory(state.history, city, weather.temperatureCelsius)
      : updateCityTemperature(state.history, city, weather.temperatureCelsius);
    showHistory();

    if (warnIfNotSaved(saveHistory(state.history), "el historial")) {
      setStatus(`Clima actualizado para ${city.name}.`, "success");
    }
  } catch (error) {
    console.error(`No se pudo consultar el clima de ${city.name}.`, error);
    setStatus("No fue posible obtener el clima. Intenta de nuevo.", "error");
  } finally {
    setLoading(false);
  }
}

// Elimina una entrada del historial y guarda la lista actualizada.
function deleteHistoryCity(city) {
  state.history = removeCityFromHistory(state.history, city);
  showHistory();
  if (warnIfNotSaved(saveHistory(state.history), "el historial")) {
    setStatus(`${city.name} se eliminó del historial.`, "info");
  }
}

// Vuelve a consultar la ciudad activa con las unidades nuevas.
async function refreshSelectedCity() {
  if (state.selectedCity) {
    await loadCityWeather(state.selectedCity, false);
  } else {
    setStatus("Preferencia actualizada y guardada en este dispositivo.", "success");
  }
}

// Guarda la unidad de temperatura, redibuja el historial y refresca el clima.
async function handleTemperatureUnitChange() {
  state.temperatureUnit = temperatureUnitSelect.value;
  const saved = saveTemperatureUnit(state.temperatureUnit);
  showHistory();
  await refreshSelectedCity();
  warnIfNotSaved(saved, "la preferencia de temperatura");
}

// Guarda la unidad de viento y refresca el clima.
async function handleWindUnitChange() {
  state.windUnit = windUnitSelect.value;
  const saved = saveWindUnit(state.windUnit);
  await refreshSelectedCity();
  warnIfNotSaved(saved, "la preferencia de velocidad del viento");
}

// Cambia el orden del historial y lo recuerda para la próxima visita.
function handleHistorySortChange() {
  state.historySort = historySortSelect.value;
  showHistory();
  warnIfNotSaved(saveHistorySort(state.historySort), "el orden del historial");
}
