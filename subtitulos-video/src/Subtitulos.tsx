import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import LINEAS from './lineas.json';

/** Palabra con su tiempo (segundos) según la transcripción. */
type Palabra = {w: string; s: number; e: number};
const lineas = LINEAS as Palabra[][];

export const FPS = 30;
export const DURACION_S = 19.56;

// Estilo: Helvetica Neue Regular (aquí Nimbus Sans, su clon libre), blanco, tracking apretado.
const FUENTE = '"Helvetica Neue", "Nimbus Sans", Helvetica, Arial, sans-serif';
const TAM = 94; // tamaño de la referencia (1080×1920)
const TRACKING = '-0.045em';
const ANCHO_MAX = 1000; // si una línea larga no cabe, se reduce solo lo necesario
const CENTRO_Y = 1250; // altura de la línea en la referencia

// Animación del vídeo de referencia, más marcada: cada palabra sube desde
// bastante más abajo, desenfocada y transparente, y se asienta con un rebote suave
// (muelle con un pequeño sobrepaso). Las palabras de una línea van escalonadas.
const ADELANTO = 0.1; // s: aparece un instante antes de oírse
const ESCALON = 0.09; // s mínimos entre palabras de la misma línea
const SUBIDA = 1.15; // em de recorrido desde abajo
const DESENFOQUE = 12; // px al empezar
const MUELLE = {damping: 12, stiffness: 260, mass: 0.7}; // rebote suave
const COLA = 0.6; // s que la última línea se queda tras la última palabra
const SALIDA = 0.07; // s de fundido al cambiar de línea

// Un solo tamaño para todo el vídeo: el de la referencia, o el mayor con el que
// cabe la línea más larga (así el tamaño no salta de una línea a otra).
let TAM_UNICO = 0;
const tamañoLinea = (_texto: string) => {
  if (!TAM_UNICO) {
    const anchos = lineas.map(
      (l) => measureText({text: l.map((p) => p.w).join(' '), fontFamily: FUENTE, fontSize: TAM, fontWeight: '400', letterSpacing: TRACKING}).width,
    );
    const max = Math.max(...anchos);
    TAM_UNICO = max > ANCHO_MAX ? (TAM * ANCHO_MAX) / max : TAM;
  }
  return TAM_UNICO;
};

const Linea: React.FC<{palabras: Palabra[]; fin: number}> = ({palabras, fin}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const inicio = palabras[0].s - ADELANTO;
  if (t < inicio || t >= fin) return null;
  const tam = tamañoLinea(palabras.map((p) => p.w).join(' '));
  // escalonado: cada palabra entra cuando se dice, pero nunca antes de ESCALON tras la anterior
  const arranques: number[] = [];
  palabras.forEach((p, i) => arranques.push(Math.max(p.s - ADELANTO, i ? arranques[i - 1] + ESCALON : -Infinity)));
  const salida = interpolate(t, [fin - SALIDA, fin], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top: CENTRO_Y - tam * 0.6,
        display: 'flex',
        justifyContent: 'center',
        gap: `0 ${tam * 0.24}px`,
        fontFamily: FUENTE,
        fontWeight: 400,
        fontSize: tam,
        letterSpacing: TRACKING,
        lineHeight: 1.2,
        color: '#fff',
        whiteSpace: 'nowrap',
        opacity: salida,
      }}
    >
      {arranques.map((a, i) => {
        const p = palabras[i];
        const k = spring({frame: (t - a) * FPS, fps: FPS, config: MUELLE});
        const op = interpolate(t, [a, a + 0.12], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const blur = Math.max(0, 1 - k) * DESENFOQUE;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              opacity: op,
              transform: `translateY(${(1 - k) * SUBIDA}em)`,
              filter: blur > 0.05 ? `blur(${blur}px)` : undefined,
            }}
          >
            {p.w}
          </span>
        );
      })}
    </div>
  );
};


/* ---------------------------------------------------------------- zooms
   Cada zoom conserva su escala hasta el siguiente. Los cortes son saltos
   bruscos de plano (sin transición). Solo se escala el vídeo: los subtítulos
   se quedan fijos encima. */
