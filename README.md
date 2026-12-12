# GymMax: app de entrenamiento (PWA)

App web para planificar entrenamientos, registrar series, repeticiones y peso,
aplicar sobrecarga progresiva y ver la evolución. Funciona sin conexión y se
puede instalar en el móvil como una app ("Agregar a pantalla de inicio").

No necesita servidor ni base de datos: todos los datos se guardan en el
navegador de cada persona (localStorage). Se recomienda exportar una copia de
seguridad (Ajustes > Exportar) de vez en cuando.

## Funciones principales
- Registro de entrenamientos: series, repeticiones, peso y esfuerzo (RIR / RPE).
- Sobrecarga progresiva automática y estimación de 1RM.
- Temporizador de descanso con sonido y vibración.
- Rutinas personalizadas o plan inicial Push / Pull / Piernas.
- Biblioteca de más de 1.300 ejercicios en español, con instrucciones y animaciones.
- Mapa muscular, estadísticas, historial, récords personales y mapa de constancia.
- Copia de seguridad en JSON e importación desde FitNotes, Strong y Hevy.
- Tema claro y oscuro, color de acento y varios idiomas (español por defecto).

## Publicar
Es un sitio estático. Sigue la guía PDF "EMPIEZA AQUI". Resumen para Vercel o Netlify:
- Comando de compilación: `npm run build`
- Carpeta publicada: `dist`
- No hace falta ninguna variable de entorno.

## Personalizar
- Nombre: busca y reemplaza "GymMax" en `index.html`, `public/manifest.json`
  y en los textos de `src/` (ver la guía).
- Iconos: `public/icon-180.png` y `public/icon-512.png` (mismo tamaño y nombre).
- Color principal: Ajustes > Apariencia dentro de la app, o el archivo `src/index.css`.
- Textos: `src/locales/es.js` (interfaz) y `src/locales/es-exercises.js` (ejercicios).

## Probar en tu ordenador (opcional)
```bash
npm install
npm run dev
```
Pruebas automáticas: `npm test`.

Licencia del código original: AGPL-3.0-or-later (ver la guía).
