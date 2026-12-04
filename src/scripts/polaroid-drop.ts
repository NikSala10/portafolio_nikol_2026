/**
 * Las polaroids salen de la carpeta y caen al collage a medida que se scrollea.
 *
 * 1. El scroll marca un objetivo de avance para cada foto (0 = en la carpeta,
 *    1 = en su sitio del collage). Cada foto tiene su propio tramo de scroll,
 *    así que no van al mismo ritmo (parallax).
 * 2. Cada foto persigue su objetivo con un resorte, con algo de inercia: sigue
 *    moviéndose un instante después de dejar de scrollear y se asienta suave.
 * 3. Fase "sacar": la foto del abanico (detrás del frente de la carpeta) sube
 *    hasta quedar fuera. Ahí se reemplaza por la foto del collage, colocada
 *    con la misma posición, giro y tamaño, así que el cambio no se nota.
 * 4. Fase "caer": la foto del collage sigue una parábola (un pequeño salto y
 *    luego cae por gravedad). Se inclina según su velocidad, oscila como un
 *    papel y se acerca un poco a la cámara a mitad del vuelo.
 *
 * Todas las medidas están en px del lienzo de 1440 (el `zoom` las escala).
 */

// Geometría del diseño
const PROJECTS_HEIGHT = 1003; // alto de la sección de la carpeta (Projects)
const FOLDER_TOP = 410; // borde superior del frente de la carpeta (en Projects, sin escalar)
const FAN_SCALE = 300.36 / 344.486; // marcos del abanico vs. marcos del collage

// Ritmo
const SCROLL_START = 0.4; // empieza cuando al collage le faltan 0.4 viewports para asomar (carpeta a media pantalla)
const SCROLL_RANGE = 1.2; // alturas de viewport que dura todo el efecto
const SPAN = 0.44; // parte del tramo que ocupa cada foto
const STAGGER = 0.05; // desfase entre fotos
const LIFT_PART = 0.3; // parte del recorrido de cada foto dedicada a salir de la carpeta

// Física
const STIFFNESS = [55, 85]; // rigidez del resorte (rango por foto)
const DAMPING_RATIO = 0.92; // < 1: llega con un asentamiento muy leve
const HOP = 150; // salto hacia arriba al soltarse de la carpeta (px)
const FLUTTER = 7; // oscilación de papel (grados)
const AIR_TILT = 10; // inclinación por velocidad (grados por unidad de avance/s)
const DEPTH = 0.07; // cuánto se acerca a la cámara en pleno vuelo

const rand = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};
const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);
const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

const zone = document.querySelector<HTMLElement>("[data-drop-zone]");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