const PLANO_ABIERTO = 1;
const PLANO_CERCANO = 1.38;
const ORIGEN = '46% 33%'; // centrado en la cara
const EASE_OUT_FUERTE = Easing.bezier(0.16, 1, 0.3, 1);
const EASE_IN_OUT_ASIM = Easing.bezier(0.7, 0, 0.18, 1); // arranque lento, frenada larga

const tramo = (t: number, a: number, b: number, de: number, aa: number, ease: (x: number) => number) =>
  interpolate(t, [a, b], [de, aa], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

const escalaEn = (t: number) => {
  if (t < 3) return tramo(t, 0, 2.8, PLANO_CERCANO, PLANO_ABIERTO, EASE_OUT_FUERTE); // 0–2,8 s: alejamiento
  if (t < 7.2) return PLANO_CERCANO; // 3 s: corte a plano cercano
  if (t < 12) return tramo(t, 7.2, 10, PLANO_ABIERTO, PLANO_CERCANO, EASE_IN_OUT_ASIM); // 7,2 s: corte a abierto + acercamiento hasta 10 s
  return tramo(t, 12, 14, PLANO_CERCANO, PLANO_ABIERTO, EASE_IN_OUT_ASIM); // 12–14 s: alejamiento
};

// Efecto de sonido: un pop de interfaz (sin graves) cada vez que aparece una palabra,
// sincronizado con su entrada escalonada.
const VOLUMEN_POP = 0.6; // unos 4 dB menos que la versión por línea: hay muchos más pops

// mismo cálculo de arranques escalonados que usa cada línea
const arranquesDe = (palabras: Palabra[]) => {
  const a: number[] = [];
  palabras.forEach((p, i) => a.push(Math.max(p.s - ADELANTO, i ? a[i - 1] + ESCALON : -Infinity)));
  return a;
};
// Música de fondo (instrumental original generada con IA): ~14 dB por debajo de la voz,
// con entrada y salida suaves para no tapar lo que se dice.
const VOLUMEN_MUSICA = 0.115;
const FUNDIDO_MUSICA = 1.2; // s

// Click de cámara muy suave en cada corte de plano (más bajo que los pops).
const CORTES = [3, 7.2];
const VOLUMEN_CLICK = 0.06; // pico ~ -26 dBFS, unos 10 dB por debajo de los pops

const POPS = lineas.flatMap((l) => arranquesDe(l)).map((t) => Math.max(0, Math.round(t * FPS)));

export const Subtitulos: React.FC = () => {
  const escala = escalaEn(useCurrentFrame() / FPS);
  const {durationInFrames} = useVideoConfig();
  const total = durationInFrames / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {/* vídeo y subtítulos en la misma capa: el zoom afecta a los dos */}
      <AbsoluteFill style={{transform: `scale(${escala})`, transformOrigin: ORIGEN}}>
        <OffthreadVideo src={staticFile('video.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
        {lineas.map((l, i) => {
          const siguiente = lineas[i + 1];
          const ultima = l[l.length - 1].e + COLA;
          const fin = siguiente ? siguiente[0].s - ADELANTO : Math.min(total, ultima);
          return <Linea key={i} palabras={l} fin={fin} />;
        })}
      </AbsoluteFill>
      <Audio
        src={staticFile('musica.mp3')}
        volume={(f) =>
          VOLUMEN_MUSICA *
          interpolate(f, [0, 0.4 * FPS, durationInFrames - FUNDIDO_MUSICA * FPS, durationInFrames], [0, 1, 1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />
      {CORTES.map((t, i) => (
        <Sequence key={`click${i}`} from={Math.round(t * FPS)} layout="none">
          <Audio src={staticFile('click.wav')} volume={VOLUMEN_CLICK} />
        </Sequence>
      ))}
      {POPS.map((f, i) => (
        <Sequence key={`pop${i}`} from={f} layout="none">
          <Audio src={staticFile('pop.wav')} volume={VOLUMEN_POP} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};
