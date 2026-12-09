import React from 'react';
import {AbsoluteFill, Easing, Img, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {measureText} from '@remotion/layout-utils';

/**
 * Recreación de los primeros 8 s del promo de referencia.
 * Todo se diseña en el espacio original (720×540) y se escala ×2 a 1440×1080.
 * La marca final es genérica: cambia MARCA para poner la tuya.
 */
export const W0 = 720;
export const H0 = 540;
export const DURACION_S = 8;

const MARCA = {palabra: 'Marca', segunda: 'Pro', version: '2.0', sufijo: 'edit'};

const FUENTE = 'Inter, "Helvetica Neue", Arial, sans-serif';
const GRIS = '#2e2e2e';
const MORADO = '#9b1ec8';
const MORADO_CLARO = '#c88ae8';

const OUT_EXPO = Easing.bezier(0.16, 1, 0.3, 1);
const OUT_SUAVE = Easing.bezier(0.25, 0.46, 0.45, 0.94);
const IN_OUT = Easing.bezier(0.65, 0, 0.35, 1);

const k = (t: number, a: number, b: number, de = 0, aa = 1, e: (x: number) => number = OUT_EXPO) =>
  interpolate(t, [a, b], [de, aa], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});
const mix = (c1: string, c2: string, p: number) => `color-mix(in srgb, ${c2} ${Math.round(p * 100)}%, ${c1})`;
const ancho = (txt: string, tam: number, peso = 500) =>
  measureText({text: txt, fontFamily: FUENTE, fontSize: tam, fontWeight: String(peso), letterSpacing: '-0.01em'}).width;

/* ---------------------------------------------------------------- helpers */
type Pal = {txt: string; t0: number; color: (t: number) => string};

/** Línea centrada cuyas palabras entran una a una y la línea se re-centra suave. */
const LineaRecentrada: React.FC<{t: number; pal: Pal[]; tam: number; y: number; gap: number; extra?: (i: number) => React.CSSProperties}> = ({
  t,
  pal,
  tam,
  y,
  gap,
  extra,
}) => {
  const anchos = pal.map((p) => ancho(p.txt, tam));
  const prog = pal.map((p) => k(t, p.t0, p.t0 + 0.28, 0, 1, OUT_EXPO));
  const total = anchos.reduce((s, w, i) => s + (w + (i ? gap : 0)) * prog[i], 0);
  let x = W0 / 2 - total / 2;
  return (
    <>
      {pal.map((p, i) => {
        if (t < p.t0) return null;
        const xi = x + (i ? gap * prog[i] : 0);
        x = xi + anchos[i] * prog[i];
        const e = k(t, p.t0, p.t0 + 0.22, 0, 1, OUT_EXPO);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: xi,
              top: y - tam * 0.62,
              fontFamily: FUENTE,
              fontWeight: 500,
              fontSize: tam,
              letterSpacing: '-0.01em',
              whiteSpace: 'nowrap',
              color: p.color(t),
              opacity: k(t, p.t0, p.t0 + 0.12, 0, 1, (x) => x),
              translate: `${(1 - e) * 5}px ${(1 - e) * 7}px`,
              filter: e < 0.98 ? `blur(${(1 - e) * 3}px)` : undefined,
              ...(extra ? extra(i) : {}),
            }}
          >
            {p.txt}
          </div>
        );
      })}
    </>
  );
};

/** Entrada «grande y con desenfoque lateral» que se encoge hasta su tamaño. */
const entradaGrande = (t: number, t0: number, desde: number, dur = 0.26) => {
  const p = k(t, t0, t0 + dur, 0, 1, Easing.bezier(0.35, 0.35, 0.3, 1));
  return {scale: desde + (1 - desde) * p, blur: (1 - p) * 4, opacity: 1};
};

