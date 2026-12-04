"use client";

import { useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { cn } from "@/lib/utils";

/*
 * Hover Reveal — a product hero. A stack of cut-out images morphs from one to
 * the next while the object floats, and the pointer paints a mask that reveals
 * another image underneath it.
 *
 * Everything is drawn by one WebGL2 fragment shader:
 *   morph    dissolve (noise front that starts at the object), crossfade, or
 *            liquid (dissolve with stronger flow distortion)
 *   reveal   a mask, chosen by `shape`, that swaps in the reveal image sharp and
 *            undistorted; the page background is never tinted
 *
 * Mask sources:
 *   heat field   a half-float texture the pointer splats into and that decays
 *                over `fade` seconds. For "fluid" it is the dye of a small
 *                stable-fluids simulation (advected, with vorticity). "shatter",
 *                "pixel", "halftone" and "brush" read it without the flow.
 *   points       up to 24 pointer samples with a radius and a life, for "gooey"
 *                (metaballs) and "ripple" (expanding banded rings)
 *   lead         the smoothed pointer itself, for "circle" and the gooey head
 *
 * The composition comes from two art-directed frames (desktop 1440 × 952 and
 * mobile 390 × 772, below a 72px nav), scaled to fit the container. The canvas
 * covers the whole container so the object may bleed past the frame.
 */

/* ------------------------------------------------------------------ types -- */

export type HoverRevealShape = "fluid" | "gooey" | "circle" | "shatter" | "pixel" | "halftone" | "brush" | "ripple";
export type HoverRevealMorph = "dissolve" | "crossfade" | "liquid";
export type HoverRevealTarget = "next" | "previous" | number;
export type HoverRevealQuality = "low" | "medium" | "high";
export type HoverRevealHandle = { replay: () => void; next: () => void };

export type HoverRevealProps = {
  /** Cut-out images (transparent PNG/WebP work best), shown in this order. */
  images: readonly string[];
  /** Large word behind (or in front of) the object. */
  title?: string;
  /** Smaller word, right-aligned under the title. */
  subtitle?: string;
  /** Two lines; the second is bold. */
  tagline?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  showText?: boolean;
  /** Draw the title behind the object (true) or over it. */
  titleBehind?: boolean;
  fontFamily?: string;
  color?: string;
  background?: string;
  /** px number or any CSS length, e.g. "100svh". */
  height?: number | string;

  /** Cycle through the images on its own. */
  autoplay?: boolean;
  /** s each image rests before the next morph. */
  hold?: number;
  /** s per morph. */
  morphDuration?: number;
  /** GSAP ease name for the morph, e.g. "sine.inOut". */
  ease?: string;
  morph?: HoverRevealMorph;
  /** px (in the design frame) of up-and-down float; 0 keeps it still. */
  floatAmplitude?: number;
  /** Float cycles per ~6 s; 1 ≈ one gentle bob. */
  floatSpeed?: number;
  /** Hold the cycle while the pointer is over the hero and until the reveal has faded. */
  pauseOnHover?: boolean;
  paused?: boolean;

  shape?: HoverRevealShape;
  /** px (in the design frame): brush radius of the reveal. */
  size?: number;
  /** s the reveal takes to fade after the pointer moves on. */
  fade?: number;
  /** Curl of the fluid edge (fluid only). */
  swirl?: number;
  /** 0 = crisp edge, 1 = soft edge. */
  softness?: number;
  /** px: cell size for shatter, pixel and halftone; ring spacing for ripple. */
  cellSize?: number;
  /** Which image the reveal shows, relative to the one on screen, or a fixed index. */
  target?: HoverRevealTarget;
  /** Let touch drags paint the reveal (blocks page scroll that starts on the hero). */
  touchReveal?: boolean;
  quality?: HoverRevealQuality;

  /** Scale of the object box around its design position. */
  imageScale?: number;
  /** px (in the design frame) to move the object down (+) or up (−). */
  imageOffset?: number;
  glow?: boolean;
  /** Glow color behind the object, one per image (repeats if shorter). */
  glowColors?: readonly string[];

  className?: string;
  style?: React.CSSProperties;
  ref?: React.Ref<HoverRevealHandle>;
};

/* ----------------------------------------------------------------- frames -- */

type Frame = {
  W: number;
  H: number;
  /** object box: x, y, w, h */
  rect: [number, number, number, number];
  glow: [number, number, number, number];
  title: { x: number; base: number; cap: number; len: number };
  subtitle: { right: number; base: number; cap: number };
  tagline: { top: number; size: number; line: number };
  ctas: { top: number; column: boolean; width: number; height: number; gap: number };
};

const FRAMES: Record<"desktop" | "mobile", Frame> = {
  desktop: {
    W: 1440, H: 952,
    rect: [40, -24, 1360, 1016],
    glow: [326, 227, 760, 380],
    title: { x: 88, base: 273, cap: 225, len: 1264 },
    subtitle: { right: 1353, base: 402, cap: 77 },
    tagline: { top: 672, size: 20, line: 32 },
    ctas: { top: 684, column: false, width: 160, height: 52, gap: 16 },
  },
  mobile: {
    W: 390, H: 772,
    rect: [-301.65, 41.27, 993.29, 742.06],
    glow: [-92, 225, 555, 278],
    title: { x: 17, base: 98, cap: 67, len: 354 },
    subtitle: { right: 372, base: 131, cap: 23 },
    tagline: { top: 134, size: 16, line: 23 },
    ctas: { top: 524, column: true, width: 218, height: 42, gap: 16 },
  },
};

/** Container widths below this use the mobile frame. */
const MOBILE_MAX = 640;

const SHAPES: HoverRevealShape[] = ["fluid", "gooey", "circle", "shatter", "pixel", "halftone", "brush", "ripple"];
const HEAT_SHAPES = new Set<HoverRevealShape>(["fluid", "shatter", "pixel", "halftone", "brush"]);
const QUALITY = {
  low: { vel: 64, dye: 256, dpr: 1 },
  medium: { vel: 128, dye: 512, dpr: 1.5 },
  high: { vel: 192, dye: 1024, dpr: 2 },
} as const;
const MAX_PTS = 24;

/* ---------------------------------------------------------------- shaders -- */

const VS = `#version 300 es
in vec2 aPos; uniform vec2 texel; out vec2 vUv, vL, vR, vT, vB;
void main(){ vUv = aPos*.5+.5; vL = vUv-vec2(texel.x,0.); vR = vUv+vec2(texel.x,0.);
  vT = vUv+vec2(0.,texel.y); vB = vUv-vec2(0.,texel.y); gl_Position = vec4(aPos,0.,1.); }`;

const HEAD = `#version 300 es
precision highp float; precision highp sampler2D;
in vec2 vUv, vL, vR, vT, vB; out vec4 o;
`;

const FS = {
  splat: `uniform sampler2D uT; uniform float aspect, radius, cap; uniform vec3 color; uniform vec2 point;
    void main(){ vec2 p = vUv-point; p.x *= aspect; vec3 s = exp(-dot(p,p)/radius)*color;
      o = vec4(clamp(texture(uT,vUv).xyz + s, -cap, cap), 1.); }`,
  advect: `uniform sampler2D uVel, uSrc; uniform vec2 vtex; uniform float dt, diss;
    void main(){ vec2 c = vUv - dt*texture(uVel,vUv).xy*vtex; o = texture(uSrc,c)/(1.+diss*dt); }`,
  divergence: `uniform sampler2D uVel;
    void main(){ float L=texture(uVel,vL).x, R=texture(uVel,vR).x, T=texture(uVel,vT).y, B=texture(uVel,vB).y;
      vec2 C=texture(uVel,vUv).xy; if(vL.x<0.)L=-C.x; if(vR.x>1.)R=-C.x; if(vT.y>1.)T=-C.y; if(vB.y<0.)B=-C.y;
      o = vec4(.5*(R-L+T-B),0.,0.,1.); }`,
  curl: `uniform sampler2D uVel;
    void main(){ o = vec4(.5*(texture(uVel,vR).y-texture(uVel,vL).y-texture(uVel,vT).x+texture(uVel,vB).x),0.,0.,1.); }`,
  vorticity: `uniform sampler2D uVel, uCurl; uniform float curl, dt;
    void main(){ float L=texture(uCurl,vL).x, R=texture(uCurl,vR).x, T=texture(uCurl,vT).x, B=texture(uCurl,vB).x, C=texture(uCurl,vUv).x;
      vec2 f = .5*vec2(abs(T)-abs(B), abs(R)-abs(L)); f /= length(f)+1e-4; f *= curl*C; f.y *= -1.;
      o = vec4(clamp(texture(uVel,vUv).xy + f*dt, -1000., 1000.), 0., 1.); }`,
  scale: `uniform sampler2D uT; uniform float value; void main(){ o = value*texture(uT,vUv); }`,
  pressure: `uniform sampler2D uP, uDiv;
    void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x;
      o = vec4((L+R+B+T-texture(uDiv,vUv).x)*.25,0.,0.,1.); }`,
  grad: `uniform sampler2D uP, uVel;
    void main(){ float L=texture(uP,vL).x, R=texture(uP,vR).x, T=texture(uP,vT).x, B=texture(uP,vB).x;
      o = vec4(texture(uVel,vUv).xy - vec2(R-L,T-B), 0., 1.); }`,
  display: `
    uniform sampler2D uFrom, uTo, uReveal, uHeat;
    uniform vec4 uFitFrom, uFitTo, uFitRev, uRect, uPts[${MAX_PTS}];
    uniform vec3 uLead;
    uniform vec2 uView, uOff, uCanvas, uFloat;
    uniform float uProgress, uTime, uSoft, uCell, uHasReveal;
    uniform int uMorph, uShape;

    vec3 permute(vec3 x){ return mod(((x*34.)+1.)*x, 289.); }
    float snoise(vec2 v){
      const vec4 C = vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);
      vec2 i = floor(v + dot(v, C.yy)); vec2 x0 = v - i + dot(i, C.xx);
      vec2 i1 = (x0.x > x0.y) ? vec2(1.,0.) : vec2(0.,1.);
      vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.);
      vec3 p = permute(permute(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));
      vec3 m = max(.5 - vec3(dot(x0,x0), dot(x12.xy,x12.xy), dot(x12.zw,x12.zw)), 0.); m = m*m; m = m*m;
      vec3 x = 2.*fract(p*C.www) - 1.; vec3 h = abs(x) - .5; vec3 ox = floor(x + .5); vec3 a0 = x - ox;
      m *= 1.79284291400159 - .85373472095314*(a0*a0 + h*h);
      vec3 g; g.x = a0.x*x0.x + h.x*x0.y; g.yz = a0.yz*x12.xz + h.yz*x12.yw; return 130.*dot(m, g);
    }
    float fbm(vec2 p){ float f=0., a=.5; for(int i=0;i<3;i++){ f+=a*snoise(p); p*=2.; a*=.5; } return f; }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    vec2 hash2(vec2 p){ return fract(sin(vec2(dot(p,vec2(127.1,311.7)), dot(p,vec2(269.5,183.3))))*43758.5453); }

    vec4 samp(sampler2D t, vec2 s, vec4 fit){
      vec2 st = (s - fit.xy) / fit.zw;
      if(st.x<0.||st.y<0.||st.x>1.||st.y>1.) return vec4(0.);
      return texture(t, st);
    }
    float heatAt(vec2 q){ return texture(uHeat, vec2(q.x/uCanvas.x, 1. - q.y/uCanvas.y)).r; }

    void main(){
      vec2 sv = vec2(vUv.x, 1.-vUv.y);
      vec2 q  = sv * uCanvas;               // css px, y down
      vec2 px = sv * uView - uOff;          // design-frame px
      vec2 s  = (px - uRect.xy) / uRect.zw; // object box uv
      s.y += sin(uTime*uFloat.y) * uFloat.x / uRect.w;

      /* ---- morph ---- */
      float p = uProgress, m = p, amp = 0., zoom = 0.;
      vec2 c = vec2(.5, .4), flow = vec2(0.);
      if(uMorph != 1){
        float n = fbm(s*1.6 + 1.7)*.5 + .5;
        float r = length((s - c) * vec2(1., 1.25));
        float field = clamp(n*.55 + r*.6, 0., 1.);
        const float w = .32;
        m = smoothstep(field - w, field + w, p*(1. + 2.*w) - w);
        float front = smoothstep(0., .5, m) * smoothstep(1., .5, m);
        flow = vec2(fbm(s*1.6 + vec2(5.2,1.3) + uTime*.04), fbm(s*1.6 + vec2(9.1,4.7) - uTime*.04));
        amp = uMorph == 2 ? .055*front + .02*sin(3.14159*p) : .012*front + .004*sin(3.14159*p);
        zoom = .02;
      }
      vec2 sA = (s - c)*(1. + zoom*p)      + c + flow*amp;
      vec2 sB = (s - c)*(1. - zoom*(1.-p)) + c - flow*amp;
      vec4 col = samp(uFrom, sA, uFitFrom)*(1. - m) + samp(uTo, sB, uFitTo)*m;

      /* ---- reveal mask ---- */
      float e = mix(.015, .3, uSoft), mask = 0.;
      if(uShape == 0){                                   // fluid ink
        mask = smoothstep(.2 - e*.6, .2 + e*.6, heatAt(q));
      } else if(uShape == 1){                            // gooey metaballs
        vec2 wq = q + vec2(snoise(q*.011 + uTime*.45), snoise(q*.011 + 31.7 - uTime*.45)) * 14.;
        float f = 0.;
        for(int i=0;i<${MAX_PTS};i++){ vec2 d = wq - uPts[i].xy; f += uPts[i].z*uPts[i].z / (dot(d,d) + 1.); }
        vec2 d = wq - uLead.xy; f += uLead.z*uLead.z / (dot(d,d) + 1.);
        mask = smoothstep(1. - e, 1. + e, f);
      } else if(uShape == 2){                            // circle lens
        float d = length(q - uLead.xy), r = uLead.z, edge = max(1., r*mix(.02, .6, uSoft));
        mask = r < .5 ? 0. : 1. - smoothstep(r - edge, r, d);
      } else if(uShape == 3){                            // shatter (Voronoi shards)
        vec2 g = q / uCell, ip = floor(g), fp = fract(g), best = vec2(0.);
        float d1 = 8., d2 = 8.;
        for(int y=-1;y<=1;y++) for(int x=-1;x<=1;x++){
          vec2 off = vec2(float(x), float(y)), cp = off + .15 + .7*hash2(ip + off);
          float d = length(cp - fp);
          if(d < d1){ d2 = d1; d1 = d; best = ip + cp; } else if(d < d2){ d2 = d; }
        }
        float th = .1 + .45*hash(floor(best*13.7));
        mask = smoothstep(th - e*.4, th + e*.4, heatAt(best*uCell)) * step(1.2/uCell, d2 - d1);
      } else if(uShape == 4){                            // pixel grid
        vec2 id = floor(q/uCell), f = fract(q/uCell);
        float th = .1 + .45*hash(id), gap = 1./uCell;
        mask = smoothstep(th - e*.4, th + e*.4, heatAt((id + .5)*uCell)) * step(gap, f.x) * step(gap, f.y);
      } else if(uShape == 5){                            // halftone dots, 45° screen
        mat2 R = mat2(.70710678, -.70710678, .70710678, .70710678);
        vec2 rq = R*q, id = floor(rq/uCell), cr = (id + .5)*uCell;
        float h = clamp(heatAt(transpose(R)*cr) / .85, 0., 1.), rad = sqrt(h)*uCell*.58;   // dots stay separate
        float aa = max(.75, rad*mix(.02, .5, uSoft));
        mask = rad < .5 ? 0. : 1. - smoothstep(rad - aa, rad, length(rq - cr));
      } else if(uShape == 6){                            // brush / spray
        float base = heatAt(q);   // grain only where the stroke is, never on untouched areas
        float h = base + (fbm(q*.02 + 3.1)*.22 + (hash(floor(q)) - .5)*.14) * smoothstep(.02, .15, base);
        mask = smoothstep(.3 - e*.5, .3 + e*.5, h);
      } else {                                           // ripple rings
        for(int i=0;i<${MAX_PTS};i++){
          vec4 P = uPts[i];
          if(P.w <= 0. || P.z <= 0.) continue;
          float age = 1. - P.w, R = P.z*(.15 + age), d = length(q - P.xy);
          float disc = 1. - smoothstep(R - 2., R, d);
          float rings = smoothstep(.5 - e, .5 + e, fract((R - d)/uCell));
          mask = max(mask, disc*rings*smoothstep(0., .35, P.w));
        }
      }
      if(uHasReveal > .5) col = mix(col, samp(uReveal, s, uFitRev), clamp(mask, 0., 1.));
      o = col;
    }`,
};

/* ------------------------------------------------------------ gl helpers -- */

type Prog = { use: () => Record<string, WebGLUniformLocation | null> };
type Fbo = { t: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number; texel: [number, number] };
type DFbo = { read: Fbo; write: Fbo; texel: [number, number]; swap: () => void };
type Tex = { t: WebGLTexture; fit: [number, number, number, number]; aspect: number };

function createGl(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false });
  if (!gl) return null;
  const floatOk = !!gl.getExtension("EXT_color_buffer_float");

  const compile = (type: number, src: string) => {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) ?? "shader");
    return sh;
  };
  const program = (fs: string): Prog => {
    const p = gl.createProgram()!;
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, HEAD + fs));
    gl.bindAttribLocation(p, 0, "aPos");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) ?? "link");
    const un: Record<string, WebGLUniformLocation | null> = {};
    const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) as number;
    for (let i = 0; i < n; i++) {
      const name = gl.getActiveUniform(p, i)!.name.replace(/\[0\]$/, "");
      un[name] = gl.getUniformLocation(p, name);
    }
    return { use: () => (gl.useProgram(p), un) };
  };
  const texture = (w: number, h: number, internal: number, format: number, type: number, data: ArrayBufferView | null = null) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, data);
    return t;
  };
  const fbo = (w: number, h: number): Fbo => {
    const t = texture(w, h, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);
    const fb = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    return { t, fb, w, h, texel: [1 / w, 1 / h] };
  };
  const dfbo = (w: number, h: number): DFbo => {
    const o: DFbo = { read: fbo(w, h), write: fbo(w, h), texel: [1 / w, 1 / h], swap: () => ([o.read, o.write] = [o.write, o.read]) };
    return o;
  };
  const freeFbo = (f: Fbo) => (gl.deleteTexture(f.t), gl.deleteFramebuffer(f.fb));
  const bind = (unit: number, t: WebGLTexture) => (gl.activeTexture(gl.TEXTURE0 + unit), gl.bindTexture(gl.TEXTURE_2D, t), unit);
  const blit = (target: Fbo | null) => {
    if (target) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.fb);
      gl.viewport(0, 0, target.w, target.h);
    } else {
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const P = {
    display: program(FS.display),
    ...(floatOk
      ? {
          splat: program(FS.splat), advect: program(FS.advect), divergence: program(FS.divergence), curl: program(FS.curl),
          vorticity: program(FS.vorticity), scale: program(FS.scale), pressure: program(FS.pressure), grad: program(FS.grad),
        }
      : {}),
  } as Record<string, Prog>;
  const empty = texture(1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));

  return { gl, floatOk, P, empty, texture, fbo, dfbo, freeFbo, bind, blit };
}

