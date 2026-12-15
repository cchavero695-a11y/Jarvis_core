import React from 'react';
import {AbsoluteFill, Easing, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';

/** Diseño en el espacio de la imagen original (990×782), escalado ×2 al render. */
export const W0 = 990;
export const H0 = 782;
export const DURACION_S = 6;

const FUENTE = 'Inter, "Helvetica Neue", Arial, sans-serif';
const NARANJA = '#ec5a24';
const CENTRO = {x: 494, y: 390};

const EASE_SUAVE = Easing.bezier(0.25, 0.1, 0.25, 1); // ease out suave
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/* ------------------------------------------------------------ tiempos */
const T_ONDAS = 0; // 1º: ondas
const T_BURBUJAS = 0.55; // 2º: las 4 burbujas, escalonadas
const PASO_BURBUJAS = 0.12;
const T_TARJETA = 1.25; // 3º: tarjeta central (título → píldora → esfera → tarjeta)
const PASO_TARJETA = 0.13;

/* --------------------------------------------- 1. ondas en bucle */
const RADIOS = [137, 242, 337];
const PERIODO = 2.4; // s que tarda cada onda en salir del centro y llegar a su sitio

const Ondas: React.FC<{t: number}> = ({t}) => {
  if (t < T_ONDAS) return null;
  const tt = t - T_ONDAS;
  const ondas: React.ReactNode[] = [];
  // cada aro sale del centro, se abre hasta su radio y se desvanece al llegar; se repite siempre
  RADIOS.forEach((r, i) => {
    const desfase = i * 0.22;
    for (let ciclo = 0; ciclo < 4; ciclo++) {
      const inicio = desfase + ciclo * PERIODO;
      const p = (tt - inicio) / PERIODO;
      if (p < 0 || p > 1) continue;
      const crece = Easing.bezier(0.22, 0.61, 0.36, 1)(p);
      const radio = r * crece;
      const opacidad = interpolate(p, [0, 0.15, 0.7, 1], [0, 1, 1, 0], clamp);
      ondas.push(
        <circle key={`${i}-${ciclo}`} cx={CENTRO.x} cy={CENTRO.y} r={Math.max(0.1, radio)} fill="none" stroke="#dfe0ec" strokeWidth={1.6} opacity={opacidad} />,
      );
    }
  });
  return (
    <svg width={W0} height={H0} style={{position: 'absolute', inset: 0}}>
      {ondas}
    </svg>
  );
};

/* ------------------------------------------- 2. burbujas pequeñas */
type Burbuja = {txt: string; x: number; y: number; w: number; icono: React.ReactNode};

const IconoLupa = (
  <svg width={34} height={34} viewBox="0 0 24 24">
    <circle cx={10.5} cy={10.5} r={6.5} fill="none" stroke={NARANJA} strokeWidth={2.1} />
    <path d="M15.3 15.3 L20.5 20.5" stroke={NARANJA} strokeWidth={2.1} strokeLinecap="round" />
  </svg>
);
const IconoChat = (
  <svg width={42} height={40} viewBox="0 0 26 24">
    <path d="M13 2.5c6 0 10.5 3.9 10.5 9s-4.5 9-10.5 9c-1.3 0-2.6-.2-3.7-.5L4 22l1.4-4.6C3.6 15.8 2.5 13.7 2.5 11.5c0-5.1 4.5-9 10.5-9z" fill="none" stroke={NARANJA} strokeWidth={1.9} strokeLinejoin="round" />
    <circle cx={9} cy={11.5} r={1.1} fill={NARANJA} />
    <circle cx={13} cy={11.5} r={1.1} fill={NARANJA} />
    <circle cx={17} cy={11.5} r={1.1} fill={NARANJA} />
  </svg>
);
const IconoCheck = (
  <svg width={36} height={30} viewBox="0 0 24 20">
    <path d="M3 10.5 L9 16 L21 4" fill="none" stroke={NARANJA} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const IconoVoz = (
  <svg width={30} height={36} viewBox="0 0 20 24">
    <path d="M3 8v8M10 3v18M17 8v8" stroke={NARANJA} strokeWidth={2} strokeLinecap="round" />
  </svg>
);

const BURBUJAS: Burbuja[] = [
  {txt: 'Discovery', x: 110, y: 168, w: 255, icono: IconoLupa},
  {txt: 'Objections', x: 613, y: 137, w: 265, icono: IconoChat},
  {txt: 'Closing', x: 664, y: 507, w: 223, icono: IconoCheck},
  {txt: 'Tone of voice', x: 103, y: 575, w: 297, icono: IconoVoz},
];

const BurbujaPeq: React.FC<{b: Burbuja; i: number; t: number; fps: number}> = ({b, i, t, fps}) => {
  const t0 = T_BURBUJAS + i * PASO_BURBUJAS;
  if (t < t0) return null;
  // rebote: muelle con sobrepaso, creciendo desde su centro
  const s = spring({frame: (t - t0) * fps, fps, config: {damping: 9, stiffness: 140, mass: 0.8}});
  return (
    <div
      style={{
        position: 'absolute',
        left: b.x,
        top: b.y,
        width: b.w,
        height: 84,
        borderRadius: 30,
        background: '#f6f6f8',
        boxShadow: '0 10px 28px rgba(40,40,70,0.06), 0 1px 2px rgba(40,40,70,0.04)',
        display: 'flex',
        alignItems: 'center',
        gap: 18,
        paddingLeft: 40,
        boxSizing: 'border-box',
        transformOrigin: '50% 50%',
        scale: String(Math.max(0, s)),
        opacity: interpolate(t, [t0, t0 + 0.08], [0, 1], clamp),
      }}
    >
      {b.icono}
      <span style={{fontFamily: FUENTE, fontSize: 25, fontWeight: 500, color: '#26262b', letterSpacing: -0.2}}>{b.txt}</span>
    </div>
  );
};

/* ------------------------------------------- 3. tarjeta central */
const Sube: React.FC<{t: number; t0: number; children: React.ReactNode; style?: React.CSSProperties; dist?: number}> = ({t, t0, children, style, dist = 40}) => {
  const p = interpolate(t, [t0, t0 + 0.6], [0, 1], {...clamp, easing: EASE_SUAVE});
  if (t < t0) return null;
  return <div style={{position: 'absolute', ...style, opacity: interpolate(t, [t0, t0 + 0.3], [0, 1], clamp), translate: `0 ${(1 - p) * dist}px`}}>{children}</div>;
};

const Tarjeta: React.FC<{t: number}> = ({t}) => {
  const [tTitulo, tPildora, tEsfera, tCaja] = [0, 1, 2, 3].map((i) => T_TARJETA + i * PASO_TARJETA);
  return (
    <>
      {/* la burbuja blanca grande (aparece la última, pero va detrás) */}
      <Sube t={t} t0={tCaja} style={{left: 326, top: 287, width: 340, height: 209}}>
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 26,
            background: 'linear-gradient(215deg, rgba(255,226,210,0.9), rgba(247,247,248,0.95) 38%)',
            boxShadow: '0 24px 50px rgba(40,40,70,0.07), 0 2px 6px rgba(40,40,70,0.04)',
          }}
        />
      </Sube>
      <Sube t={t} t0={tTitulo} style={{left: 326, top: 340, width: 340, textAlign: 'center'}}>
        <div style={{fontFamily: FUENTE, fontSize: 33, fontWeight: 700, color: '#141418', letterSpacing: -0.6}}>Role play</div>
      </Sube>
      <Sube t={t} t0={tPildora} style={{left: 370, top: 395, width: 252, height: 47}}>
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: 24,
            background: '#fde1d3',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 14,
            fontFamily: FUENTE,
            fontSize: 23,
            fontWeight: 500,
            color: NARANJA,
          }}
        >
          <span style={{width: 13, height: 13, borderRadius: '50%', background: NARANJA, display: 'inline-block'}} />
          Live simulation
        </div>
      </Sube>
      <Sube t={t} t0={tEsfera} style={{left: 662 - 23, top: 291 - 23}} dist={30}>
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 30%, #ffb15c 0%, #ff7a1f 42%, #e2510f 80%)',
            boxShadow: '0 6px 14px rgba(230,90,20,0.25)',
          }}
        />
      </Sube>
    </>
  );
};

export const RolePlay: React.FC = () => {
  const frame = useCurrentFrame();
  const {fps, width} = useVideoConfig();
  const t = frame / fps;
  return (
    <AbsoluteFill style={{background: '#ffffff'}}>
      <div style={{width: W0, height: H0, position: 'relative', scale: String(width / W0), transformOrigin: '0 0'}}>
        <Ondas t={t} />
        {BURBUJAS.map((b, i) => (
          <BurbujaPeq key={b.txt} b={b} i={i} t={t} fps={fps} />
        ))}
        <Tarjeta t={t} />
      </div>
    </AbsoluteFill>
  );
};
