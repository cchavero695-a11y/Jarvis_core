import React from 'react';
import {AbsoluteFill, Easing, OffthreadVideo, interpolate, staticFile, useCurrentFrame} from 'remotion';
import LINEAS from './lineas.json';

type Palabra = {w: string; s: number; e: number};
const lineas = LINEAS as Palabra[][];

export const FPS = 30;
export const DURACION_S = 32.3;

/* ------------------------------------------------------------ subtítulos
   Referencia: Helvetica Neue blanca, una línea centrada a la altura de
   «Texto subtitulo», con sombra suave para separarla del fondo claro.
   Animación de la referencia: cada palabra sube desde abajo, desenfocada y
   transparente, y se asienta con una salida suave, escalonada. */
const FUENTE = '"Helvetica Neue", "Nimbus Sans", Helvetica, Arial, sans-serif';
const TAM = 104;
const TRACKING = '-0.04em';
const CENTRO_Y = 1320;
const ADELANTO = 0.08;
const ESCALON = 0.08;
const ENTRADA = 0.34;
const SUBIDA = 0.5; // em
const DESENFOQUE = 10;
const EASE_TEXTO = Easing.bezier(0.22, 1, 0.36, 1);
const SALIDA = 0.08;
const COLA = 0.7;

const arranquesDe = (ps: Palabra[]) => {
  const a: number[] = [];
  ps.forEach((p, i) => a.push(Math.max(p.s - ADELANTO, i ? a[i - 1] + ESCALON : -Infinity)));
  return a;
};

const Linea: React.FC<{palabras: Palabra[]; fin: number}> = ({palabras, fin}) => {
  const t = useCurrentFrame() / FPS;
  const arr = arranquesDe(palabras);
  if (t < arr[0] || t >= fin) return null;
  const salida = interpolate(t, [fin - SALIDA, fin], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: CENTRO_Y - TAM * 0.6,
        display: 'flex',
        justifyContent: 'center',
        gap: `0 ${TAM * 0.24}px`,
        fontFamily: FUENTE,
        fontWeight: 400,
        fontSize: TAM,
        letterSpacing: TRACKING,
        lineHeight: 1.2,
        color: '#fff',
        whiteSpace: 'nowrap',
        opacity: salida,
        textShadow: '0 4px 22px rgba(0,0,0,0.45), 0 1px 4px rgba(0,0,0,0.25)',
      }}
    >
      {palabras.map((p, i) => {
        const a = arr[i];
        const k = interpolate(t, [a, a + ENTRADA], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: EASE_TEXTO});
        const op = interpolate(t, [a, a + ENTRADA * 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: op,
              transform: `translateY(${(1 - k) * SUBIDA}em)`,
              filter: k < 0.995 ? `blur(${(1 - k) * DESENFOQUE}px)` : undefined,
            }}
          >
            {p.w}
          </span>
        );
      })}
    </div>
  );
};

/* ----------------------------------------------------- zooms y planos
   Cada escala se conserva hasta el siguiente cambio. Los «cortes/planos»
   son saltos bruscos de escala; los «zooms» son movimientos con curva. */
const ABIERTO = 1;
const MEDIO = 1.18;
const CERCANO = 1.38;
const ORIGEN = '50% 40%'; // centrado en la cara
const EASE_FUERTE = Easing.bezier(0.16, 1, 0.3, 1); // ease out fuerte
const EASE_SUAVE = Easing.bezier(0.25, 0.46, 0.45, 0.94); // ease out suave

const tramo = (t: number, a: number, b: number, de: number, aa: number, e: (x: number) => number) =>
  interpolate(t, [a, b], [de, aa], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: e});

const escalaEn = (t: number) => {
  if (t < 3.47) return tramo(t, 0, 3, CERCANO, ABIERTO, EASE_FUERTE); // 0–3 s alejamiento, ease out fuerte
  if (t < 7.0) return CERCANO; // corte en «basically»: plano cercano
  if (t < 9.33) return tramo(t, 7.0, 9.33, ABIERTO, 1.25, EASE_SUAVE); // corte a abierto + acercamiento hasta ~9 s
  if (t < 16.5) return tramo(t, 9.33, 12, CERCANO, 1.05, EASE_SUAVE); // corte + alejamiento hasta 12 s
  if (t < 18.4) return CERCANO; // ~16 s: plano de acercamiento
  if (t < 23.07) return tramo(t, 18.4, 22, MEDIO, ABIERTO, EASE_SUAVE); // ~19 s: plano de alejamiento + zoom hasta 22 s
  if (t < 27.93) return tramo(t, 23.07, 27, MEDIO, CERCANO, EASE_SUAVE); // ~23 s: plano de acercamiento + zoom hasta 27 s
  return tramo(t, 27.93, 31, MEDIO, ABIERTO, EASE_SUAVE); // ~28 s: plano de alejamiento + zoom hasta 31 s
};

/* ---------------------------------------------------------------- viñeta
   Media oscura, como la referencia: centro limpio y bordes que se apagan. */
const Vineta: React.FC = () => (
  <AbsoluteFill
    style={{
      background:
        'radial-gradient(ellipse 78% 62% at 50% 44%, rgba(0,0,0,0) 34%, rgba(0,0,0,0.26) 58%, rgba(0,0,0,0.56) 82%, rgba(0,0,0,0.76) 100%)',
    }}
  />
);

export const Centennial: React.FC = () => {
  const f = useCurrentFrame();
  const escala = escalaEn(f / FPS);
  const total = DURACION_S;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <AbsoluteFill style={{transform: `scale(${escala})`, transformOrigin: ORIGEN}}>
        <OffthreadVideo src={staticFile('video.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <Vineta />
      {lineas.map((l, i) => {
        const sig = lineas[i + 1];
        const fin = sig ? Math.min(sig[0].s - ADELANTO, l[l.length - 1].e + 1.2) : Math.min(total, l[l.length - 1].e + COLA);
        return <Linea key={i} palabras={l} fin={Math.max(fin, l[0].s)} />;
      })}
    </AbsoluteFill>
  );
};
