# Portafolio — Nikol Salamanca


## 1. Requisitos

- **Node.js 22.12 o superior** → descárgalo en <https://nodejs.org> (versión LTS).
  Para comprobar la versión instalada: `node -v`
- Un editor, por ejemplo **VS Code** (al abrir el proyecto te sugerirá la extensión de Astro).

## 2. Cómo correr el proyecto

Abre una terminal **dentro de la carpeta del proyecto** y ejecuta:

```sh
npm install      # solo la primera vez: descarga las dependencias (crea node_modules/)
npm run dev      # abre el servidor de desarrollo
```

Luego entra a **<http://localhost:4321>** en el navegador. Cada vez que guardes un archivo, la
página se actualiza sola. Para detener el servidor: `Ctrl + C` en la terminal.

### Otros comandos

| Comando           | Qué hace                                                              |
| ----------------- | --------------------------------------------------------------------- |
| `npm run dev`     | Servidor de desarrollo con recarga automática.                         |
| `npm run build`   | Genera la versión final del sitio en la carpeta `dist/`.               |
| `npm run preview` | Sirve la carpeta `dist/` para revisar la versión final antes de subirla. |
| `npm run check`   | Revisa que no haya errores de código (TypeScript / Astro).              |

## 3. Publicarlo en internet

`npm run build` crea la carpeta **`dist/`**: es un sitio estático (HTML, CSS, JS e imágenes),
así que se puede subir a cualquier hosting. Las opciones gratuitas más fáciles:

- **Netlify** o **Vercel**: conecta el repositorio de GitHub (o arrastra la carpeta `dist/` en
  Netlify Drop). Comando de build: `npm run build` · carpeta de salida: `dist`.
- **GitHub Pages**: sigue la guía oficial de Astro →
  <https://docs.astro.build/es/guides/deploy/github/>

> ⚠️ Antes de publicar, lee la sección **[Fuentes y licencias](#7-fuentes-y-licencias)**.

---

## 4. Cómo está organizado

```
portafolio-nikol/
├── public/                    Archivos que se sirven tal cual
│   ├── assets/                Imágenes exportadas de Figma, por sección
│   │   ├── portada/ about/ bring/ projects/ contact/ footer/
│   │   └── shared/            Imágenes repetidas en varias secciones (estrellas, lanyard…)
│   └── fonts/                 Borscha y Nelphim (no están en Google Fonts)
├── src/
│   ├── pages/index.astro      La página: une todas las secciones en orden
│   ├── layouts/Layout.astro   <head>, título, descripción y la escala del lienzo
│   ├── components/
│   │   ├── sections/          Una sección del diseño por archivo
│   │   │   ├── Portada.astro        Logo "portafolio"
│   │   │   ├── About.astro          Carpeta "Estudiante de…", carnet y software
│   │   │   ├── WhatIBring.astro     Ventana con las 5 tarjetas de servicios
│   │   │   ├── Projects.astro       Título + carpeta con el abanico de polaroids
│   │   │   ├── ProjectsGrid.astro   Collage de polaroids
│   │   │   ├── Contact.astro        "Transformemos ideas en experiencias que conecten."
│   │   │   └── Footer.astro         Contacto y redes
│   │   ├── Polaroid.astro     Una polaroid (imagen + enlace + datos para la caída)
│   │   └── SplitText.astro    Divide un texto en letras para animarlas
│   ├── data/links.ts          ⭐ Todos los enlaces (proyectos, redes, correo)
│   ├── scripts/
│   │   ├── reveal.ts          Activa las animaciones de entrada al hacer scroll
│   │   ├── pendulum.ts        Péndulo del carnet
│   │   └── polaroid-drop.ts   Caída de las polaroids
│   └── styles/global.css      Colores, fuentes, animaciones y la escala del lienzo
└── package.json               Dependencias y comandos
```

