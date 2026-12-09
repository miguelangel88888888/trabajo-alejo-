# Dashboard de clima

Aplicación web responsive para consultar el clima actual de ciudades con las API públicas de Open-Meteo. No necesita API key ni dependencias de npm.

La interfaz usa un tema gótico en blanco y negro, con las ilustraciones proporcionadas distribuidas entre la cabecera, la búsqueda y las tarjetas.

## Ejecutar

Abre la carpeta del proyecto en Visual Studio Code, instala o habilita la extensión Live Server y selecciona **Open with Live Server** sobre `index.html`. Se requiere un servidor local porque la aplicación usa módulos ES.

## Funcionalidades

- Busca ciudades y permite elegir entre resultados con región y país.
- Consulta temperatura, estado del clima en español, velocidad del viento y hora local.
- Guarda las últimas cinco ciudades y las preferencias de temperatura y viento en `localStorage`.
- Permite volver a consultar y eliminar ciudades del historial.
- Ordena el historial por nombre (A-Z o Z-A) o por temperatura (mayor a menor o menor a mayor), y recuerda el orden elegido. La temperatura se guarda en °C para que la comparación sea correcta aunque se cambie de unidad.
- Muestra estados de carga y mensajes de error.

## Estructura

- `index.html`: estructura de la página y punto de entrada de la aplicación.
- `styles.css`: diseño responsive mobile first con CSS Grid y Flexbox.
- `assets/`: ilustraciones góticas usadas en la cabecera, la bienvenida, la búsqueda y las tarjetas.
- `scripts/api/`: acceso a las API de Open-Meteo.
- `scripts/services/`: lógica del clima e interacción con `localStorage`.
- `scripts/ui/`: renderizado de la interfaz.
- `scripts/utils/`: descripciones de códigos meteorológicos, formato de datos, conversión de temperaturas y ordenamiento del historial.
- `scripts/main.js`: eventos y coordinación de la aplicación.
- `scripts/config.js`: endpoints, unidades y valores de configuración.
