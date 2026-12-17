# Teórico de conducir — Permiso B

App web para preparar el examen teórico de conducir (permiso B, España), construida con **React (Vite)** en el frontend y **Node (Express)** en el backend.

## Qué incluye

- **Modo examen**: 30 preguntas aleatorias, temporizador de 30 minutos, máximo 3 fallos para aprobar, navegador de preguntas y corrección completa al entregar.
- **Práctica por temas**: 10 temas (señales, velocidad, prioridad, alcohol y distracciones, seguridad, alumbrado, estacionamiento, documentación y puntos, primeros auxilios y conducción eficiente) con corrección inmediata y explicación en cada respuesta.
- **Galería de señales**: 22 señales españolas dibujadas con SVG (prioridad, prohibición, obligación, peligro e indicación) en tarjetas que se giran para ver su significado.
- **Repaso de fallos**: las preguntas falladas se guardan y vuelven a salir hasta acertarlas dos veces seguidas.
- **Estadísticas e historial**: exámenes hechos, aprobados, media de fallos y últimos resultados.
- Banco de **100 preguntas** con explicación, servidas desde el backend por API REST. El progreso se guarda en el `localStorage` del navegador.

## Cómo ejecutarla en local

Requisitos: Node.js 18 o superior.

```bash
npm install
npm run dev
```

Esto arranca a la vez el backend (Express, puerto 3001) y el frontend (Vite, puerto 5173). Abre http://localhost:5173 en el navegador.

### Producción

```bash
npm run build   # genera el build de React en client/dist
npm start       # Express sirve la API y el frontend en http://localhost:3001
```

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/topics` | Temas disponibles con su número de preguntas |
| GET | `/api/questions?topic=senales` | Preguntas filtrables por tema, con las opciones barajadas en cada llamada (`options: [{id, text}]`, `correctId` y explicación) |
| GET | `/api/exam` | 30 preguntas aleatorias con las opciones barajadas, sin revelar las respuestas |
| POST | `/api/exam/grade` | Corrige un examen: recibe `{ "answers": { "idPregunta": idOpcion } }` (el `id` de la opción elegida, estable aunque se baraje el orden) |

## Estructura

```
teorico-conducir-react/
├── package.json          # scripts raíz: dev, build, start
├── client/               # frontend React + Vite
│   └── src/
│       ├── App.jsx       # pantallas: inicio, examen, práctica, repaso
│       ├── Signals.jsx   # galería de señales SVG con tarjetas que se giran
│       ├── main.jsx
│       └── styles.css
└── server/               # backend Express
    ├── index.js          # API REST y servidor del build en producción
    └── data/
        └── questions.json  # banco de preguntas
```

## Tecnologías

- React 18 + Vite 6
- Node.js + Express 4
- npm workspaces y concurrently para el monorepo
