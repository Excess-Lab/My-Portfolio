// Brushed white / liquid-silver WebGL2 metallic button shader
const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const FRAG = `#version 300 es
precision mediump float;
in vec2 vUv;
out vec4 outColor;

uniform vec2 uRes;
uniform float uTime;
uniform float uRadius;
uniform vec2 uPointer;
uniform float uHover;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0)),
        dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0)), u.x),
    mix(dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0)),
        dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float sdRoundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
}

void main() {
  vec2 px = vUv * uRes;
  vec2 halfSize = uRes * 0.5;
  vec2 p = px - halfSize;

  float d = sdRoundRect(p, halfSize - vec2(0.5), uRadius);
  float mask = 1.0 - smoothstep(-0.8, 0.8, d);
  if (mask < 0.002) {
    outColor = vec4(0.0);
    return;
  }

  // Silky brushed white/silver liquid-metal bands
  float t = uTime * 0.24;
  vec2 uv = p / vec2(max(uRes.x, 1.0), max(uRes.y, 1.0));
  float n = noise(uv * 2.2 - vec2(t * 0.7, t * 0.35));
  float diag = (uv.x * 1.35 - uv.y * 0.65) * 3.2 + n * 0.65 - t * 1.1;

  float w1 = 0.5 + 0.5 * sin(diag);
  float w2 = 0.5 + 0.5 * sin(diag * 1.8 + 1.4);
  float sheen = smoothstep(0.15, 0.92, w1 * 0.65 + w2 * 0.35);

  vec3 satinSilver = vec3(0.75, 0.76, 0.79);
  vec3 brushedWhite = vec3(0.93, 0.935, 0.95);
  vec3 chromePearl = vec3(1.00, 1.00, 1.00);

  vec3 col = mix(satinSilver, brushedWhite, 0.5 + 0.5 * w1);
  col = mix(col, chromePearl, sheen * 0.55);

  // Subtle vertical brushed-metal dome shading
  float dome = smoothstep(0.0, 0.9, vUv.y);
  col = mix(col * 0.92, col * 1.04, dome);

  // Soft wandering specular highlight (follows cursor smoothly on hover)
  float wa = uTime * 0.45;
  vec2 wanderPt = vec2(0.5 + 0.38 * cos(wa), 0.5 + 0.28 * sin(wa * 1.2));
  vec2 spotUv = mix(wanderPt, uPointer, uHover * 0.85);
  float dSpot = length((vUv - spotUv) * vec2(uRes.x / max(uRes.y, 1.0), 1.0));
  float spec = exp(-dSpot * dSpot * 2.2);
  col += vec3(1.0) * spec * 0.26;

  // Delicate machined inner bevel highlight along the edge
  float edge = smoothstep(-2.4, -0.3, d);
  float topRim = edge * smoothstep(0.15, 0.95, vUv.y);
  col += vec3(1.0) * topRim * 0.45;
  col -= vec3(0.16, 0.17, 0.19) * edge * (1.0 - vUv.y) * 0.42;

  col = clamp(col, 0.0, 1.0);
  outColor = vec4(col * mask, mask);
}`;

export function attachLiquidMetal(el, { radius = 10 } = {}) {
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  canvas.className = 'metal-ring-canvas';
  canvas.setAttribute('aria-hidden', 'true');

  const halo = document.createElement('span');
  halo.className = 'metal-halo';
  halo.setAttribute('aria-hidden', 'true');

  el.prepend(halo, canvas);

  const gl = canvas.getContext('webgl2', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
  });
  if (!gl) {
    canvas.remove();
    return;
  }

  const compile = (type, src) => {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    return gl.getShaderParameter(sh, gl.COMPILE_STATUS) ? sh : null;
  };
  const vs = compile(gl.VERTEX_SHADER, VERT);
  const fs = compile(gl.FRAGMENT_SHADER, FRAG);
  if (!vs || !fs) {
    canvas.remove();
    return;
  }

  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    canvas.remove();
    return;
  }

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(prog);

  const uRes = gl.getUniformLocation(prog, 'uRes');
  const uTime = gl.getUniformLocation(prog, 'uTime');
  const uRadius = gl.getUniformLocation(prog, 'uRadius');
  const uPointer = gl.getUniformLocation(prog, 'uPointer');
  const uHover = gl.getUniformLocation(prog, 'uHover');

  let w = 168;
  let h = 40;
  let dpr = 1;
  let ptrX = 0.5;
  let ptrY = 0.5;
  let curX = 0.5;
  let curY = 0.5;
  let hoverTarget = 0;
  let hoverCur = 0;

  function resize() {
    const r = el.getBoundingClientRect();
    w = Math.max(1, r.width);
    h = Math.max(1, r.height);
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
  }
  resize();

  el.addEventListener(
    'pointermove',
    (event) => {
      const r = el.getBoundingClientRect();
      ptrX = Math.max(0, Math.min(1, (event.clientX - r.left) / Math.max(1, r.width)));
      ptrY = 1 - Math.max(0, Math.min(1, (event.clientY - r.top) / Math.max(1, r.height)));
      hoverTarget = 1;
    },
    { passive: true },
  );
  el.addEventListener('pointerleave', () => {
    hoverTarget = 0;
  });

  function drawFrame(now) {
    curX += (ptrX - curX) * 0.14;
    curY += (ptrY - curY) * 0.14;
    hoverCur += (hoverTarget - hoverCur) * 0.12;

    const t = now * 0.001;
    const wx = 0.5 + 0.38 * Math.cos(t * 0.45);
    const wy = 0.5 - 0.28 * Math.sin(t * 0.45 * 1.2);
    const hx = wx + (curX - wx) * hoverCur * 0.85;
    const hy = wy + (1 - curY - wy) * hoverCur * 0.85;
    halo.style.setProperty('--hx', `${(hx * 100).toFixed(1)}%`);
    halo.style.setProperty('--hy', `${(hy * 100).toFixed(1)}%`);

    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(uRes, w, h);
    gl.uniform1f(uTime, t);
    gl.uniform1f(uRadius, Math.min(radius, h * 0.5));
    gl.uniform2f(uPointer, curX, curY);
    gl.uniform1f(uHover, hoverCur);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  let running = true;
  let lastDraw = 0;
  function tick(now) {
    if (!el.isConnected) {
      running = false;
      return;
    }
    requestAnimationFrame(tick);
    if (document.body.dataset.modalOpen === 'true') return;
    if (now - lastDraw < 32) return;
    lastDraw = now;
    drawFrame(now);
  }

  new ResizeObserver(() => {
    resize();
    drawFrame(performance.now());
  }).observe(el);

  requestAnimationFrame(tick);
}
