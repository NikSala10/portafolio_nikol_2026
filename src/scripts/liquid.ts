/**
 * Distorsión líquida en el fondo de la portada.
 *
 * Al mover el mouse (o arrastrar el dedo) se deja una estela de "líquido":
 * una simulación simple en la GPU guarda velocidad + intensidad en una
 * textura (ping-pong), la arrastra con su propia velocidad y la desvanece.
 * El shader final usa esa estela para deformar una textura de ruido con los
 * colores del sitio y le añade brillos tipo refracción. Fuera de la estela es
 * transparente, así que el fondo original se ve igual que siempre.
 *
 * - Solo corre mientras la portada está en pantalla y hay líquido visible.
 * - Sin WebGL o con "reducir movimiento" no hace nada.
 */

const canvas = document.querySelector<HTMLCanvasElement>("[data-liquid]");
const reduce = matchMedia("(prefers-reduced-motion: reduce)");

const VERT = `
attribute vec2 p;
varying vec2 uv;
void main() { uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;

// Simulación: rg = velocidad (codificada 0..1), b = intensidad
const SIM = `
precision highp float;
varying vec2 uv;
uniform sampler2D prev;
uniform vec2 mouse;      // 0..1
uniform vec2 from;       // posición del cuadro anterior (se pinta el tramo completo)
uniform vec2 force;      // velocidad del mouse (uv por cuadro)
uniform float radius;
uniform float aspect;
uniform vec2 texel;
void main() {
  vec4 s = texture2D(prev, uv);
  vec2 vel = s.rg * 2.0 - 1.0;
  // advección: tomar el valor que viene "de atrás" según la velocidad
  vec4 a = texture2D(prev, uv - vel * texel * 6.0);
  vec2 v = (a.rg * 2.0 - 1.0) * 0.97;
  float ink = a.b * 0.985;
  // difusión suave
  float n = texture2D(prev, uv + vec2(texel.x, 0.0)).b + texture2D(prev, uv - vec2(texel.x, 0.0)).b
          + texture2D(prev, uv + vec2(0.0, texel.y)).b + texture2D(prev, uv - vec2(0.0, texel.y)).b;
  ink = mix(ink, n * 0.25, 0.25);
  // salpicadura del mouse
  // distancia al tramo recorrido desde el cuadro anterior
  vec2 pa = uv - from, ba = mouse - from;
  pa.x *= aspect; ba.x *= aspect;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  vec2 d = pa - ba * h;
  float g = exp(-dot(d, d) / radius);
  v += force * g * 14.0;
  ink += g * clamp(length(force) * 50.0 + 0.4, 0.0, 0.95) * step(1e-5, length(force));
  gl_FragColor = vec4(clamp(v * 0.5 + 0.5, 0.0, 1.0), clamp(ink, 0.0, 1.0), 1.0);
}`;

const SHOW = `
precision highp float;
varying vec2 uv;
uniform sampler2D field;
uniform float time;
uniform float aspect;
uniform vec2 texel;

vec3 hash3(vec2 p) { return fract(sin(vec3(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)), dot(p, vec2(419.2, 371.9)))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash3(i).x, hash3(i + vec2(1, 0)).x, u.x), mix(hash3(i + vec2(0, 1)).x, hash3(i + vec2(1, 1)).x, u.x), u.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.03; a *= 0.5; } return v; }

