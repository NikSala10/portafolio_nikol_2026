# Portafolio — Nikol Salamanca

Portafolio personal de **Nikol Salamanca**, estudiante de Diseño de Medios Interactivos
(Universidad Icesi): UX/UI, desarrollo frontend, motion graphics y diseño gráfico.

Hecho con **[Astro](https://astro.build)** y **Tailwind CSS 4**, sin librerías de animación:
todo el movimiento está escrito a mano (CSS, `requestAnimationFrame` y WebGL).

---

## ✦ Qué tiene la página

| Sección | Qué hace |
| --- | --- |
| **Pantalla de carga** | El logotipo (N + "nikol salamanca") se dibuja trazo a trazo y se rellena. Botones Pausa / Repetir / Saltar intro. |
| **Navbar** | Fija arriba, con anclas a cada sección, sección activa resaltada y botón **ES / EN**. Menú hamburguesa en celular. |
| **Inicio** | Logotipo "portafolio" con **distorsión líquida** suave detrás (WebGL): una estela de color al mover el mouse. |
| **Sobre mí** | Carpeta "Estudiante de Diseño de Medios Interactivos" y carnet con péndulo. |
| **Lo que me mueve** | Cuatro notas que se **apilan al hacer scroll**, con índice fijo y stickers de naturaleza. |
| **Software** | Íconos de herramientas de diseño y de código. |
| **Lo que Ofrezco** | Ventana de navegador con las 5 tarjetas de servicios (texto traducible sobre el papel). |
| **Proyectos** | Carpeta con polaroids que **salen al hacer scroll** y siguen al mouse. |
| **Carrusel de proyectos** | Recorrido **horizontal con parallax**: el cielo pasa de día a atardecer, con nubes, colinas, sol y plantas a distintas profundidades. Agrupado por categorías: UX/UI, UX research, Web & Frontend, Diseño gráfico y Video & motion. |
| **Contacto y footer** | Llamado a la acción, redes y derechos. |

**Además:**

- **Bilingüe (ES / EN)** sin recargar; el idioma elegido se recuerda.
- **Responsive:** en pantallas de menos de 1024 px las secciones tienen su propia versión para
  celular y tablet.
- **Accesible:** respeta *reducir movimiento* del sistema (las animaciones se detienen y el
  carrusel pasa a scroll horizontal normal), textos alternativos, foco visible y navegación con
  teclado.
- La página **siempre abre arriba**, aunque se recargue a mitad de scroll.

---

## 1. Requisitos

- **Node.js 22.12 o superior** → <https://nodejs.org> (versión LTS). Comprobar: `node -v`
- Un editor, por ejemplo **VS Code** (sugiere la extensión de Astro al abrir el proyecto).

## 2. Cómo correr el proyecto

```sh
npm install      # solo la primera vez: descarga las dependencias
npm run dev      # servidor de desarrollo → http://localhost:4321
```

Cada vez que guardas un archivo la página se actualiza sola. Para detener: `Ctrl + C`.

| Comando           | Qué hace                                                    |
| ----------------- | ----------------------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo con recarga automática.              |
| `npm run build`   | Genera el sitio final en `dist/`.                           |
| `npm run preview` | Sirve `dist/` para revisar la versión final.                |
| `npm run check`   | Revisa errores de TypeScript / Astro.                       |

## 3. Publicarlo en internet

`npm run build` crea **`dist/`**, un sitio estático que se puede subir a cualquier hosting:

- **Netlify** o **Vercel**: conecta el repositorio. Build: `npm run build` · salida: `dist`.
- **GitHub Pages**: <https://docs.astro.build/es/guides/deploy/github/>

> ⚠️ Antes de publicar, lee **[Fuentes y licencias](#7-fuentes-y-licencias)**.

---

## 4. Cómo editar lo más común

### Proyectos → `src/data/projects.ts` y `src/data/links.ts`

- Cada proyecto tiene `id`, `title`, `band` (categoría), `tags` y descripción en `es` / `en`.
- El **orden** del archivo es el orden en el carrusel.
- El enlace va en `links.ts` con el mismo `id`. El texto del botón ("Ver en Behance",
  "Ver sitio", "Ver video"…) se elige solo según el enlace.
- La portada va en `public/assets/projects/covers/<id>.webp` (proporción **808 × 632**).
- Las categorías (nombre, color, orden) están en `bands`, al inicio de `projects.ts`.

### Textos e idiomas

- Los textos visibles usan el componente **`<T es="…" en="…" />`** (`src/components/T.astro`).
  Para texto animado letra a letra: `<SplitText text="…" en="…" />`.
- Para atributos (alt, aria-label) se usan `data-es-alt` / `data-en-alt`, etc.
- La lógica del cambio de idioma está en `src/scripts/i18n.ts`.

### Redes y correo → `src/data/links.ts` (objeto `social`)

---

## 5. Cómo está organizado

```
portafolio-nikol/
├── public/
│   ├── assets/
│   │   ├── portada/ about/ bring/ projects/ contact/ footer/   Imágenes por sección
│   │   ├── projects/covers/   Portadas del carrusel (808 × 632)
│   │   ├── nature/            Nubes, plantas, colinas y pasto (SVG)
│   │   └── shared/            Estrellas, lanyard y otras imágenes compartidas
│   ├── fonts/                 Borscha y Nelphim
│   └── favicon.svg            La "N" del logo
├── src/
│   ├── pages/index.astro      Une todas las secciones en orden
│   ├── layouts/Layout.astro   <head>, título, escala del lienzo, idioma y scroll inicial
│   ├── components/
│   │   ├── Loader.astro       Pantalla de carga (logo que se dibuja)
│   │   ├── Navbar.astro       Navbar fija + selector de idioma
│   │   ├── T.astro            Texto bilingüe
│   │   ├── SplitText.astro    Texto dividido en letras para animarlo
│   │   ├── Polaroid.astro     Polaroid de la carpeta
│   │   └── sections/
│   │       ├── Portada.astro           Logo "portafolio" + distorsión líquida
│   │       ├── About.astro             Sobre mí
│   │       ├── Differential.astro      Lo que me mueve (notas apiladas)
│   │       ├── Software.astro          Herramientas
│   │       ├── WhatIBring.astro        Lo que Ofrezco
│   │       ├── Projects.astro          Carpeta con polaroids
│   │       ├── ProjectsCarousel.astro  Carrusel horizontal por categorías
│   │       ├── Contact.astro           Contacto
│   │       └── Footer.astro            Footer
│   ├── data/
│   │   ├── projects.ts        ⭐ Proyectos y categorías
│   │   ├── links.ts           ⭐ Enlaces de proyectos, redes y correo
│   │   └── loader-glyphs.json Contornos del logo para la pantalla de carga
│   ├── scripts/
│   │   ├── i18n.ts            Cambio de idioma
│   │   ├── reveal.ts          Animaciones de entrada al hacer scroll
│   │   ├── parallax.ts        Parallax de elementos con data-parallax
│   │   ├── carousel.ts        Motor del carrusel horizontal
│   │   ├── folder.ts          Animación de la carpeta de polaroids
│   │   ├── liquid.ts          Distorsión líquida (WebGL) del inicio
│   │   ├── pendulum.ts        Péndulo del carnet
│   │   └── polaroid-drop.ts   Caída de polaroids (versión anterior, ya no se usa)
│   └── styles/global.css      Colores, fuentes, animaciones y escala del lienzo
└── package.json
```

## 6. Cómo funciona el diseño

- Las secciones originales están maquetadas sobre un **lienzo de 1440 px** (como en Figma) que
  se escala con `zoom` al ancho de la pantalla (`--k` en `Layout.astro`).
- En pantallas de **menos de 1024 px**, esas secciones se reemplazan por una versión para
  celular/tablet (o se recortan a su contenido con `data-crop`), para que el texto se lea bien.
- Las secciones nuevas (Lo que me mueve, carrusel) son responsive con CSS normal.
- **Paleta:** azul `#0074e5`, papel `#f1f1f1`, cielo `#86b6f0`, lila `#a07dd6`,
  verde `#2bb5a8`, naranja `#f69920`.
- **Tipografías:** Borscha (títulos), Nelphim (subtítulos), Oleo Script Swash Caps (acentos
  y la "N"), Montserrat (texto).

## 7. Fuentes y licencias

- **Borscha Bold** (Glyphminds Studios): versión **demo, solo uso personal**. No incluye tildes
  ni ñ (caen a Montserrat Bold). Si el sitio se usa con fines comerciales, hay que comprar la
  licencia.
- **Nelphim** (Unblast): uso personal y comercial.
- **Montserrat** y **Oleo Script Swash Caps**: Google Fonts (SIL Open Font License), instaladas
  con `@fontsource`.
- Las portadas de proyectos vienen de Behance (proyectos propios), YouTube y capturas de los
  sitios publicados.