/* -------------------------------------------------------------- component -- */

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export function HoverReveal(props: HoverRevealProps) {
  const {
    images,
    title = "LUMINA",
    subtitle = "ESPRIT",
    tagline = "Walk on\nanything",
    primaryLabel = "Shop Now",
    primaryHref = "#",
    secondaryLabel = "Explore More",
    secondaryHref = "#",
    showText = true,
    titleBehind = true,
    fontFamily,
    color = "#29282D",
    background = "#F5F5F5",
    height = 600,
    glow = true,
    glowColors = ["#CDD2D6", "#CBCFC8", "#D3CECA"],
    touchReveal = true,
    className,
    style,
    ref,
  } = props;

  const live = useRef(props);
  live.current = props;

  const uid = useId().replace(/:/g, "");
  const rootRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const titleRef = useRef<SVGTextElement>(null);
  const subRef = useRef<SVGTextElement>(null);
  const tagRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const engine = useRef<{ replay: () => void; next: () => void; reschedule: () => void; setImages: (l: readonly string[]) => void } | null>(null);

  const [box, setBox] = useState({ w: 0, h: 0 });
  const [active, setActive] = useState(0);
  const [noGl, setNoGl] = useState(false);
  const [type, setType] = useState({ titleSize: 0, subSize: 0, inkLeft: 0 });

  const mode = box.w && box.w < MOBILE_MAX ? "mobile" : "desktop";
  const F = FRAMES[mode];
  const u = box.w && box.h ? Math.min(box.w / F.W, box.h / F.H) : 0;
  const sx = (box.w - F.W * u) / 2;
  const sy = (box.h - F.H * u) / 2;

  /** Live geometry for the render loop. */
  const geo = useRef({ F, u, sx, sy, w: 0, h: 0 });
  geo.current = { F, u, sx, sy, w: box.w, h: box.h };

  useImperativeHandle(ref, () => ({ replay: () => engine.current?.replay(), next: () => engine.current?.next() }), []);

  /* ---------------------------------------------------- size & type fit -- */
  useLayoutEffect(() => {
    const el = rootRef.current!;
    const ro = new ResizeObserver(([e]) => {
      const r = e!.contentRect;
      setBox({ w: Math.round(r.width), h: Math.round(r.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const fit = () => {
      const t = titleRef.current;
      if (!t || !u) return;
      const family = getComputedStyle(t).fontFamily;
      const ctx = document.createElement("canvas").getContext("2d")!;
      ctx.font = `400 100px ${family}`;
      const capRatio = ctx.measureText("H").actualBoundingBoxAscent / 100 || 0.7;
      const m = ctx.measureText(title || "H");
      // Fill the design width, but never grow past the design cap height (short words).
      const titleSize = Math.min(F.title.len / (m.width / 100 || 1), (F.title.cap * 1.15) / capRatio);
      const inkLeft = F.title.x - (m.actualBoundingBoxLeft / 100) * titleSize;
      setType({ titleSize, subSize: F.subtitle.cap / capRatio, inkLeft });
    };
    fit();
    document.fonts?.ready.then(fit);
    document.fonts?.addEventListener?.("loadingdone", fit);
    return () => document.fonts?.removeEventListener?.("loadingdone", fit);
  }, [title, fontFamily, mode, u, F]);

  /* -------------------------------------------------------------- engine -- */
  useEffect(() => {
    const canvas = canvasRef.current!;
    const root = rootRef.current!;
    let ctx: ReturnType<typeof createGl> = null;
    try {
      ctx = createGl(canvas);
    } catch (err) {
      console.error(err);
    }
    if (!ctx) {
      setNoGl(true);
      return;
    }
    const { gl, floatOk, P, empty, texture, dfbo, fbo, freeFbo, bind, blit } = ctx;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

    let textures: Tex[] = [];
    let fromT: Tex | null = null;
    let toT: Tex | null = null;
    const st = { progress: 0 };
    let current = 0;
    let shown = 0;
    let busy = false;
    let introDone = false;
    let hovering = false;
    let leftAt = -1e9;
    let lastSplat = -1e9;
    let call: gsap.core.Tween | null = null;
    let morphTl: gsap.core.Timeline | null = null;
    let introTl: gsap.core.Timeline | null = null;
    const hover = { v: 0 };

    /* ---------------- sim ---------------- */
    let vel: DFbo | null = null, pres: DFbo | null = null, dye: DFbo | null = null;
    let div: Fbo | null = null, curlF: Fbo | null = null;
    let simKey = "";
    const buildSim = () => {
      if (!floatOk) return;
      const q = QUALITY[live.current.quality ?? "medium"];
      const a = Math.max(0.2, canvas.clientWidth / Math.max(1, canvas.clientHeight));
      const key = `${q.vel}:${q.dye}:${a.toFixed(2)}`;
      if (key === simKey) return;
      simKey = key;
      for (const o of [vel, pres, dye]) if (o) (freeFbo(o.read), freeFbo(o.write));
      for (const f of [div, curlF]) if (f) freeFbo(f);
      const size = (res: number) => (a > 1 ? [Math.round(res * a), res] : [res, Math.round(res / a)]) as [number, number];
      const [vw, vh] = size(q.vel), [dw, dh] = size(q.dye);
      vel = dfbo(vw, vh); pres = dfbo(vw, vh); dye = dfbo(dw, dh); div = fbo(vw, vh); curlF = fbo(vw, vh);
    };

    const splat = (x: number, y: number, dx: number, dy: number, radiusPx: number, fluid: boolean) => {
      if (!vel || !dye) return;
      const un = P.splat!.use();
      const a = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      const r = Math.pow(radiusPx / Math.max(1, canvas.clientHeight), 2) * 0.9;
      gl.uniform1f(un.aspect!, a);
      gl.uniform2f(un.point!, x, y);
      gl.uniform1f(un.radius!, r);
      if (fluid) {
        gl.uniform2f(un.texel!, ...vel.texel);
        gl.uniform1i(un.uT!, bind(0, vel.read.t));
        gl.uniform3f(un.color!, dx, dy, 0);
        gl.uniform1f(un.cap!, 1e4);
        blit(vel.write);
        vel.swap();
      }
      gl.uniform2f(un.texel!, ...dye.texel);
      gl.uniform1i(un.uT!, bind(0, dye.read.t));
      gl.uniform3f(un.color!, 0.9, 0.9, 0.9);
      gl.uniform1f(un.cap!, 1.25);
      blit(dye.write);
      dye.swap();
    };

    const step = (dt: number, fluid: boolean, diss: number) => {
      if (!vel || !dye || !pres || !div || !curlF) return;
      if (!fluid) {
        const un = P.scale!.use();
        gl.uniform2f(un.texel!, ...dye.texel);
        gl.uniform1i(un.uT!, bind(0, dye.read.t));
        gl.uniform1f(un.value!, 1 / (1 + diss * dt));
        blit(dye.write);
        dye.swap();
        return;
      }
      const L = live.current;
      let un = P.curl!.use();
      gl.uniform2f(un.texel!, ...vel.texel); gl.uniform1i(un.uVel!, bind(0, vel.read.t)); blit(curlF);
      un = P.vorticity!.use();
      gl.uniform2f(un.texel!, ...vel.texel); gl.uniform1i(un.uVel!, bind(0, vel.read.t)); gl.uniform1i(un.uCurl!, bind(1, curlF.t));
      gl.uniform1f(un.curl!, L.swirl ?? 24); gl.uniform1f(un.dt!, dt); blit(vel.write); vel.swap();
      un = P.divergence!.use();
      gl.uniform2f(un.texel!, ...vel.texel); gl.uniform1i(un.uVel!, bind(0, vel.read.t)); blit(div);
      un = P.scale!.use();
      gl.uniform2f(un.texel!, ...pres.texel); gl.uniform1i(un.uT!, bind(0, pres.read.t)); gl.uniform1f(un.value!, 0.8); blit(pres.write); pres.swap();
      un = P.pressure!.use();
      gl.uniform2f(un.texel!, ...vel.texel); gl.uniform1i(un.uDiv!, bind(0, div.t));
      for (let i = 0; i < 20; i++) { gl.uniform1i(un.uP!, bind(1, pres.read.t)); blit(pres.write); pres.swap(); }
      un = P.grad!.use();
      gl.uniform2f(un.texel!, ...vel.texel); gl.uniform1i(un.uP!, bind(0, pres.read.t)); gl.uniform1i(un.uVel!, bind(1, vel.read.t)); blit(vel.write); vel.swap();
      un = P.advect!.use();
      gl.uniform2f(un.texel!, ...vel.texel); gl.uniform2f(un.vtex!, ...vel.texel); gl.uniform1f(un.dt!, dt);
      gl.uniform1i(un.uVel!, bind(0, vel.read.t)); gl.uniform1i(un.uSrc!, 0); gl.uniform1f(un.diss!, 0.35); blit(vel.write); vel.swap();
      gl.uniform2f(un.texel!, ...dye.texel);
      gl.uniform1i(un.uVel!, bind(0, vel.read.t)); gl.uniform1i(un.uSrc!, bind(1, dye.read.t)); gl.uniform1f(un.diss!, diss); blit(dye.write); dye.swap();
    };

    /* ---------------- pointer ---------------- */
    type Pt = { x: number; y: number; r: number; life: number; decay: number };
    const pts: Pt[] = [];
    const ptBuf = new Float32Array(MAX_PTS * 4);
    const lead = { x: 0, y: 0, tx: 0, ty: 0 };
    let last: { x: number; y: number } | null = null;
    let lastSpawn: { x: number; y: number } | null = null;

    const local = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height };
    };
    const allowed = (e: PointerEvent) => e.pointerType !== "touch" || live.current.touchReveal !== false;

    const onEnter = (e: PointerEvent) => {
      if (!allowed(e)) return;
      const p = local(e);
      lead.x = lead.tx = p.x; lead.y = lead.ty = p.y;
      last = lastSpawn = p;
      hovering = true;
      gsap.to(hover, { v: 1, duration: 0.5, ease: "power3.out", overwrite: "auto" });
    };
    const onLeave = () => {
      hovering = false;
      leftAt = performance.now();
      last = lastSpawn = null;
      gsap.to(hover, { v: 0, duration: 0.8, ease: "power2.inOut", overwrite: "auto" });
    };
    const onMove = (e: PointerEvent) => {
      if (!allowed(e)) return;
      if (!hovering) onEnter(e);
      const L = live.current;
      const p = local(e);
      const shape = L.shape ?? "fluid";
      const sizePx = (L.size ?? 60) * Math.max(0.35, geo.current.u);
      const fade = Math.max(0.2, L.fade ?? 3);
      lead.tx = p.x; lead.ty = p.y;
      if (last) {
        const dxp = p.x - last.x, dyp = p.y - last.y;
        if (HEAT_SHAPES.has(shape) && (dxp || dyp)) {
          const a = p.w / p.h;
          let dx = dxp / p.w, dy = dyp / p.h;
          if (a < 1) dx *= a; else dy /= a;
          splat(p.x / p.w, 1 - p.y / p.h, dx * 5200, -dy * 5200, sizePx, shape === "fluid");
          lastSplat = performance.now();
        }
      }
      last = p;
      if (!lastSpawn) lastSpawn = p;
      const d = Math.hypot(p.x - lastSpawn.x, p.y - lastSpawn.y);
      if (shape === "gooey" && d > 14 * Math.max(0.5, geo.current.u)) {
        const speed = Math.min(d, 120);
        pts.push({ x: p.x, y: p.y, r: sizePx * gsap.utils.random(0.65, 1.05) + speed * 0.25, life: 1, decay: 1 / fade });
        if (speed > 34 && Math.random() < 0.45) {
          const nx = -(p.y - lastSpawn.y) / d, ny = (p.x - lastSpawn.x) / d;
          const side = Math.random() < 0.5 ? -1 : 1, off = sizePx * gsap.utils.random(0.9, 1.8);
          pts.push({ x: p.x + nx * off * side, y: p.y + ny * off * side, r: sizePx * gsap.utils.random(0.15, 0.32), life: 1, decay: 1.5 / fade });
        }
        lastSpawn = p;
      } else if (shape === "ripple" && d > sizePx * 0.9) {
        pts.push({ x: p.x, y: p.y, r: sizePx * 2.4, life: 1, decay: 1 / fade });
        lastSpawn = p;
      }
      while (pts.length > MAX_PTS) pts.shift();
    };
    const onDown = (e: PointerEvent) => {
      if (!allowed(e)) return;
      if ((live.current.shape ?? "fluid") === "ripple") {
        const p = local(e), sizePx = (live.current.size ?? 60) * Math.max(0.35, geo.current.u);
        pts.push({ x: p.x, y: p.y, r: sizePx * 3.4, life: 1, decay: 1 / Math.max(0.2, live.current.fade ?? 3) });
        while (pts.length > MAX_PTS) pts.shift();
      }
    };
    root.addEventListener("pointerenter", onEnter);
    root.addEventListener("pointerleave", onLeave);
    root.addEventListener("pointercancel", onLeave);
    root.addEventListener("pointermove", onMove);
    root.addEventListener("pointerdown", onDown);

    /* ---------------- cycle ---------------- */
    const n = () => textures.length;
    const targetOf = (i: number) => {
      const t = live.current.target ?? "next";
      if (!n()) return 0;
      if (t === "next") return (i + 1) % n();
      if (t === "previous") return (i - 1 + n()) % n();
      return clamp(Math.round(t), 0, n() - 1);
    };
    const motionOff = () => reduce || !!live.current.paused;

    const schedule = () => {
      call?.kill();
      call = null;
      const L = live.current;
      if (!introDone || busy || motionOff() || L.autoplay === false || n() < 2) return;
      const tick = () => {
        const L2 = live.current;
        const fadeMs = Math.max(0.2, L2.fade ?? 3) * 1000;
        if ((L2.pauseOnHover ?? true) && (hovering || performance.now() - leftAt < fadeMs)) {
          call = gsap.delayedCall(0.3, tick);
          return;
        }
        goTo((current + 1) % n());
      };
      call = gsap.delayedCall(Math.max(0, L.hold ?? 3), tick);
    };

    const goTo = (next: number) => {
      if (busy || !n() || next === current) return;
      call?.kill();
      busy = true;
      const L = live.current;
      const dur = reduce ? 0.6 : Math.max(0.1, L.morphDuration ?? 2);
      fromT = textures[current]!;
      toT = textures[next]!;
      st.progress = 0;
      morphTl = gsap.timeline({
        onComplete: () => {
          current = next;
          fromT = toT;
          st.progress = 0;
          busy = false;
          schedule();
        },
      });
      morphTl
        .to(st, { progress: 1, duration: dur, ease: L.ease ?? "sine.inOut" }, 0)
        .call(() => { shown = next; setActive(next); }, [], dur / 2);
    };

    const replay = () => {
      if (!n()) return;
      introTl?.kill();
      morphTl?.kill();
      call?.kill();
      busy = true;
      introDone = false;
      fromT = null;
      toT = textures[current]!;
      st.progress = 0;
      const tl = gsap.timeline({ defaults: { ease: "expo.out", duration: 1.4 } });
      introTl = tl;
      const g = geo.current.F;
      if (titleRef.current) tl.fromTo(titleRef.current, { y: g.title.cap * 1.4 }, { y: 0 }, 0.1);
      if (subRef.current) tl.fromTo(subRef.current, { y: g.subtitle.cap * 1.6 }, { y: 0 }, 0.5);
      if (tagRef.current) tl.fromTo(tagRef.current.querySelectorAll("i"), { yPercent: 110 }, { yPercent: 0, stagger: 0.08, duration: 1.1 }, 0.65);
      if (ctaRef.current) tl.fromTo(ctaRef.current.children, { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.08, duration: 1 }, 0.85);
      if (glowRef.current) tl.fromTo(glowRef.current, { opacity: 0, scale: 0.7 }, { opacity: 0.85, scale: 1, duration: 2, ease: "power2.out" }, 0.3);
      tl.to(st, {
        progress: 1, duration: reduce ? 0.6 : 2, ease: "sine.inOut",
        onComplete: () => {
          fromT = toT;
          st.progress = 0;
          busy = false;
          introDone = true;
          schedule();
        },
      }, 0.3);
    };

    /* ---------------- images ---------------- */
    let loadId = 0;
    const setImages = (list: readonly string[]) => {
      const id = ++loadId;
      Promise.all(
        list.map(
          (src) =>
            new Promise<HTMLImageElement | null>((res) => {
              const img = new Image();
              img.crossOrigin = "anonymous";
              img.onload = () => res(img);
              img.onerror = () => res(null);
              img.src = src;
            }),
        ),
      ).then((imgs) => {
        if (id !== loadId) return;
        const ok = imgs.filter((i): i is HTMLImageElement => !!i);
        const first = !textures.length;
        textures.forEach((t) => gl.deleteTexture(t.t));
        textures = ok.map((img) => {
          const t = texture(1, 1, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          return { t, fit: [0, 0, 1, 1], aspect: img.naturalWidth / img.naturalHeight };
        });
        morphTl?.kill();
        busy = false;
        current = clamp(current, 0, Math.max(0, n() - 1));
        shown = current;
        setActive(current);
        fromT = textures[current] ?? null;
        toT = textures[current] ?? null;
        st.progress = 0;
        if (first) replay();
        else schedule();
      });
    };

    /* ---------------- render ---------------- */
    type Fit = [number, number, number, number];
    const fitFor = (t: Tex | null, rw: number, rh: number): Fit => {
      if (!t) return [0, 0, 1, 1];
      const ra = rw / rh;
      if (t.aspect > ra) { const h = ra / t.aspect; return [0, (1 - h) / 2, 1, h]; }
      const w = t.aspect / ra;
      return [(1 - w) / 2, 0, w, 1];
    };

    const render = (time: number, deltaTime: number) => {
      const L = live.current;
      const G = geo.current;
      if (!G.u || !G.w) return;
      const q = QUALITY[L.quality ?? "medium"];
      const dpr = Math.min(window.devicePixelRatio || 1, q.dpr);
      const cw = Math.round(G.w * dpr), ch = Math.round(G.h * dpr);
      if (canvas.width !== cw || canvas.height !== ch) { canvas.width = cw; canvas.height = ch; }
      buildSim();

      const dt = Math.min(deltaTime / 1000, 1 / 30);
      const shape = L.shape ?? "fluid";
      const fade = Math.max(0.2, L.fade ?? 3);
      const sizePx = (L.size ?? 60) * Math.max(0.35, G.u);
      if (HEAT_SHAPES.has(shape) && performance.now() - lastSplat < (fade + 6) * 1000) step(dt, shape === "fluid", 1.83 / fade);

      lead.x += (lead.tx - lead.x) * 0.2;
      lead.y += (lead.ty - lead.y) * 0.2;
      for (let i = pts.length - 1; i >= 0; i--) {
        const p = pts[i]!;
        p.life -= p.decay * dt;
        if (p.life <= 0) pts.splice(i, 1);
      }
      ptBuf.fill(0);
      pts.forEach((p, i) => {
        const k = i * 4;
        ptBuf[k] = p.x; ptBuf[k + 1] = p.y;
        ptBuf[k + 2] = shape === "gooey" ? p.r * Math.pow(p.life, 0.7) : p.r;
        ptBuf[k + 3] = p.life;
      });
      const leadR = shape === "circle" ? sizePx * 1.6 * hover.v : shape === "gooey" ? sizePx * 1.25 * hover.v : 0;

      const scale = L.imageScale ?? 1;
      const [rx, ry, rw, rh] = G.F.rect;
      const w2 = rw * scale, h2 = rh * scale;
      const rect = [rx + (rw - w2) / 2, ry + (rh - h2) / 2 + (L.imageOffset ?? 0), w2, h2] as const;
      const revealT = textures[targetOf(shown)] ?? null;

      const un = P.display!.use();
      gl.uniform2f(un.texel!, 0, 0);
      gl.uniform1i(un.uFrom!, bind(0, fromT?.t ?? empty));
      gl.uniform1i(un.uTo!, bind(1, toT?.t ?? empty));
      gl.uniform1i(un.uReveal!, bind(2, revealT?.t ?? empty));
      gl.uniform1i(un.uHeat!, bind(3, dye?.read.t ?? empty));
      gl.uniform4f(un.uFitFrom!, ...fitFor(fromT, w2, h2));
      gl.uniform4f(un.uFitTo!, ...fitFor(toT, w2, h2));
      gl.uniform4f(un.uFitRev!, ...fitFor(revealT, w2, h2));
      gl.uniform4f(un.uRect!, ...rect);
      gl.uniform4fv(un.uPts!, ptBuf);
      gl.uniform3f(un.uLead!, lead.x, lead.y, leadR);
      gl.uniform2f(un.uView!, G.w / G.u, G.h / G.u);
      gl.uniform2f(un.uOff!, G.sx / G.u, G.sy / G.u);
      gl.uniform2f(un.uCanvas!, G.w, G.h);
      gl.uniform2f(un.uFloat!, motionOff() ? 0 : L.floatAmplitude ?? 13, (L.floatSpeed ?? 1) * 1.1);
      gl.uniform1f(un.uProgress!, st.progress);
      gl.uniform1f(un.uTime!, time);
      gl.uniform1f(un.uSoft!, clamp(L.softness ?? 0.4, 0, 1));
      gl.uniform1f(un.uCell!, Math.max(4, (L.cellSize ?? 28) * Math.max(0.5, G.u)));
      gl.uniform1f(un.uHasReveal!, revealT ? 1 : 0);
      gl.uniform1i(un.uMorph!, ["dissolve", "crossfade", "liquid"].indexOf(L.morph ?? "dissolve"));
      gl.uniform1i(un.uShape!, SHAPES.indexOf(shape));
      blit(null);
    };
    gsap.ticker.add(render);

    engine.current = {
      replay,
      next: () => n() > 1 && goTo((current + 1) % n()),
      reschedule: () => (busy ? undefined : schedule()),
      setImages,
    };
    setImages(live.current.images);

    return () => {
      gsap.ticker.remove(render);
      call?.kill();
      morphTl?.kill();
      introTl?.kill();
      gsap.killTweensOf(hover);
      root.removeEventListener("pointerenter", onEnter);
      root.removeEventListener("pointerleave", onLeave);
      root.removeEventListener("pointercancel", onLeave);
      root.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerdown", onDown);
      textures.forEach((t) => gl.deleteTexture(t.t));
      gl.getExtension("WEBGL_lose_context")?.loseContext();
      engine.current = null;
    };
  }, []);

  const imageKey = images.join("|");
  useEffect(() => {
    engine.current?.setImages(images);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageKey]);

  useEffect(() => {
    engine.current?.reschedule();
  }, [props.paused, props.autoplay, props.hold]);

  /* -------------------------------------------------------------- render -- */
  const glowColor = glowColors.length ? glowColors[active % glowColors.length] : "transparent";
  const [tag1, ...tagRest] = tagline.split("\n");
  const z = (n: number) => ({ zIndex: n });
  const fu = (v: number) => `${v * u}px`;
  const titleZ = titleBehind ? 1 : 4;
  // Buttons follow the frame scale but never drop below a readable size, and grow
  // with their label instead of letting it overflow.
  const btnFont = Math.max(11, 16 * u);
  const btn: React.CSSProperties = {
    minWidth: F.ctas.column ? "100%" : `max(${fu(F.ctas.width)}, ${Math.round(btnFont * 6.5)}px)`,
    height: F.ctas.column ? F.ctas.height : `max(${fu(F.ctas.height)}, ${Math.round(btnFont * 2.4)}px)`,
    padding: `0 ${Math.max(10, 24 * u)}px`,
    fontSize: btnFont,
    fontWeight: 600,
    whiteSpace: "nowrap",
  };

  return (
    <div
      ref={rootRef}
      className={cn("relative isolate w-full overflow-hidden select-none", className)}
      style={{ height, background, touchAction: touchReveal ? "none" : "auto", ...style }}
    >
      {u > 0 && (
        <div className="pointer-events-none absolute" style={{ left: sx, top: sy, width: F.W * u, height: F.H * u }}>
          {glow && (
            <div
              ref={glowRef}
              aria-hidden
              className="absolute rounded-full opacity-[0.85]"
              style={{
                ...z(0),
                left: fu(F.glow[0]), top: fu(F.glow[1]), width: fu(F.glow[2]), height: fu(F.glow[3]),
                background: glowColor,
                filter: `blur(${(mode === "mobile" ? 90 : 120) * u}px)`,
                transition: `background-color ${props.morphDuration ?? 2}s ease`,
              }}
            />
          )}
          <svg
            aria-hidden
            className="absolute inset-0 h-full w-full overflow-visible"
            style={{ ...z(titleZ), visibility: showText && type.titleSize ? "visible" : "hidden" }}
            viewBox={`0 0 ${F.W} ${F.H}`}
          >
            <defs>
              <clipPath id={`${uid}-t`}>
                <rect x={-F.W} y={-F.H} width={F.W * 3} height={F.H + F.title.base + 4} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${uid}-t)`}>
              <text ref={titleRef} x={F.title.x} y={F.title.base} fontSize={type.titleSize || 100} fill={color} style={{ fontFamily }}>
                {title}
              </text>
            </g>
          </svg>
        </div>
      )}

      <canvas ref={canvasRef} aria-label={title || "Product"} role="img" className="absolute inset-0 h-full w-full" style={z(2)} />

      {noGl && u > 0 && (
        <div className="pointer-events-none absolute" style={{ ...z(2), left: sx, top: sy, width: F.W * u, height: F.H * u }}>
          {images.map((src, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              key={src + i}
              src={src}
              alt=""
              className="absolute object-contain transition-opacity duration-700"
              style={{ left: fu(F.rect[0]), top: fu(F.rect[1]), width: fu(F.rect[2]), height: fu(F.rect[3]), maxWidth: "none", opacity: i === active ? 1 : 0 }}
            />
          ))}
        </div>
      )}

      {u > 0 && (
        <div
          className="pointer-events-none absolute"
          style={{ left: sx, top: sy, width: F.W * u, height: F.H * u, visibility: showText ? "visible" : "hidden" }}
        >
          <svg aria-hidden className="absolute inset-0 h-full w-full overflow-visible" style={z(3)} viewBox={`0 0 ${F.W} ${F.H}`}>
            <defs>
              <clipPath id={`${uid}-s`}>
                <rect x={-F.W} y={F.subtitle.base - F.subtitle.cap * 1.3 - 8} width={F.W * 3} height={F.subtitle.cap * 1.3 + 14} />
              </clipPath>
            </defs>
            <g clipPath={`url(#${uid}-s)`}>
              <text ref={subRef} x={F.subtitle.right} y={F.subtitle.base} textAnchor="end" fontSize={type.subSize || 40} fill={color} style={{ fontFamily }}>
                {subtitle}
              </text>
            </g>
          </svg>

          {(tag1 || tagRest.length > 0) && (
            <p
              ref={tagRef}
              className="absolute uppercase"
              style={{
                ...z(5), left: fu(type.inkLeft || F.title.x), top: fu(F.tagline.top), color, fontFamily,
                fontSize: fu(F.tagline.size), lineHeight: fu(F.tagline.line), fontWeight: 400,
              }}
            >
              <span className="block overflow-hidden"><i className="block not-italic">{tag1}</i></span>
              {tagRest.length > 0 && (
                <span className="block overflow-hidden"><i className="block font-bold not-italic">{tagRest.join(" ")}</i></span>
              )}
            </p>
          )}

          {(primaryLabel || secondaryLabel) && (
            <div
              ref={ctaRef}
              className={cn("pointer-events-auto absolute flex -translate-x-1/2", F.ctas.column && "flex-col")}
              style={{ ...z(6), left: "50%", top: fu(F.ctas.top), gap: fu(F.ctas.gap), width: F.ctas.column ? fu(F.ctas.width) : undefined }}
            >
              {secondaryLabel && (
                <a
                  href={secondaryHref}
                  className="group relative isolate flex items-center justify-center overflow-hidden rounded-full border border-white text-white transition-colors duration-500 ease-fluid-out hover:text-[#29282D]"
                  style={{ ...btn, order: F.ctas.column ? 1 : 0 }}
                >
                  <span aria-hidden className="absolute -inset-px -z-10 translate-y-[101%] rounded-full bg-white transition-transform duration-500 ease-fluid-out group-hover:translate-y-0" />
                  {secondaryLabel}
                </a>
              )}
              {primaryLabel && (
                <a
                  href={primaryHref}
                  className="group relative isolate flex items-center justify-center overflow-hidden rounded-full border border-white bg-white text-[#29282D] transition-colors duration-500 ease-fluid-out hover:border-[#29282D] hover:text-white"
                  style={{ ...btn, order: 0 }}
                >
                  <span aria-hidden className="absolute -inset-px -z-10 translate-y-[101%] rounded-full bg-[#29282D] transition-transform duration-500 ease-fluid-out group-hover:translate-y-0" />
                  {primaryLabel}
                </a>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
