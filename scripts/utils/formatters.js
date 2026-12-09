// Presenta medidas con separadores y decimales apropiados para español.
export function formatNumber(value) {
  return new Intl.NumberFormat("es", {
    maximumFractionDigits: 1
  }).format(value);
}

// Extrae la hora local que ya entrega la API para la ciudad consultada.
export function formatLocalMeasurementTime(value) {
  const match = value.match(/T(\d{2}:\d{2})/);
  return match ? match[1] : value;
}

// Combina región y país para distinguir ciudades con el mismo nombre.
export function getCityLocation(city) {
  const parts = [city.admin1, city.country].filter(
    (part, index, list) => typeof part === "string" && part.trim() && list.indexOf(part) === index
  );
  return parts.join(", ") || "Ubicación no disponible";
}

// Genera una clave estable para detectar ciudades repetidas en el historial.
export function getCityIdentity(city) {
  if (city.id !== undefined && city.id !== null) {
    return `id:${city.id}`;
  }
  return [
    city.name?.trim().toLocaleLowerCase(),
    city.country?.trim().toLocaleLowerCase(),
    city.latitude,
    city.longitude
  ].join("|");
}
