/**
 * Parallax suave: [data-parallax="0.15"] se desplaza en vertical según su
 * distancia al centro de la pantalla (valor positivo = más lento que el
 * scroll, negativo = más rápido). Usa la propiedad `translate`, así que no
 * choca con las animaciones que usan `transform`.
 */
const els = [...document.querySelectorAll<HTMLElement>("[data-parallax]")];
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

if (els.length && !(window as any).__parallax) {
  (window as any).__parallax = true;
  let ticking = false;

  const update = () => {
    ticking = false;
    const vh = innerHeight;
    for (const el of document.querySelectorAll<HTMLElement>("[data-parallax]")) {
      if (reduce.matches) {
        el.style.translate = "";
        continue;
      }
      const r = el.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue;
      const speed = Number(el.dataset.parallax) || 0;
      // distancia al centro de la pantalla, sin contar el desplazamiento ya aplicado
      const offset = Number(el.dataset.py) || 0;
      const d = r.top + r.height / 2 - offset - vh / 2;
      const y = Math.max(-160, Math.min(160, -d * speed));
      el.dataset.py = String(y);
      el.style.translate = `0 ${y.toFixed(1)}px`;
    }
  };

  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(update);
    }
  };

  addEventListener("scroll", request, { passive: true });
  addEventListener("resize", request);
  reduce.addEventListener("change", request);
  update();
}

export {};
