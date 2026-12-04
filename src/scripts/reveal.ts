// Añade `.is-in` a [data-reveal] y [data-split] la primera vez que entran en pantalla.
const targets = document.querySelectorAll<HTMLElement>("[data-reveal], [data-split]");

const observer = new IntersectionObserver(
  (entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add("is-in");
      observer.unobserve(entry.target);
    }
  },
  { rootMargin: "0px 0px -12% 0px" },
);

const start = () => targets.forEach((el) => observer.observe(el));

// Con la pantalla de carga activa, las entradas esperan a que se cierre.
if (document.documentElement.classList.contains("is-loading")) {
  window.addEventListener("loader:done", start, { once: true });
} else {
  start();
}

export {};
