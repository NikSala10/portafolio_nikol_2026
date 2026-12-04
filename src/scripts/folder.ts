/**
 * Carpeta con polaroids (Projects.astro), ligada al scroll para que siempre
 * se vea mientras bajas:
 *
 * 1. Al entrar la sección, las polaroids están guardadas dentro de la carpeta.
 * 2. Mientras bajas, salen una a una (del centro hacia afuera) y se abren en
 *    abanico; la carpeta se aplasta cuando la primera sale.
 * 3. Al seguir bajando hacia el carrusel, el abanico se abre todavía más.
 * 4. Encima de eso: flotan con un vaivén suave, siguen al mouse con
 *    profundidad (la carpeta se inclina en 3D) y se separan al pasar el
 *    cursor por la carpeta.
 *
 * Todo se suaviza con resortes, así que si bajas rápido igual se ve fluido.
 * Con "reducir movimiento" no se mueve nada.
 */

const section = document.querySelector<HTMLElement>("#proyectos");
const folder = section?.querySelector<HTMLElement>("[data-folder]");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

if (section && folder && !reduce.matches) {
  const front = folder.querySelector<HTMLElement>("[data-folder-front]");
  const [ox] = (folder.dataset.origin ?? "0 0").split(" ").map(Number);
  const fine = matchMedia("(hover: hover) and (pointer: fine)");

  const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smooth = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };

  const photos = [...folder.querySelectorAll<HTMLElement>("[data-fan]")]
    .filter((el) => !el.classList.contains("opacity-0"))
    .map((el, i) => {
      const dx = (Number(el.dataset.cx) - ox) / 320; // -1 … 1 aprox.
      return { el, dx, i, depth: 0.7 + Math.abs(dx) * 0.6 + (i % 3) * 0.2, order: 0, e: 0, v: 0 };
    });
  [...photos].sort((a, b) => Math.abs(a.dx) - Math.abs(b.dx)).forEach((p, k) => (p.order = k / Math.max(1, photos.length - 1)));

  // Resorte de cada foto (persigue su objetivo de "salida")
  const K = 120;
  const C = 2 * 0.55 * Math.sqrt(K);

  let visible = false;
  let raf = 0;
  let last = 0;
  let mx = 0;
  let my = 0;
  let px = 0;
  let py = 0;
  let hoverT = 0;
  let hovering = false;
  let squashed = false;

  const squash = () =>
    front?.animate(
      [
        { transform: "scaleY(1)" },
        { transform: "scaleY(0.92) translateY(10px)", offset: 0.3 },
        { transform: "scaleY(1.04) translateY(-4px)", offset: 0.65 },
        { transform: "scaleY(1)" },
      ],
      { duration: 650, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );

  const frame = (now: number) => {
    raf = 0;
    const t = now / 1000;
    const dt = Math.min(0.033, last ? t - last : 0.016);
    last = t;

    // Progreso de la sección en pantalla: 0 = asoma abajo, 1 = sale arriba
    const r = section.getBoundingClientRect();
    const vh = innerHeight;
    const p = clamp((vh - r.top) / (vh + r.height));
    const open = smooth(0.55, 0.85, p); // abanico extra al ir hacia el carrusel

    px += (mx - px) * (1 - Math.exp(-dt * 5));
    py += (my - py) * (1 - Math.exp(-dt * 5));
    hoverT += ((hovering ? 1 : 0) - hoverT) * (1 - Math.exp(-dt * 6));

    let anyOut = false;
    for (const ph of photos) {
      // Cada foto sale en su propio tramo de scroll (del centro hacia afuera)
      const start = 0.14 + ph.order * 0.16;
      const target = smooth(start, start + 0.14, p);
      ph.v += (K * (target - ph.e) - C * ph.v) * dt;
      ph.e += ph.v * dt;
      const e = ph.e;
      if (e > 0.3) anyOut = true;

      const bob = Math.sin(t * 1.4 + ph.i * 1.7) * 8 * e;
      const sway = Math.sin(t * 0.9 + ph.i) * 1.6 * e;
      const spread = open * 90 + hoverT * 45;
      const x = ph.dx * spread + px * ph.depth * 34;
      const y = (1 - e) * 300 - open * (70 + Math.abs(ph.dx) * 60) - hoverT * (30 + Math.abs(ph.dx) * 20) + bob + py * ph.depth * 22;
      const rot = (1 - e) * -ph.dx * 10 + ph.dx * (open * 8 + hoverT * 6) + sway;
      const s = 0.72 + 0.28 * clamp(e, 0, 1.2);

      ph.el.style.opacity = String(clamp(e * 3));
      ph.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${s.toFixed(4)})`;
    }

    if (anyOut && !squashed) {
      squashed = true;
      squash();
    } else if (!anyOut && squashed && p < 0.1) {
      squashed = false; // vuelve a aplastarse si se sale y se entra de nuevo
    }

    folder.style.transform = `perspective(1400px) rotateY(${(px * 6).toFixed(2)}deg) rotateX(${(-py * 4).toFixed(2)}deg)`;

    if (visible) raf = requestAnimationFrame(frame);
    else last = 0;
  };

  new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(frame);
    },
    { rootMargin: "20% 0px" },
  ).observe(section);

  // Primer cuadro de inmediato (por si ya está en pantalla)
  raf = requestAnimationFrame(frame);

  section.addEventListener("pointermove", (e) => {
    if (!fine.matches) return;
    const r = section.getBoundingClientRect();
    mx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1);
    my = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1);
  });
  section.addEventListener("pointerleave", () => {
    mx = 0;
    my = 0;
    hovering = false;
  });

  // Al pasar el cursor por la carpeta, las fotos se separan
  const hit = front?.querySelector("img");
  if (hit) {
    hit.style.pointerEvents = "auto";
    hit.addEventListener("pointerenter", () => (hovering = fine.matches));
    hit.addEventListener("pointerleave", () => (hovering = false));
  }
  for (const ph of photos) {
    ph.el.addEventListener("pointerenter", () => (hovering = fine.matches));
    ph.el.addEventListener("pointerleave", () => (hovering = false));
  }
}

export {};