/* ----------------------------------------------- 1. «What if editing» 0–1,17 s */
const Escena1: React.FC<{t: number}> = ({t}) => {
  if (t < 0.033 || t > 1.2) return null;
  const g = entradaGrande(t, 0.05, 2.5, 0.24);
  const salida = k(t, 1.08, 1.2, 0, 1, Easing.in(Easing.cubic));
  const pulso = Math.max(0, 1 - Math.abs(t - 0.47) / 0.04); // breve desenfoque de la línea
  const oscurece = (t0: number, final: string) => (tt: number) => mix(mix(MORADO_CLARO, MORADO, k(tt, t0, t0 + 0.15, 0, 1, OUT_SUAVE)), final, k(tt, t0 + 0.2, t0 + 0.75, 0, 1, OUT_SUAVE));
  return (
    <AbsoluteFill
      style={{
        scale: String(g.scale * (1 - salida * 0.12)),
        opacity: g.opacity * (1 - salida),
        filter: pulso * 1.5 + salida * 2 > 0.05 ? `blur(${pulso * 1.5 + salida * 2}px)` : undefined,
        transformOrigin: '50% 50%',
      }}
    >
      <div style={{position: 'absolute', inset: 0, filter: g.blur > 0.1 ? `url(#mb${Math.round(g.blur)})` : undefined}}>
        <LineaRecentrada
          t={t}
          tam={37}
          y={270}
          gap={13}
          pal={[
            {txt: 'What', t0: 0.033, color: () => GRIS},
            {txt: 'if', t0: 0.333, color: oscurece(0.333, '#3e2b45')},
            {txt: 'editing', t0: 0.533, color: oscurece(0.533, '#452a4e')},
          ]}
        />
      </div>
    </AbsoluteFill>
  );
};

/* -------------------------------------------- 2. «an [foto] image» 1,17–2,95 s */
const FOTOS = [
  [1.6, 'foto1.jpg'],
  [2.07, 'foto2.jpg'],
  [2.2, 'foto3.jpg'],
  [2.27, 'foto4.jpg'],
  [2.4, 'foto5.jpg'],
  [2.47, 'foto6.jpg'],
  [2.6, 'foto1.jpg'],
] as const;