void main() {
  vec4 s = texture2D(field, uv);
  vec2 vel = s.rg * 2.0 - 1.0;
  float ink = s.b;
  // gradiente de la intensidad → normal falsa para brillos
  float ix = texture2D(field, uv + vec2(texel.x, 0.0)).b - texture2D(field, uv - vec2(texel.x, 0.0)).b;
  float iy = texture2D(field, uv + vec2(0.0, texel.y)).b - texture2D(field, uv - vec2(0.0, texel.y)).b;

  vec2 q = vec2(uv.x * aspect, uv.y) * 2.4;
  q += vel * 0.35 + vec2(ix, iy) * 1.0;           // distorsión suave
  float n = fbm(q + vec2(time * 0.05, -time * 0.04));
  float m = fbm(q * 1.7 - n * 1.6 + time * 0.03);

  // paleta del sitio: cielo, azul marca, morado, verde
  vec3 sky = vec3(0.525, 0.714, 0.941);
  vec3 blue = vec3(0.0, 0.455, 0.898);
  vec3 lilac = vec3(0.627, 0.490, 0.839);
  vec3 teal = vec3(0.169, 0.710, 0.659);
  // tonos suaves: mezcla con el papel del sitio para que no pese el azul
  vec3 paper = vec3(0.945);
  vec3 col = mix(sky, lilac, smoothstep(0.4, 0.8, m) * 0.7);
  col = mix(col, blue, smoothstep(0.62, 0.9, n) * 0.25);
  col = mix(col, teal, smoothstep(0.62, 0.9, n * m * 1.8) * 0.35);
  col = mix(paper, col, 0.6);

  // brillo especular + borde iridiscente
  vec3 nrm = normalize(vec3(-ix * 14.0, -iy * 14.0, 1.0));
  float spec = pow(max(dot(nrm, normalize(vec3(-0.4, 0.5, 0.9))), 0.0), 24.0);
  float rim = smoothstep(0.05, 0.25, ink) - smoothstep(0.25, 0.6, ink);
  col += spec * 0.06;

  // se desvanece antes de los bordes (sin corte con la sección siguiente)
  float edge = smoothstep(0.0, 0.28, uv.y) * smoothstep(1.0, 0.85, uv.y)
             * smoothstep(0.0, 0.06, uv.x) * smoothstep(1.0, 0.94, uv.x);
  float alpha = smoothstep(0.0, 0.6, ink) * 0.32 * edge;
  gl_FragColor = vec4(col * alpha, alpha);
}`;

if (canvas && !reduce.matches) {
  const gl = canvas.getContext("webgl", { premultipliedAlpha: true, alpha: true, antialias: false });
  if (gl) start(canvas, gl);
}

function start(canvas: HTMLCanvasElement, gl: WebGLRenderingContext) {
  const host = canvas.parentElement!;

  const compile = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? "shader");
    return s;
  };
  const program = (frag: string) => {
    const p = gl.createProgram()!;
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
    gl.bindAttribLocation(p, 0, "p");
    gl.linkProgram(p);
    return p;
  };

  let sim: WebGLProgram;
  let show: WebGLProgram;
  try {
    sim = program(SIM);
    show = program(SHOW);
  } catch {
    return;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  // Texturas de la simulación (ping-pong), a baja resolución
  let simW = 0;
  let simH = 0;
  const targets = [0, 1].map(() => ({ tex: gl.createTexture()!, fb: gl.createFramebuffer()! }));
  const neutral = (w: number, h: number) => {
    const data = new Uint8Array(w * h * 4);
    for (let i = 0; i < data.length; i += 4) {
      data[i] = 128;
      data[i + 1] = 128;
      data[i + 3] = 255;
    }
    return data;
  };
  const allocate = (w: number, h: number) => {
    simW = w;
    simH = h;
    const data = neutral(w, h);
    for (const t of targets) {
      gl.bindTexture(gl.TEXTURE_2D, t.tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.bindFramebuffer(gl.FRAMEBUFFER, t.fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t.tex, 0);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  const u = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n);
  const U = {
    prev: u(sim, "prev"), mouse: u(sim, "mouse"), from: u(sim, "from"), force: u(sim, "force"), radius: u(sim, "radius"), aspectS: u(sim, "aspect"), texelS: u(sim, "texel"),
    field: u(show, "field"), time: u(show, "time"), aspect: u(show, "aspect"), texel: u(show, "texel"),
  };

  let aspect = 1;
  const resize = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(2, Math.round(r.width * dpr));
    canvas.height = Math.max(2, Math.round(r.height * dpr));
    aspect = r.width / Math.max(1, r.height);
    const w = Math.max(32, Math.round(r.width / 6));
    const h = Math.max(16, Math.round(r.height / 6));
    if (w !== simW || h !== simH) allocate(w, h);
  };

  // Mouse
  let mouse = { x: 0.5, y: 0.5 };
  let from = { x: 0.5, y: 0.5 };
  let last: { x: number; y: number } | null = null;
  let force = { x: 0, y: 0 };
  let energy = 0; // cuánto líquido queda (para apagar el bucle)
  let visible = true;
  let raf = 0;
  let cur = 0;

  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = 1 - (e.clientY - r.top) / r.height;
    if (x < -0.05 || x > 1.05 || y < -0.05 || y > 1.05) return;
    if (last) {
      force.x += x - last.x;
      force.y += y - last.y;
    }
    if (!last) from = { x, y };
    last = { x, y };
    mouse = { x, y };
    energy = 1;
    wake();
  };

  const frame = (now: number) => {
    raf = 0;
    if (!visible) return;
    const src = targets[cur];
    const dst = targets[1 - cur];

    // 1) simulación
    gl.bindFramebuffer(gl.FRAMEBUFFER, dst.fb);
    gl.viewport(0, 0, simW, simH);
    gl.useProgram(sim);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, src.tex);
    gl.uniform1i(U.prev, 0);
    gl.uniform2f(U.mouse, mouse.x, mouse.y);
    gl.uniform2f(U.from, from.x, from.y);
    const f = Math.min(0.05, Math.hypot(force.x, force.y));
    const k = f > 0 ? f / Math.hypot(force.x, force.y) : 0;
    gl.uniform2f(U.force, force.x * k, force.y * k);
    gl.uniform1f(U.radius, 0.004);
    gl.uniform1f(U.aspectS, aspect);
    gl.uniform2f(U.texelS, 1 / simW, 1 / simH);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    cur = 1 - cur;
    force = { x: 0, y: 0 };
    from = { ...mouse };

    // 2) dibujo
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.useProgram(show);
    gl.bindTexture(gl.TEXTURE_2D, targets[cur].tex);
    gl.uniform1i(U.field, 0);
    gl.uniform1f(U.time, now / 1000);
    gl.uniform1f(U.aspect, aspect);
    gl.uniform2f(U.texel, 1 / simW, 1 / simH);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

    // el líquido tarda unos 4 s en desaparecer; luego se apaga el bucle
    energy *= 0.99;
    if (energy > 0.01) raf = requestAnimationFrame(frame);
    else last = null;
  };

  const wake = () => {
    if (!raf && visible) raf = requestAnimationFrame(frame);
  };

  resize();
  new ResizeObserver(resize).observe(canvas);
  host.addEventListener("pointermove", onMove, { passive: true });
  host.addEventListener("pointerleave", () => (last = null));
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && energy > 0.01) wake();
  }).observe(host);
}

export {};
