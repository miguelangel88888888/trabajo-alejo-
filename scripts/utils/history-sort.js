// Compara nombres en español sin distinguir mayúsculas ni tildes.
function compareNames(a, b) {
  return a.name.localeCompare(b.name, "es", { sensitivity: "base" });
}

// Compara temperaturas; las ciudades sin temperatura guardada van al final.
function compareTemperatures(a, b, direction) {
  const aHasValue = Number.isFinite(a.temperatureCelsius);
  const bHasValue = Number.isFinite(b.temperatureCelsius);
  if (!aHasValue && !bHasValue) return 0;
  if (!aHasValue) return 1;
  if (!bHasValue) return -1;
  return (a.temperatureCelsius - b.temperatureCelsius) * direction;
}

// Devuelve una copia ordenada del historial sin modificar el original,
// que siempre se guarda de la más reciente a la más antigua.
export function sortHistory(history, criterion) {
  const copy = [...history];
  switch (criterion) {
    case "name-asc":
      return copy.sort(compareNames);
    case "name-desc":
      return copy.sort((a, b) => compareNames(b, a));
    case "temperature-desc":
      return copy.sort((a, b) => compareTemperatures(a, b, -1));
    case "temperature-asc":
      return copy.sort((a, b) => compareTemperatures(a, b, 1));
    default:
      return copy;
  }
}
