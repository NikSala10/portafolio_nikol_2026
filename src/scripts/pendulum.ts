/**
 * Péndulo del carnet (About).
 *
 * Ángulo = oscilación base (viento suave, ±BASE_AMP° cada BASE_PERIOD s)
 *        + respuesta de un resorte amortiguado que recibe impulsos al mover
 *          el mouse sobre el carnet. Al soltarlo, el resorte vuelve solo a
 *          la oscilación base.
 * El ángulo se publica en la variable --swing de la sección; la usan el
 * carnet y la hebilla (.swing), cada uno con transform-origin en el punto
 * donde la hebilla cuelga de la argolla, para que giren como una sola pieza.
 */
const BASE_AMP = 2; // grados
const BASE_PERIOD = 5; // segundos por ciclo completo
const OMEGA = (2 * Math.PI) / 1.6; // frecuencia natural del resorte (rad/s)
const DAMPING = 0.14; // 0 = sin fricción, 1 = crítico
const PUSH = 140; // cuánto empuja la velocidad del puntero
const MAX_EXTRA = 7; // grados extra máximos por interacción

const badge = document.querySelector<HTMLElement>("[data-pendulum]");
const root = badge?.closest<HTMLElement>("section");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (badge && root && !reduceMotion) {
  let angle = 0; // desplazamiento del resorte (grados)
  let velocity = 0; // grados/s
  let lastTime = performance.now();
  let start = lastTime;
  let running = false;
  let frame = 0;

  const tick = (now: number) => {
    const dt = Math.min((now - lastTime) / 1000, 1 / 30);
    lastTime = now;

    // Integración semi-implícita de Euler: estable a cualquier fps
    const accel = -OMEGA * OMEGA * angle - 2 * DAMPING * OMEGA * velocity;
    velocity += accel * dt;
    angle = Math.max(-MAX_EXTRA, Math.min(MAX_EXTRA, angle + velocity * dt));

    const base = BASE_AMP * Math.sin(((now - start) / 1000 / BASE_PERIOD) * 2 * Math.PI);
    root.style.setProperty("--swing", `${(base + angle).toFixed(3)}deg`);

    if (running) frame = requestAnimationFrame(tick);
  };

  const play = () => {
    if (running) return;
    running = true;
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const pause = () => {
    running = false;
    cancelAnimationFrame(frame);
  };

  // Solo anima mientras está en pantalla
  new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : pause())).observe(badge);

  // El puntero empuja el carnet en la dirección en que se mueve
  badge.addEventListener("pointermove", (e) => {
    const width = badge.getBoundingClientRect().width || 1;
    // rotate() positivo mueve la base hacia la izquierda, por eso el signo
    velocity -= (e.movementX / width) * PUSH;
  });

  // Pequeño golpe al entrar, según el lado por el que llega el puntero
  badge.addEventListener("pointerenter", (e) => {
    const rect = badge.getBoundingClientRect();
    const side = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
    velocity += side * 25;
  });

  start = performance.now();
}

export {};
