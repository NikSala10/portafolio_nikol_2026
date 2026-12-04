// Proyectos del carrusel por categorías (ProjectsCarousel.astro).
// Los `id` coinciden con data/links.ts y con las portadas de
// /assets/projects/covers/<id>.webp.
//
// ⚠️ Revisar: los textos marcados con `// revisar` se escribieron a partir del
// título y la portada en Behance (su descripción no es pública).

import { projectLinks } from "./links";

export type Band = "ux" | "research" | "web" | "editorial" | "motion";

/** Categorías = capítulos del carrusel (en este orden). */
export const bands: Record<Band, { es: string; en: string; short: { es: string; en: string }; color: string; ink: string }> = {
  ux: { es: "Diseño UX/UI", en: "UX/UI design", short: { es: "UX/UI", en: "UX/UI" }, color: "#86b6f0", ink: "#fff" },
  research: { es: "UX research", en: "UX research", short: { es: "Research", en: "Research" }, color: "#a07dd6", ink: "#fff" },
  web: { es: "Web & Frontend", en: "Web & Frontend", short: { es: "Web", en: "Web" }, color: "#2bb5a8", ink: "#fff" },
  editorial: { es: "Diseño gráfico", en: "Graphic design", short: { es: "Gráfico", en: "Graphic" }, color: "#f69920", ink: "#fff" },
  motion: { es: "Video & motion", en: "Video & motion", short: { es: "Video", en: "Video" }, color: "#0074e5", ink: "#fff" },
};

export interface Project {
  id: string;
  title: string;
  band: Band;
  /** Etiquetas cortas que se ven en la tarjeta */
  tags: string[];
  /** También tiene desarrollo (se marca con </> Código) */
  code?: boolean;
  es: string;
  en: string;
}

