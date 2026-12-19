import { useEffect, useRef } from 'react'
import { hexToRgb, pointer, scene } from '../lib/scene'
import type { Palette } from '../data/drinks'

const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main(){ vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }
`

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uMouse;
uniform vec3 uBg;
uniform vec3 uAccent;
uniform vec3 uText;
uniform vec2 uCup;
uniform vec2 uGlow;
uniform float uGlowR;

float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p){
  float v = 0.0, a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) { v += a * noise(p); p = m * p; a *= 0.5; }
  return v;
}

void main(){
  float asp = uRes.x / uRes.y;
  vec2 p = (vUv - 0.5) * vec2(asp, 1.0);
  float t = uTime;

  // La superficie se inclina hacia el mouse
  vec2 tp = p + uMouse * vec2(0.05, 0.035) * (1.2 + p.y);

  // Satén líquido: fbm con dominio deformado + pliegues
  vec2 q = vec2(fbm(tp * 1.1 + vec2(0.0, t * 0.03)), fbm(tp * 1.1 + vec2(5.2, 1.3) - vec2(t * 0.025, 0.0)));
  float f = fbm(tp * 1.3 + q * 1.8 + vec2(t * 0.02, -t * 0.015));
  float band = tp.x * 1.2 + tp.y * 0.55 + f * 2.4 + q.x * 0.8;
  float folds = sin(band * 4.2 + t * 0.18);
  float sheen = pow(0.5 + 0.5 * folds, 5.0);
  float shade = pow(0.5 - 0.5 * folds, 3.0);

  vec3 col = uBg;
  col = mix(col, mix(uBg, uAccent, 0.38), smoothstep(0.45, 0.95, f) * 0.5);
  col *= 1.0 - shade * 0.1;
  col += sheen * 0.085 * (1.0 - col * 0.4);

  // Haz de luz desde arriba que se balancea
  float sway = sin(t * 0.33) * 0.16 + uMouse.x * 0.06;
  vec2 bp = p - vec2(0.0, 0.62);
  float cs = cos(sway), sn = sin(sway);
  bp = mat2(cs, -sn, sn, cs) * bp;
  float d = max(-bp.y, 0.0);
  float w = 0.06 + d * 0.32;
  float beam = exp(-pow(bp.x / w, 2.0)) * smoothstep(1.35, 0.05, d) * step(bp.y, 0.0);
  col += beam * 0.15 * (1.0 - col * 0.5);

  // Glow detrás del vaso
  vec2 gp = (p - uGlow) / vec2(uGlowR * 0.75, uGlowR);
  float glow = exp(-dot(gp, gp) * 1.6);
  col = mix(col, min(col * 1.12 + 0.06, vec3(1.0)), glow * 0.55);

  // Ondas concéntricas bajo la base + sombra de contacto
  vec2 rp = (p - uCup) * vec2(1.0, 3.4);
  float rd = length(rp);
  float rip = (sin(rd * 55.0 - t * 2.2) * 0.5 + 0.5) * exp(-rd * 5.5) * smoothstep(0.02, 0.07, rd);
  col += rip * 0.07;
  float contact = exp(-pow(rd / 0.085, 2.0));
  col = mix(col, col * 0.8, contact * 0.35);

  // Viñeta
  vec2 vp = (vUv - 0.5) * 2.0;
  float vig = smoothstep(0.6, 1.5, length(vp));
  col = mix(col, uText, vig * 0.22);

  col += (hash(gl_FragCoord.xy + fract(t)) - 0.5) / 255.0;
  gl_FragColor = vec4(col, 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const s = gl.createShader(type)!
  gl.shaderSource(s, src)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn(gl.getShaderInfoLog(s))
    return null
  }
  return s
}

const FPS = 30

export function Background({ colors }: { colors: Palette }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    scene.colors = { bg: hexToRgb(colors.bg), accent: hexToRgb(colors.accent), text: hexToRgb(colors.text) }
  }, [colors])

  useEffect(() => {
    const canvas = ref.current!
    const gl = canvas.getContext('webgl', {
      antialias: false,
      alpha: false,
      depth: false,
      powerPreference: 'low-power',
    })
    // Sin WebGL: se oculta el canvas y el CSS pone un degradado estático (html.no-webgl)
    const fallback = () => {
      canvas.style.display = 'none'
      document.documentElement.classList.add('no-webgl')
    }
    if (!gl) {
      fallback()
      return
    }
    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) {
      fallback()
      return
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)

    const u = (n: string) => gl.getUniformLocation(prog, n)
    const U = {
      res: u('uRes'), time: u('uTime'), mouse: u('uMouse'), bg: u('uBg'), accent: u('uAccent'),
      text: u('uText'), cup: u('uCup'), glow: u('uGlow'), glowR: u('uGlowR'),
    }

    // Resolución reducida: ~50% en desktop, menos en pantallas chicas
    const resize = () => {
      const scale = window.innerWidth < 820 ? 0.4 : 0.5
      canvas.width = Math.max(1, Math.round(window.innerWidth * scale))
      canvas.height = Math.max(1, Math.round(window.innerHeight * scale))
      gl.viewport(0, 0, canvas.width, canvas.height)
    }
    resize()
    window.addEventListener('resize', resize)

    const cur = {
      bg: [...scene.colors.bg],
      accent: [...scene.colors.accent],
      text: [...scene.colors.text],
      mx: 0,
      my: 0,
      cup: [...scene.cupBase],
      glow: [...scene.glow],
      glowR: scene.glowR,
    }
    const t0 = performance.now()
    let last = 0
    let raf = 0

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      if (now - last < 1000 / FPS - 2) return
      const dt = Math.min((now - (last || now)) / 1000, 0.1)
      last = now

      const kc = 1 - Math.exp(-dt * 4.5)
      for (const key of ['bg', 'accent', 'text'] as const) {
        const target = scene.colors[key]
        for (let i = 0; i < 3; i++) cur[key][i] += (target[i] - cur[key][i]) * kc
      }
      const km = 1 - Math.exp(-dt * 2.5)
      cur.mx += (pointer.nx.get() - cur.mx) * km
      cur.my += (-pointer.ny.get() - cur.my) * km

      gl.uniform2f(U.res, canvas.width, canvas.height)
      gl.uniform1f(U.time, (now - t0) / 1000)
      gl.uniform2f(U.mouse, cur.mx, cur.my)
      gl.uniform3fv(U.bg, cur.bg)
      gl.uniform3fv(U.accent, cur.accent)
      gl.uniform3fv(U.text, cur.text)
      const kg = 1 - Math.exp(-dt * 6)
      for (let i = 0; i < 2; i++) {
        cur.cup[i] += (scene.cupBase[i] - cur.cup[i]) * kg
        cur.glow[i] += (scene.glow[i] - cur.glow[i]) * kg
      }
      cur.glowR += (scene.glowR - cur.glowR) * kg
      gl.uniform2fv(U.cup, cur.cup)
      gl.uniform2fv(U.glow, cur.glow)
      gl.uniform1f(U.glowR, cur.glowR)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const start = () => {
      cancelAnimationFrame(raf)
      last = 0
      raf = requestAnimationFrame(frame)
    }
    const onVisibility = () => (document.hidden ? cancelAnimationFrame(raf) : start())
    document.addEventListener('visibilitychange', onVisibility)
    start()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibility)
      gl.deleteProgram(prog)
      gl.deleteBuffer(buf)
    }
  }, [])

  return <canvas ref={ref} className="bg-canvas" aria-hidden="true" />
}
