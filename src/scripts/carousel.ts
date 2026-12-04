/**
 * Carrusel horizontal con parallax (ProjectsCarousel.astro).
 *
 * El scroll vertical marca un progreso 0 → 1 mientras la sección está fija.
 * El progreso se suaviza (persecución exponencial, como un resorte sin rebote)
 * y mueve: la pista de proyectos, las capas a distinta profundidad, el cielo
 * (día → atardecer), el sol que se pone y la barra de capítulos. Cada tarjeta
 * se inclina y baja un poco según su distancia al centro.
 *
 * Con "reducir movimiento" se convierte en un carrusel normal (scroll horizontal).
 */

const root = document.querySelector<HTMLElement>("[data-hcar]");

if (root) {
  const sticky = root.querySelector<HTMLElement>(".hcar__sticky")!;
  const track = root.querySelector<HTMLElement>("[data-track]")!;
  const layers = [...root.querySelectorAll<HTMLElement>("[data-depth]")].map((el) => ({ el, depth: Number(el.dataset.depth) }));
  const cards = [...root.querySelectorAll<HTMLElement>("[data-card]")].map((el) => ({ el, center: 0 }));
  const chapters = [...root.querySelectorAll<HTMLElement>("[data-chapter]")].map((el) => ({ el, band: el.dataset.chapter!, left: 0 }));
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("[data-goto]")];
  const dusk = root.querySelector<HTMLElement>("[data-dusk]")!;
  const sun = root.querySelector<HTMLElement>("[data-sun]")!;
  const sunLate = root.querySelector<HTMLElement>("[data-sun-late]")!;
  const bar = root.querySelector<HTMLElement>("[data-bar]")!;
  const tints = [...root.querySelectorAll<HTMLElement>("[data-tint]")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const smoothstep = (a: number, b: number, v: number) => {
    const t = clamp((v - a) / (b - a));
    return t * t * (3 - 2 * t);
  };
  const hex = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a: string, b: string, t: number) => {
    const [x, y] = [hex(a), hex(b)];
    return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(",")})`;
  };
  const tintFrom: Record<string, [string, string]> = { hills: ["#9cc6f1", "#b48ad0"], grass: ["#2bb5a8", "#1f6f78"] };

  let vw = 0;
  let vh = 0;
  let maxShift = 0;
  let target = 0;
  let current = 0;
  let raf = 0;
  let last = 0;
  let active = "";
  let enabled = false;
  let near = true;

  const measure = () => {
    vw = sticky.clientWidth;
    vh = window.innerHeight;
    maxShift = Math.max(0, track.scrollWidth - vw);
    root.style.height = `${maxShift + vh}px`;
    for (const l of layers) l.el.style.width = `${vw + maxShift * l.depth + 80}px`;
    for (const c of cards) c.center = c.el.offsetLeft + c.el.offsetWidth / 2;
    for (const c of chapters) c.left = c.el.offsetLeft;
  };

  const readScroll = () => {
    const range = root.offsetHeight - vh;
    target = range > 0 ? clamp(-root.getBoundingClientRect().top / range) : 0;
  };

  const render = (p: number) => {
    const shift = p * maxShift;
    track.style.transform = `translate3d(${-shift}px,0,0)`;
    for (const l of layers) l.el.style.transform = `translate3d(${-shift * l.depth}px,0,0)`;

    const d = smoothstep(0.2, 0.95, p);
    dusk.style.opacity = String(d);
    sunLate.style.opacity = String(smoothstep(0.35, 1, p));
    sun.style.transform = `translate3d(${-p * vw * 0.12}px, ${vh * (0.1 + p * 0.55)}px, 0)`;
    for (const t of tints) {
      const [a, b] = tintFrom[t.dataset.tint!];
      t.style.color = mix(a, b, d);
    }

    for (const c of cards) {
      const x = (c.center - shift - vw / 2) / vw; // 0 = centro de pantalla
      if (Math.abs(x) > 1.4) continue;
      c.el.style.transform = `translate3d(0, ${(x * x * 50).toFixed(1)}px, 0) rotate(${(x * -4).toFixed(2)}deg)`;
    }

    bar.style.transform = `scaleX(${p.toFixed(4)})`;

    let now = chapters[0]?.band ?? "";
    for (const c of chapters) if (c.left - vw * 0.55 <= shift) now = c.band;
    if (now !== active) {
      active = now;
      for (const b of buttons) b.setAttribute("aria-current", String(b.dataset.goto === now));
    }
  };

  const frame = (t: number) => {
    raf = 0;
    const dt = Math.min(0.05, (t - (last || t)) / 1000);
    last = t;
    current += (target - current) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - current) < 0.0002) current = target;
    render(current);
    if (current !== target) raf = requestAnimationFrame(frame);
    else last = 0;
  };

  const wake = () => {
    if (!enabled || !near) return;
    readScroll();
    if (!raf) raf = requestAnimationFrame(frame);
  };

  const scrollToProgress = (p: number, smooth: boolean) => {
    const range = root.offsetHeight - vh;
    const top = root.getBoundingClientRect().top + window.scrollY + clamp(p) * range;
    window.scrollTo({ top, behavior: smooth && !reduce.matches ? "smooth" : "auto" });
  };

  // Botones de capítulo
  for (const b of buttons) {
    b.addEventListener("click", () => {
      const ch = chapters.find((c) => c.band === b.dataset.goto);
      if (!ch) return;
      if (!enabled) {
        sticky.scrollTo({ left: ch.left - 20, behavior: "smooth" });
        return;
      }
      scrollToProgress((ch.left - vw * 0.12) / maxShift, true);
    });
  }

  // Teclado: al enfocar un enlace fuera de vista, llevar la pista hasta él
  track.addEventListener("focusin", (e) => {
    if (!enabled) return;
    sticky.scrollLeft = 0;
    const card = (e.target as HTMLElement).closest<HTMLElement>("[data-card], .hcar__end");
    if (!card) return;
    const center = card.offsetLeft + card.offsetWidth / 2;
    const p = clamp((center - vw / 2) / maxShift);
    scrollToProgress(p, false);
    target = current = p;
    render(p);
  });

  const io = new IntersectionObserver(
    ([entry]) => {
      near = entry.isIntersecting;
      wake();
    },
    { rootMargin: "50% 0px" },
  );

  const enable = () => {
    enabled = true;
    root.classList.remove("is-static");
    measure();
    readScroll();
    current = target;
    render(current);
  };

  const disable = () => {
    enabled = false;
    root.classList.add("is-static");
    root.style.height = "";
    track.style.transform = "";
    for (const l of layers) {
      l.el.style.transform = "";
      l.el.style.width = "";
    }
    for (const c of cards) c.el.style.transform = "";
    dusk.style.opacity = "0";
    sun.style.transform = "translate3d(0, 10vh, 0)";
  };

  const apply = () => (reduce.matches ? disable() : enable());

  apply();
  io.observe(root);
  reduce.addEventListener("change", apply);
  addEventListener("scroll", wake, { passive: true });
  addEventListener("resize", () => {
    if (!enabled) return;
    measure();
    wake();
  });
  new ResizeObserver(() => {
    if (!enabled) return;
    measure();
    wake();
  }).observe(track);
  document.fonts?.ready.then(() => enabled && (measure(), wake()));
}

export {};