// Orden = orden en el carrusel (agrupados por categoría)
const list: Project[] = [
  {
    id: "plate",
    title: "Plate Path",
    band: "ux",
    tags: ["Case study", "UX/UI", "HCI"],
    es: "Una plataforma que te inspira a decidir qué cocinar hoy: inspiración, sabor y bienestar en un mismo lugar, del research al prototipo.",
    en: "A platform that inspires you to decide what to cook today: inspiration, flavor and wellbeing in one place, from research to prototype.",
  },
  {
    id: "uxui",
    title: "El Jardín de Eva",
    band: "research",
    tags: ["UX research", "E-commerce"],
    es: "Medí la confianza que transmite un e-commerce de bienestar y rediseñé su experiencia para que comprar ahí se sienta seguro.",
    en: "I measured how much trust a wellness e-commerce conveys and redesigned its experience so buying there feels safe.",
  },
  {
    id: "solarapp",
    title: "SolarApp · GDO",
    band: "ux",
    tags: ["Mobile app", "UI Designer"],
    es: "App postventa para Gases de Occidente que convierte información compleja de energía solar en decisiones simples para el hogar.",
    en: "An after-sales app for Gases de Occidente that turns complex solar energy data into simple decisions for the home.",
  },
  {
    // revisar
    id: "flimgo",
    title: "Flimgo",
    band: "ux",
    tags: ["UX/UI", "App"],
    es: "Diseño UX/UI de Flimgo: investigación de usuarios, arquitectura de la información y pantallas de alta fidelidad.",
    en: "UX/UI design for Flimgo: user research, information architecture and high-fidelity screens.",
  },
  {
    // revisar
    id: "hwell",
    title: "HWell",
    band: "ux",
    tags: ["UI", "Bienestar"],
    es: "UI para una app de salud y bienestar, con una interfaz clara y cercana que acompaña al usuario en su día.",
    en: "UI for a health and wellness app, with a clear, approachable interface that supports users through their day.",
  },
  {
    // revisar
    id: "galaxy",
    title: "Galaxy",
    band: "ux",
    tags: ["Web design", "UI"],
    es: "Diseño web con temática espacial: composición, tipografía y elementos visuales para una experiencia inmersiva.",
    en: "Space-themed web design: layout, typography and visuals for an immersive experience.",
  },
  {
    id: "calimatch",
    title: "CaliMatch",
    band: "web",
    code: true,
    tags: ["Web app", "Bot", "Equipo"],
    es: "Web app y bot de Telegram que ayuda a grupos de amigos en Cali a decidir a dónde salir, con perfiles de gustos y un quiz grupal.",
    en: "A web app and Telegram bot that helps friend groups in Cali decide where to go out, using taste profiles and a group quiz.",
  },
  {
    id: "kodaa",
    title: "Kodaa",
    band: "web",
    code: true,
    tags: ["Sitio web", "Marca"],
    es: "Sitio para un estudio de diseño de marca en Cali que arma el equipo exacto que necesitas, con precio cerrado y una persona que responde por tu marca.",
    en: "Website for a brand design studio in Cali that builds the exact team you need, with a fixed price and one person accountable for your brand.",
  },
  {
    // revisar
    id: "tuski",
    title: "Taski",
    band: "web",
    code: true,
    tags: ["UX/UI", "Productividad"],
    es: "App para organizar las tareas del día a día con flujos simples, jerarquía clara y una interfaz amable que ayuda a mantener el foco.",
    en: "An app to organize everyday tasks with simple flows, clear hierarchy and a friendly interface that helps you stay focused.",
  },
  {
    // revisar
    id: "sonicfy",
    title: "Sonicfy",
    band: "web",
    code: true,
    tags: ["UI", "Música"],
    es: "Interfaz para una app musical: pantallas de alta fidelidad, componentes y un estilo visual con mucha personalidad.",
    en: "Interface for a music app: high-fidelity screens, components and a visual style full of personality.",
  },
  {
    id: "clash",
    title: "Clash",
    band: "web",
    code: true,
    tags: ["App", "Comunidad"],
    es: "Una app para conectar, mostrar tu trabajo y conseguir oportunidades: “Connect, Showcase & Hire”. Diseñada y desarrollada, con código en GitHub.",
    en: "An app to connect, show your work and land opportunities: “Connect, Showcase & Hire”. Designed and developed, with code on GitHub.",
  },
  {
    id: "jetly",
    title: "Jetly",
    band: "web",
    code: true,
    tags: ["Landing", "Viajes"],
    es: "Landing page de una agencia de viajes que diseñé y programé: destinos, cifras y buscador de viajes, publicada en GitHub Pages.",
    en: "A travel agency landing page I designed and coded: destinations, stats and a trip search, published on GitHub Pages.",
  },
  {
    id: "throwback",
    title: "THROWBACK",
    band: "editorial",
    tags: ["Revista", "Diagramación"],
    es: "Proyecto editorial: diseño y diagramación de una revista con identidad gráfica propia, jerarquía y ritmo de lectura.",
    en: "Editorial project: design and layout of a magazine with its own graphic identity, hierarchy and reading rhythm.",
  },
  {
    id: "resonancia",
    title: "Resonancia Negra",
    band: "research",
    tags: ["Juego phygital", "Ilustración"],
    es: "Juego de mesa phygital que mezcla el tablero físico con lo digital, con personajes ilustrados y una narrativa de misterio.",
    en: "A phygital board game that blends the physical board with digital play, with illustrated characters and a mystery story.",
  },
  {
    // revisar
    id: "sun",
    title: "Here Comes the Sun",
    band: "motion",
    tags: ["Video", "4D"],
    es: "Pieza audiovisual inspirada en la canción de The Beatles, con animación y edición pensadas para una experiencia 4D.",
    en: "An audiovisual piece inspired by The Beatles' song, with animation and editing designed for a 4D experience.",
  },
];

/** Texto del botón según a dónde lleva el enlace. */
function cta(href: string) {
  if (href.includes("behance.net")) return { es: "Ver en Behance", en: "View on Behance" };
  if (href.includes("youtu")) return { es: "Ver video", en: "Watch video" };
  if (href.includes("canva")) return { es: "Ver presentación", en: "View presentation" };
  if (href.includes("github.io") || href.includes("lovable.app")) return { es: "Ver sitio", en: "Visit site" };
  return { es: "Ver más", en: "See more" };
}

export const projects = list.map((p) => {
  const href = projectLinks[p.id];
  return { ...p, href, cover: `/assets/projects/covers/${p.id}.webp`, cta: cta(href ?? "") };
});