if (zone && !reduceMotion) {
  const fans = new Map(
    [...document.querySelectorAll<HTMLElement>("[data-fan]")].map((el) => [el.dataset.id, el]),
  );
  const num = (el: HTMLElement, key: string) => Number(el.dataset[key]);

  // La carpeta (con su abanico) puede estar escalada: ver FOLDER_SCALE en Projects.astro
  const folder = document.querySelector<HTMLElement>("[data-folder]");
  const folderScale = (folder && parseFloat(getComputedStyle(folder).scale)) || 1;
  const [originX, originY] = (folder?.dataset.origin ?? "0 0").split(" ").map(Number);
  const folderToPage = (x: number, y: number) => ({
    x: originX + (x - originX) * folderScale,
    y: originY + (y - originY) * folderScale - PROJECTS_HEIGHT,
  });

  const photos = [...zone.querySelectorAll<HTMLElement>("[data-drop]")].flatMap((el, i) => {
    const fan = fans.get(el.dataset.id);
    // Sin pareja en la carpeta: se muestra quieta en su sitio
    if (!fan) {
      el.classList.add("dropped");
      return [];
    }

    // Centro final en el collage y centro en la carpeta (en coordenadas del
    // collage, teniendo en cuenta la escala de la carpeta)
    const final = { x: num(el, "cx"), y: num(el, "cy") };
    // La foto del collage puede mostrarse más pequeña que su exportación
    const elScale = Number(el.dataset.scale) || 1;
    const inFolder = folderToPage(num(fan, "cx"), num(fan, "cy"));

    // Cuánto subir (en coordenadas de la carpeta) para quedar fuera de ella
    const lift = Math.max(140, num(fan, "cy") + num(fan, "h") * 0.45 - FOLDER_TOP);
    const side = final.x > inFolder.x ? 1 : -1;
    const liftTilt = side * (4 + rand(i + 3) * 6);
    // Punto y giro de relevo (la foto del collage toma el lugar de la del abanico)
    const handoff = { x: inFolder.x + side * 14 * folderScale, y: inFolder.y - lift * folderScale };
    const handoffRot = num(fan, "rot") + liftTilt - num(el, "rot");

    const k = lerp(STIFFNESS[0], STIFFNESS[1], rand(i + 7));
    return [
      {
        el,
        fan,
        ghost: fan.classList.contains("opacity-0"),
        final,
        handoff,
        handoffRot,
        lift,
        liftTilt,
        side,
        // Dirección e intensidad propias del vaivén de cada foto
        sway: (rand(i + 13) - 0.5) * 2,
        // Las fotos que quedan más arriba en el collage caen primero
        rank: final.y + rand(i + 17) * 220,
        startScale: (FAN_SCALE * folderScale) / elScale,
        k,
        c: 2 * DAMPING_RATIO * Math.sqrt(k),
        pos: 0,
        vel: 0,
        target: 0,
        start: 0,
      },
    ];
  });

  [...photos].sort((a, b) => a.rank - b.rank).forEach((p, order) => (p.start = order * STAGGER));

  const render = (p: (typeof photos)[number]) => {
    const u = clamp(p.pos);

    if (u < LIFT_PART) {
      // Fase 1: sale de la carpeta (se mueve la foto del abanico)
      const a = smooth(u / LIFT_PART);
      p.fan.style.transform = `translate(${p.side * 14 * a}px, ${-p.lift * a}px) rotate(${p.liftTilt * a}deg)`;
      p.fan.style.opacity = p.ghost ? String(clamp(a * 3)) : "";
      p.fan.style.visibility = "";
      p.el.style.visibility = "hidden";
      return;
    }

    // Fase 2: cae al collage (se mueve la foto del collage)
    p.fan.style.visibility = "hidden";
    p.el.style.visibility = "";

    const v = (u - LIFT_PART) / (1 - LIFT_PART);
    const dx = p.final.x - p.handoff.x;
    const dy = p.final.y - p.handoff.y;

    // Parábola: arranca con un salto (HOP) y la gravedad la lleva a su sitio
    const y = p.handoff.y - HOP * v + (dy + HOP) * v * v;
    // En horizontal acelera y frena suave, con un vaivén de papel
    // (todos los términos extra valen 0 en v = 0 para que el relevo no salte)
    const x = p.handoff.x + dx * easeInOutCubic(v) + Math.sin(v * Math.PI * 2) * 16 * p.sway * (1 - v);

    const airborne = 1 - v;
    const rot =
      p.handoffRot * (1 - easeOutCubic(v)) +
      Math.sin(v * Math.PI * 2.5) * FLUTTER * p.sway * airborne +
      clamp(p.vel * p.side * AIR_TILT, -12, 12) * smooth(clamp(v * 5)) * clamp(airborne * 4);
    const scale = lerp(p.startScale, 1, easeOutCubic(v)) + DEPTH * Math.sin(Math.PI * v);

    p.el.style.transform = `translate(${(x - p.final.x).toFixed(2)}px, ${(y - p.final.y).toFixed(2)}px) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
  };

  // Objetivo de cada foto según el scroll
  const readScroll = () => {
    // En pantallas pequeñas la mesa se oculta (lista móvil): las fotos se quedan en la carpeta
    if (!zone.offsetParent) {
      for (const p of photos) p.target = 0;
      return;
    }
    const vh = window.innerHeight;
    const progress = (vh * (1 + SCROLL_START) - zone.getBoundingClientRect().top) / (vh * SCROLL_RANGE);
    for (const p of photos) p.target = clamp((progress - p.start) / SPAN);
  };

  // Bucle de física: solo corre mientras alguna foto se está moviendo
  let running = false;
  let last = 0;
  const step = (now: number) => {
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    let moving = false;

    for (const p of photos) {
      const accel = p.k * (p.target - p.pos) - p.c * p.vel;
      p.vel += accel * dt;
      p.pos += p.vel * dt;
      if (Math.abs(p.target - p.pos) < 0.0005 && Math.abs(p.vel) < 0.0005) {
        p.pos = p.target;
        p.vel = 0;
      } else moving = true;
      render(p);
    }

    if (moving) requestAnimationFrame(step);
    else running = false;
  };
  const wake = () => {
    readScroll();
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(step);
  };

  // Estado inicial sin animar (por si la página carga ya scrolleada)
  readScroll();
  for (const p of photos) {
    p.pos = p.target;
    p.el.classList.add("dropped");
    render(p);
  }

  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
}

export {};
