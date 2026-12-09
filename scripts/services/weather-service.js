import { fetchCurrentWeather, searchCities } from "../api/open-meteo.js";
import { describeWeatherCode } from "../utils/weather-codes.js";
import { toCelsius } from "../utils/temperature.js";

// Proporciona a la aplicación las coincidencias devueltas por la API.
export async function findCities(query) {
  return searchCities(query);
}

// Convierte la respuesta de Open-Meteo al formato simple que usa la interfaz.
// También calcula la temperatura en °C para poder ordenar el historial.
export async function getCityWeather(city, temperatureUnit, windUnit) {
  const current = await fetchCurrentWeather(city, temperatureUnit, windUnit);
  return {
    temperature: current.temperature_2m,
    temperatureCelsius: toCelsius(current.temperature_2m, temperatureUnit),
    windSpeed: current.wind_speed_10m,
    description: describeWeatherCode(current.weather_code),
    time: current.time
  };
}