const Escena2: React.FC<{t: number}> = ({t}) => {
  if (t < 1.17 || t > 2.96) return null;
  const g = entradaGrande(t, 1.19, 1.85, 0.2);
  // la foto nace de un punto y crece girando; las palabras se separan
  const crece = k(t, 1.62, 2.18, 0, 1, Easing.bezier(0.6, 0, 0.3, 1));
  const sale = k(t, 2.7, 2.97, 0, 1, Easing.in(Easing.quad));
  const fw = 119 * crece * (1 - sale * 0.9);
  const fh = 83 * crece * (1 - sale * 0.3);
  const gap = 12 + (fw + 24) * (1 - sale) * crece;
  const tam = 41;
  const wAn = ancho('an', tam);
  const wIm = ancho('image', tam);
  const total = wAn + gap + wIm;
  const x0 = W0 / 2 - total / 2;
  const color = mix(mix('#3f2b4a', '#35303c', k(t, 1.2, 1.35)), '#9a10b0', k(t, 1.95, 2.12, 0, 1, OUT_SUAVE));
  const foto = [...FOTOS].reverse().find(([ts]) => t >= ts)?.[1] ?? 'foto1.jpg';
  const destello = k(t, 1.45, 1.52, 0, 1) * (1 - k(t, 1.64, 1.7, 0, 1));
  const texto: React.CSSProperties = {
    position: 'absolute',
    top: 270 - tam * 0.62,
    fontFamily: FUENTE,
    fontWeight: 500,
    fontSize: tam,
    letterSpacing: '-0.01em',
    color,
    opacity: g.opacity * (1 - sale),
    filter: sale > 0.02 ? `blur(${sale * 3}px)` : undefined,
  };
  return (
    <AbsoluteFill style={{scale: String(g.scale), filter: g.blur > 0.1 ? `url(#mb${Math.round(g.blur)})` : undefined}}>
      <div style={{...texto, left: x0 + sale * 20}}>an</div>
      <div style={{...texto, left: x0 + wAn + gap - sale * 20}}>image</div>
      {destello > 0 && (
        <svg width={14} height={14} viewBox="-7 -7 14 14" style={{position: 'absolute', left: x0 + wAn + gap / 2 - 7, top: 263, opacity: destello}}>
          <path d="M0 -6 Q1 -1 6 0 Q1 1 0 6 Q-1 1 -6 0 Q-1 -1 0 -6Z" fill="#2a1d33" />
        </svg>
      )}
      {crece > 0.01 && fw > 2 && (
        <div
          style={{
            position: 'absolute',
            left: x0 + wAn + gap / 2 - fw / 2,
            top: 268 - fh / 2,
            width: fw,
            height: fh,
            borderRadius: 10,
            overflow: 'hidden',
            rotate: `${(1 - crece) * -18}deg`,
            border: '2px solid #d8a8ff',
            boxShadow: `0 0 ${16 * crece}px rgba(170,70,255,${0.55 * crece})`,
            opacity: 1 - sale * 0.6,
          }}
        >
          <Img src={staticFile(foto)} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ------------------------------- 3. «was just a conversation?» + cursor 2,97–4,6 s */
const CURSOR: [number, number, number][] = [
  [3.0, 716, 536],
  [3.07, 710, 530],
  [3.13, 686, 504],
  [3.2, 610, 436],
  [3.27, 560, 390],
  [3.33, 530, 364],
  [3.4, 508, 344],
  [3.47, 492, 330],
  [3.53, 480, 320],
  [3.6, 470, 310],
  [3.67, 464, 300],
  [3.85, 456, 296],
];

const Mano: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <svg width={46} height={46} viewBox="0 0 24 24" style={{position: 'absolute', left: x - 14, top: y - 6, scale: String(s)}}>
    <path
      d="M9 11V4.5a1.5 1.5 0 0 1 3 0V10m0-1a1.5 1.5 0 0 1 3 0v2m0-.5a1.5 1.5 0 0 1 3 0v2m0-.5a1.5 1.5 0 0 1 3 0v4.5a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-5-2.7L5 15.5a1.6 1.6 0 0 1 2.6-1.8L9 15.5"
      fill="#fff"
      stroke="#3a1a5a"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const Escena3: React.FC<{t: number}> = ({t}) => {
  if (t < 2.96 || t > 4.62) return null;
  const tam = 37;
  const esc = 1.3 - 0.3 * k(t, 2.97, 3.62, 0, 1, Easing.bezier(0.2, 0.6, 0.3, 1));
  const desliza = 1 - k(t, 2.97, 3.28, 0, 1, OUT_EXPO); // «conversation?» llega solapada sobre «a»
  const abre = k(t, 4.07, 4.22, 0, 1, OUT_EXPO) * 11; // tras el clic se abre el hueco
  const sale = k(t, 4.5, 4.62, 0, 1, Easing.in(Easing.quad));
  const palabras = ['was', 'just', 'a', 'conversation?'];
  const ws = palabras.map((p) => ancho(p, tam));
  const gap = 11;
  const total = ws.reduce((s, w) => s + w, 0) + gap * 3;
  let x = W0 / 2 - total / 2;
  const colorBase = mix('#3d2a48', '#9b0fb6', k(t, 3.0, 3.34, 0, 1, OUT_SUAVE));
  // cursor
  let cx = CURSOR[0][1];
  let cy = CURSOR[0][2];
  for (let i = 0; i < CURSOR.length - 1; i++) {
    const [ta, xa, ya] = CURSOR[i];
    const [tb, xb, yb] = CURSOR[i + 1];
    if (t >= ta && t <= tb) {
      const p = (t - ta) / (tb - ta);
      cx = xa + (xb - xa) * p;
      cy = ya + (yb - ya) * p;
    } else if (t > tb) {
      cx = xb;
      cy = yb;
    }
  }
  const clic = 1 - 0.14 * Math.max(0, 1 - Math.abs(t - 4.1) / 0.06);
  return (
    <AbsoluteFill
      style={{
        scale: String(esc * (1 + sale * 0.12)),
        opacity: 1 - sale * 0.3,
        filter: sale > 0.02 ? `url(#mb${Math.round(sale * 9)})` : undefined,
      }}
    >
      {palabras.map((p, i) => {
        const xi = x + (i === 3 ? -desliza * 28 + abre : 0);
        x += ws[i] + gap;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: xi,
              top: 270 - tam * 0.62,
              fontFamily: FUENTE,
              fontWeight: 500,
              fontSize: tam,
              letterSpacing: '-0.01em',
              color: i === 3 ? mix(colorBase, '#8a12b8', 0.4) : colorBase,
              whiteSpace: 'nowrap',
            }}
          >
            {p}
          </div>
        );
      })}
      {t >= 3.0 && <Mano x={cx} y={cy} s={clic} />}
    </AbsoluteFill>
  );
};

/* ------------------------------------ 4–5. «Introducing» gigante → normal 4,6–6,33 s */
const FondoManchas: React.FC<{t: number}> = ({t}) => {
  const fase2 = k(t, 5.3, 5.5, 0, 1, OUT_SUAVE); // pasa del gran halo central a las esquinas
  const deriva = (t - 4.6) * 12;
  return (
    <AbsoluteFill style={{background: '#fdfcff', overflow: 'hidden'}}>
      <AbsoluteFill style={{opacity: 1 - fase2, filter: 'blur(38px)'}}>
        <div style={{position: 'absolute', left: 110 + deriva, top: 160, width: 560, height: 320, borderRadius: '50%', background: 'radial-gradient(closest-side, #9310f5, rgba(160,40,250,0.75) 65%, transparent)', rotate: '-14deg'}} />
        <div style={{position: 'absolute', left: -60 + deriva * 0.5, top: 300, width: 380, height: 220, borderRadius: '50%', background: 'radial-gradient(closest-side, #5a48ff, rgba(100,80,255,0.6) 65%, transparent)', rotate: '-10deg'}} />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: fase2, filter: 'blur(42px)'}}>
        <div style={{position: 'absolute', left: -120, top: -170 + (t - 5.3) * 20, width: 560, height: 260, borderRadius: '50%', background: 'radial-gradient(closest-side, #8e7bff, rgba(170,150,255,0.45) 60%, transparent)', rotate: '-8deg'}} />
        <div style={{position: 'absolute', left: 360 - (t - 5.3) * 10, top: 330 - (t - 5.3) * 12, width: 520, height: 360, borderRadius: '50%', background: 'radial-gradient(closest-side, #a72bff, rgba(190,90,255,0.55) 60%, transparent)', rotate: '-30deg'}} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Escena4: React.FC<{t: number}> = ({t}) => {
  if (t < 4.6 || t >= 6.333) return null;
  const tamFinal = 47;
  const wFinal = ancho('Introducing', tamFinal);
  // gigante: el borde izquierdo entra desde la derecha y frena
  const xGrande = 210 - 160 * k(t, 4.6, 5.0, 0, 1, OUT_EXPO) - 22 * k(t, 5.0, 5.3, 0, 1, (x) => x);
  const encoge = k(t, 5.32, 5.53, 0, 1, OUT_EXPO); // zoom hacia atrás hasta el tamaño normal
  const escala = 215 / tamFinal;
  const s = escala + (1 - escala) * encoge;
  const left = xGrande * (1 - encoge) + (W0 / 2 - wFinal / 2) * encoge;
  const entrada = k(t, 4.6, 4.7, 0, 1, OUT_EXPO);
  const mb = Math.max((1 - entrada) * 9, encoge > 0 && encoge < 0.97 ? 9 * Math.sin(encoge * Math.PI) : 0);
  // ondulación de letras antes de convertirse en la marca
  const onda = k(t, 6.1, 6.32, 0, 1, (x) => x);
  const blanco = 1 - encoge;
  return (
    <AbsoluteFill>
      <FondoManchas t={t} />
      <div
        style={{
          position: 'absolute',
          left,
          top: 270 - tamFinal * 0.62,
          fontFamily: FUENTE,
          fontWeight: 500,
          fontSize: tamFinal,
          letterSpacing: '-0.01em',
          whiteSpace: 'nowrap',
          scale: String(s),
          transformOrigin: '0% 50%',
          filter: mb > 0.3 ? `url(#mb${Math.round(Math.min(9, mb))})` : undefined,
          opacity: k(t, 5.28, 5.36, 1, 0.55, (x) => x) + k(t, 5.36, 5.45, 0, 0.45, (x) => x),
        }}
      >
        {'Introducing'.split('').map((c, i) => (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color: blanco > 0.5 ? `rgba(255,255,255,${0.95 - i * 0.06})` : mix('#a31ed6', '#9a1fd0', 0),
              translate: `0 ${onda * Math.sin(i * 1.9 + t * 30) * 7}px`,
              rotate: `${onda * Math.sin(i * 2.3 + t * 25) * 12}deg`,
            }}
          >
            {c}
          </span>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------------------------------------------- 6–7. marca: letras + logo 6,33–8 s */
const Logo3D: React.FC<{tam: number; giro: number; inclina: number}> = ({tam, giro, inclina}) => (
  <div style={{width: tam, height: tam, perspective: tam * 6}}>
    <div style={{width: tam, height: tam, position: 'relative', transformStyle: 'preserve-3d', transform: `rotateY(${giro}deg) rotateZ(${inclina}deg)`}}>
      {Array.from({length: 7}).map((_, i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            inset: 0,
            borderRadius: tam * 0.3,
            background: i === 6 ? 'linear-gradient(145deg, #7b5cf0, #5a3fc8 55%, #4a2fae)' : '#3b2590',
            transform: `translateZ(${(i - 3) * tam * 0.03}px)`,
          }}
        >
          {i === 6 && (
            <div style={{position: 'absolute', left: '30%', top: '30%', width: '40%', height: '40%', borderRadius: '50%', border: `${tam * 0.08}px solid #fff`, boxSizing: 'border-box', opacity: 0.95}} />
          )}
        </div>
      ))}
    </div>
  </div>
);

const DISPERSAS: [number, number, number][] = [
  // dx, dy, giro (grados) de cada letra respecto al centro, como en la referencia
  [-118, 30, -10],
  [-40, -62, 8],
  [24, 52, -6],
  [92, -50, 16],
  [132, 12, -4],
];

const Escena5: React.FC<{t: number}> = ({t}) => {
  if (t < 6.333) return null;
  const tam = 48;
  const palabra = MARCA.palabra.split('');
  const wLetras = palabra.map((c) => ancho(c, tam, 500));
  const wPal = [MARCA.palabra, MARCA.segunda, MARCA.version, MARCA.sufijo].map((p) => ancho(p, tam));
  const gap = 12;
  const logoFinal = 80;
  const totalFinal = logoFinal + 27 + wPal.reduce((s, w) => s + w, 0) + gap * 3;
  const xIni = W0 / 2 - totalFinal / 2;
  const xTexto = xIni + logoFinal + 27;
  const ordena = k(t, 7.45, 7.64, 0, 1, OUT_EXPO); // letras pasan de dispersas a la fila
  const jit = (i: number) => (1 - ordena) * Math.sin(t * 9 + i * 2) * 2.5;
  // logo: gira en el centro, luego da una vuelta alrededor y se coloca a la izquierda
  const ruta: [number, number, number, number][] = [
    [7.27, 360, 268, 150],
    [7.33, 330, 345, 115],
    [7.4, 410, 335, 105],
    [7.47, 225, 140, 90],
    [7.53, 165, 185, 72],
    [7.62, xIni + logoFinal / 2, 266, logoFinal],
  ];
  let lx = 360;
  let ly = 268;
  let ls = 150;
  for (let i = 0; i < ruta.length; i++) {
    if (t >= ruta[i][0]) {
      const [ta, xa, ya, sa] = ruta[i];
      const sig = ruta[i + 1];
      if (sig && t < sig[0]) {
        const p = OUT_SUAVE((t - ta) / (sig[0] - ta));
        lx = xa + (sig[1] - xa) * p;
        ly = ya + (sig[2] - ya) * p;
        ls = sa + (sig[3] - sa) * p;
      } else {
        lx = xa;
        ly = ya;
        ls = sa;
      }
    }
  }
  // se balancea mostrando casi siempre la cara (no gira de canto todo el tiempo)
  const asienta = k(t, 7.62, 7.8, 0, 1, OUT_EXPO);
  const balanceo = 48 * Math.sin((t - 6.333) * 6.5) + (t > 7.27 && t < 7.62 ? (t - 7.27) * 520 : t >= 7.62 ? 182 : 0);
  const giroFinal = balanceo * (1 - asienta) + (t >= 7.62 ? 0 : 0) * asienta;
  const oscurece = k(t, 7.62, 7.85, 0, 1, OUT_SUAVE);
  let xl = xTexto;
  return (
    <AbsoluteFill style={{background: '#fdfcff'}}>
      {/* letras de la marca: dispersas alrededor del logo → en fila */}
      {palabra.map((c, i) => {
        const fx = xl;
        xl += wLetras[i];
        const [dx, dy, r] = DISPERSAS[i % DISPERSAS.length];
        const sx = 360 + dx - wLetras[i] / 2;
        const sy = 270 + dy;
        const onda = (1 - ordena) * Math.sin(i * 1.7) * 6 * k(t, 7.45, 7.55, 1, 0.2, (x) => x);
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: sx + (fx - sx) * ordena + jit(i),
              top: sy + (270 - sy) * ordena + onda + jit(i + 3) - tam * 0.62,
              fontFamily: FUENTE,
              fontWeight: 500,
              fontSize: tam * (1 + (1 - ordena) * 0.3),
              zIndex: i % 2 ? 2 : 0,
              letterSpacing: '-0.01em',
              color: mix(i % 2 ? '#7a1fb0' : '#b01fd8', '#2d2832', oscurece),
              rotate: `${r * (1 - ordena)}deg`,
            }}
          >
            {c}
          </div>
        );
      })}
      {/* palabras que llegan desde la derecha con desenfoque */}
      {[MARCA.segunda, MARCA.version, MARCA.sufijo].map((p, j) => {
        const t0 = [7.47, 7.57, 7.7][j];
        if (t < t0) return null;
        const e = k(t, t0, t0 + 0.14, 0, 1, OUT_EXPO);
        const xp = xTexto + wPal[0] + gap + wPal.slice(1, j + 1).reduce((s, w) => s + w + gap, 0);
        const ini = [MORADO_CLARO, '#d9c4f2', '#cfcfd4'][j];
        const fin = ['#a020c8', '#8a6fb0', '#7a7a80'][j];
        return (
          <div
            key={p}
            style={{
              position: 'absolute',
              left: xp + (1 - e) * 22,
              top: 270 - tam * 0.62,
              fontFamily: FUENTE,
              fontWeight: 500,
              fontSize: tam,
              letterSpacing: '-0.01em',
              color: mix(mix(ini, fin, k(t, t0, t0 + 0.15)), j === 2 ? '#3c3a3d' : '#2d2832', oscurece),
              filter: e < 0.97 ? `url(#mb${Math.max(1, Math.round((1 - e) * 9))})` : undefined,
              opacity: k(t, t0, t0 + 0.06, 0, 1, (x) => x),
            }}
          >
            {p}
          </div>
        );
      })}
      <div style={{position: 'absolute', left: lx - ls / 2, top: ly - ls / 2, zIndex: 1}}>
        <Logo3D tam={ls} giro={giroFinal} inclina={t < 7.62 ? Math.sin(t * 5) * 18 - 10 : -14 * (1 - asienta)} />
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ escena */
const FiltrosMovimiento: React.FC = () => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>
      {Array.from({length: 10}).map((_, i) => (
        <filter key={i} id={`mb${i}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation={`${i * 0.6} 0`} />
        </filter>
      ))}
    </defs>
  </svg>
);

export const Promo: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: '#fdfcff'}}>
      <FiltrosMovimiento />
      <div style={{width: W0, height: H0, position: 'relative', scale: String(width / W0), transformOrigin: '0 0', overflow: 'hidden'}}>
        <Escena1 t={t} />
        <Escena2 t={t} />
        <Escena3 t={t} />
        <Escena4 t={t} />
        <Escena5 t={t} />
      </div>
      <Sequence from={0} durationInFrames={1} layout="none">
        {null}
      </Sequence>
    </AbsoluteFill>
  );
};
