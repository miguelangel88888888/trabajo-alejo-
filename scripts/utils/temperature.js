// Convierte una temperatura a grados Celsius para poder compararlas entre sí.
export function toCelsius(value, unit) {
  return unit === "fahrenheit" ? (value - 32) * 5 / 9 : value;
}

// Convierte grados Celsius a la unidad que el usuario tiene seleccionada.
export function fromCelsius(value, unit) {
  return unit === "fahrenheit" ? value * 9 / 5 + 32 : value;
}
