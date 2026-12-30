# CONCENTRACIÓN — Encuentra la pareja

Juego interactivo de memoria con **40 cartas y 20 parejas**, diseñado para
actividades de integración de la Iglesia Adventista del Séptimo Día.

El juego muestra números en la cara frontal de las cartas y nombres de
personas, ministerios, departamentos, clubes y organizaciones en la cara
posterior. En Configuración puedes elegir una partida de 30 o 40 cartas.

---

## ▶️ Cómo ejecutarlo

Requisitos: [Node.js](https://nodejs.org/) 18 o superior (recomendado 20+).

```bash
# 1. Instalar dependencias (solo la primera vez)
npm install

# 2. Modo desarrollo (recarga automática)
npm run dev
#    Abre la dirección que indica la terminal (normalmente http://localhost:5173)

# 3. Verificación automática del motor (40 cartas, 20 parejas, estados...)
npm run verify

# 4. Compilar la versión final
npm run build
```

### 📦 Compilar y compartir

`npm run build` genera la carpeta `dist/` con un **único archivo
`index.html` autocontenido** (JS y CSS incrustados, sin dependencias
externas más allá de la fuente de Google). Ese archivo se puede:

- Copiar y renombrar como `CONCENTRACION.html`.
- Abrir con doble clic en cualquier computadora moderna.
- Compartir por correo, USB o nube.
- Publicar en cualquier hosting estático (Netlify, GitHub Pages, etc.).

> La fuente Inter se carga desde Google Fonts; si no hay internet, el juego
> usa la fuente del sistema y sigue funcionando igual.

Para previsualizar la compilación:

```bash
npm run preview
```

### 🌐 Publicar en GitHub Pages

El flujo `.github/workflows/deploy.yml` verifica el juego, genera `dist/` y
lo publica automáticamente cuando se actualiza la rama `main`. Para
habilitarlo:

1. Sube el proyecto a un repositorio de GitHub en la rama `main`.
2. En **Settings → Pages → Build and deployment**, selecciona **GitHub Actions**.
3. Consulta la URL publicada en **Actions**, en la ejecución del flujo.

---

## ✏️ Cómo cambiar los nombres (sin tocar la lógica)

Todos los nombres están en **un solo archivo**:

```
src/data/gameContent.js
```

Cada elemento tiene esta forma:

```js
{
  id: 'pair-01',          // Identificador único de la pareja
  name: 'Asociación',     // Nombre completo (cara de la carta)
  shortName: 'Asociación',// Nombre corto para pantallas pequeñas (opcional)
  icon: 'association',    // Símbolo (opcional, ver lista más abajo)
  image: null             // Ruta de imagen (opcional), ej. '/images/logo.png'
}
```

Para usar los nombres definitivos:

1. Abre `src/data/gameContent.js`.
2. Reemplaza los 20 elementos por los nombres reales.
3. Mantén **exactamente 20 elementos** con `id` únicos y `name` únicos.
4. Ejecuta `npm run verify` para comprobar que todo quedó correcto.
5. Ejecuta `npm run build` y comparte el nuevo `dist/index.html`.

No es necesario modificar componentes, estilos ni el motor del juego.

### Símbolos disponibles

`association`, `church`, `board`, `elders`, `deacons`, `sabbath`, `music`,
`personal`, `children`, `women`, `men`, `youth`, `youngPeople`,
`conquistadores`, `adventurers`, `guides`, `default`.

Para usar una imagen propia: colócala en `public/images/` y escribe en
`image` la ruta `/images/mi-imagen.png` (en el build final las imágenes
deben viajar junto al HTML si se usa una compilación no incrustada; para
el archivo único se recomienda usar símbolos o imágenes pequeñas).

---

## 🎮 Características

- **40 cartas / 20 parejas** con aleatorización Fisher–Yates en cada partida.
- **Modo corto opcional** de 30 cartas / 15 parejas, seleccionable en
  Configuración.
- **Máquina de estados** (READY, ONE_SELECTED, CHECKING, MATCHED,
  MISMATCH, PAUSED, COMPLETED) que impide selecciones inválidas.
- **Movimientos correctos**: un movimiento = una pareja de cartas.
- **Cronómetro** que inicia con la primera carta, se pausa y se detiene al
  completar.
- **Progreso en porcentaje** y parejas restantes.
- **Animaciones** de reparto, giro 3D, acierto, error y celebración.
- **Sonidos sintetizados** con WebAudio (no requiere archivos) con
  volumen y activación en Configuración.
- **Récord** de mejor tiempo y movimientos guardado en el navegador.
- **Diseño responsive**: escritorio 10×3 o 10×4 según el modo; tablets y
  teléfonos con filas completas y distribución adaptada.
- **Barajado sin parejas vecinas**, también en diagonal y en todos los tamaños.
- **Accesibilidad**: etiquetas ARIA, navegación por teclado, foco visible,
  `prefers-reduced-motion` e interruptor de animación reducida.
- **Pausa automática** al cambiar de pestaña.

---

## 🗂️ Arquitectura

```
juego/
├── index.html
├── package.json
├── vite.config.js
├── scripts/
│   └── verify.mjs            # Pruebas del motor (criterios de aceptación)
├── public/                   # Imágenes / iconos / sonidos opcionales
└── src/
    ├── main.jsx
    ├── App.jsx               # Navegación entre pantallas
    ├── components/
    │   ├── Card.jsx          # Carta individual con giro 3D
    │   ├── GameBoard.jsx     # Tablero
    │   ├── GameHeader.jsx    # Cabecera
    │   ├── GameStats.jsx     # Movimientos, parejas, tiempo, progreso
    │   ├── GameControls.jsx  # Botones de control
    │   ├── PauseOverlay.jsx
    │   ├── VictoryScreen.jsx
    │   ├── InstructionsModal.jsx
    │   ├── Confetti.jsx
    │   └── Symbol.jsx        # Iconos SVG
    ├── pages/
    │   ├── Home.jsx
    │   ├── Game.jsx
    │   └── Settings.jsx
    ├── hooks/
    │   ├── useMemoryGame.js  # Motor: estados, timer, bloqueos
    │   └── useSettings.js    # Preferencias persistidas
    ├── data/
    │   └── gameContent.js    # ✏️  EDITAR NOMBRES AQUÍ
    ├── utils/
    │   ├── shuffle.js
    │   ├── generateCards.js
    │   ├── gameLogic.js      # Estados, comparación, progreso, tiempo
    │   ├── sound.js          # Efectos WebAudio
    │   └── storage.js        # Récord local
    └── styles/
        ├── global.css
        ├── game.css
        └── animations.css
```

---

## 🎨 Identidad visual

| Elemento | Color |
|---|---|
| Fondo principal | `#FFFFFF` |
| Fondo secundario | `#F4F5F6` |
| Texto principal | `#111111` |
| Texto secundario | `#73777D` |
| Superficie de cartas | `#C8D2D9` |
| Acento principal | `#245C48` |
| Bordes | `#E5E7EB` |

Tipografía: **Inter** (con pila del sistema como respaldo).
Sin degradados, sin glassmorphism, sin neón.

---

**CONCENTRACIÓN — Encuentra la pareja.**
