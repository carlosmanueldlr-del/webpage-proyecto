# Tyrano, demo de reservas

Demo de Notable Labs. HTML, CSS y JavaScript sin dependencias ni compilación: abre `index.html`.

- `js/datos.js`: horario, zonas, cupos, reglas, menú y fotos.
- `js/estado.js`: motor de cupo, datos demo y guardado en `localStorage`.
- `js/cliente.js`: inicio, menú y reservas.
- `js/equipo.js`: hostess, menú editable y resumen.
- `js/app.js`: rutas y eventos.

Rutas: `#inicio`, `#menu`, `#reservar`, `#panel`, `#carta`, `#resumen`.

"Simular viernes 20:15" fija el reloj en pleno servicio para presentar a cualquier hora. "Reiniciar" restaura los datos.
Con dos ventanas del mismo navegador abiertas (cliente y equipo), los cambios se ven en ambas; para eso conviene servir la carpeta, por ejemplo con `npx serve tyrano`.

Son de muestra los cupos por zona, la duración de mesa, la última reserva, las reservas y casi todo el menú.

Fotos de Unsplash (licencia Unsplash), de muestra. Tipografías: Bodoni Moda e Instrument Sans (OFL).
