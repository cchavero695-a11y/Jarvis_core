import React from 'react';
import {AbsoluteFill, Audio, Easing, OffthreadVideo, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {measureText} from '@remotion/layout-utils';
import LINEAS from './lineas.json';
import ESPECIALES_JSON from './especiales.json';

/** Palabra con su tiempo (segundos) según la transcripción. */
type Palabra = {w: string; s: number; e: number};
const lineas = LINEAS as Palabra[][];
const ESPECIALES = ESPECIALES_JSON as Record<string, Disposicion>;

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
    const anchos = lineas.filter((_, i) => !ESPECIALES[i]).map(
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


/* ------------------------------------------------- subtítulos destacados
   Cuatro frases se componen como en las imágenes de referencia: una palabra
   grande en negrita y las demás pequeñas a su alrededor. Usan la animación
   del vídeo de referencia: cada palabra entra tapada por un bloque blanco con
   resplandor que salta sobre distintas partes de la palabra y la deja limpia. */
type Disposicion = 'success' | 'because' | 'stopped' | 'doing';
const NEGRITA = '"Inter Display", Inter, sans-serif';
const PESO_NEGRITA = 800;
const TRACK_NEGRITA = -0.035; // em

type Pieza = {i: number; texto: string; negrita?: boolean; tam?: number; ancho?: number; x: number; y: number; ancla: 'start' | 'end' | 'middle'};

const medir = (texto: string, tam: number, negrita: boolean) =>
  measureText({
    text: texto,
    fontFamily: negrita ? NEGRITA : FUENTE,
    fontSize: tam,
    fontWeight: negrita ? String(PESO_NEGRITA) : '400',
    letterSpacing: negrita ? `${TRACK_NEGRITA}em` : TRACKING,
  }).width;
const tamParaAncho = (texto: string, ancho: number) => (100 * ancho) / medir(texto, 100, true);

// coordenadas en el lienzo 1080×1920 (imágenes de referencia × 1,5); y = línea base
const disponer = (tipo: Disposicion): Pieza[] => {
  const CH = 88; // tamaño de las palabras pequeñas
  if (tipo === 'success')
    return [
      {i: 0, texto: "I'm", x: 205, y: 1175, ancla: 'start', tam: CH},
      {i: 1, texto: 'a', x: 205 + medir("I'm ", CH, false), y: 1175, ancla: 'start', tam: CH},
      {i: 2, texto: 'success', negrita: true, ancho: 727, x: 558, y: 1290, ancla: 'middle'},
      {i: 3, texto: 'story', x: 920, y: 1352, ancla: 'end', tam: CH},
    ];
  if (tipo === 'because')
    return [
      {i: 0, texto: 'Because', negrita: true, ancho: 687, x: 553, y: 1312, ancla: 'middle'},
      {i: 1, texto: 'my', x: 892 - medir(' artistry', CH, false), y: 1378, ancla: 'end', tam: CH},
      {i: 2, texto: 'artistry', x: 892, y: 1378, ancla: 'end', tam: CH},
    ];
  if (tipo === 'stopped') return [{i: 0, texto: 'stopped', negrita: true, ancho: 700, x: 540, y: 1312, ancla: 'middle'}];
  return [
    {i: 0, texto: 'To', x: 402, y: 1222, ancla: 'start', tam: 66},
    {i: 1, texto: 'be', x: 402 + medir('To ', 66, false), y: 1222, ancla: 'start', tam: 66},
    {i: 2, texto: 'doing', negrita: true, ancho: 620, x: 572, y: 1357, ancla: 'middle'},
    {i: 3, texto: 'music', x: 878, y: 1222, ancla: 'end', tam: 66},
  ];
};

// bloques del glitch por fotograma desde que entra la palabra: [desde, hasta] en fracción del ancho
const GLITCH: ([number, number] | null)[] = [[0, 1], [0, 1], [0, 0.55], [0.42, 0.62], [0.55, 1]];

const LineaEspecial: React.FC<{palabras: Palabra[]; fin: number; tipo: Disposicion}> = ({palabras, fin, tipo}) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const arranques = arranquesDe(palabras);
  if (t < arranques[0] || t >= fin) return null;
  const salida = interpolate(t, [fin - SALIDA, fin], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const piezas = disponer(tipo);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: salida, overflow: 'visible'}}>
      <defs>
        <filter id="brillo" x="-50%" y="-80%" width="200%" height="260%">
          <feGaussianBlur stdDeviation="14" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      {piezas.map((p) => {
        const a = arranques[p.i];
        const df = Math.floor((t - a) * FPS);
        if (df < 0) return null;
        const tam = p.negrita ? tamParaAncho(p.texto, p.ancho!) : p.tam!;
        const ancho = medir(p.texto, tam, !!p.negrita);
        const x0 = p.ancla === 'start' ? p.x : p.ancla === 'end' ? p.x - ancho : p.x - ancho / 2;
        const alto = tam * (p.negrita ? 0.78 : 0.8);
        const bloque = df < GLITCH.length ? GLITCH[df] : null;
        const tapada = df < 2; // los dos primeros fotogramas la palabra está bajo el bloque
        return (
          <g key={p.i}>
            {!tapada && (
              <text
                x={p.x}
                y={p.y}
                textAnchor={p.ancla}
                fill="#fff"
                style={{
                  fontFamily: p.negrita ? NEGRITA : FUENTE,
                  fontWeight: p.negrita ? PESO_NEGRITA : 400,
                  fontSize: tam,
                  letterSpacing: p.negrita ? `${TRACK_NEGRITA}em` : TRACKING,
                }}
              >
                {p.texto}
              </text>
            )}
            {bloque && (
              <rect
                x={x0 + ancho * bloque[0] - 4}
                y={p.y - alto - tam * 0.04}
                width={ancho * (bloque[1] - bloque[0]) + 8}
                height={alto + tam * 0.24}
                fill="#fff"
                filter="url(#brillo)"
              />
            )}
          </g>
        );
      })}
    </svg>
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

const aFotogramas = (ls: Palabra[][]) => ls.flatMap((l) => arranquesDe(l)).map((t) => Math.max(0, Math.round(t * FPS)));
// pops normales en los subtítulos corrientes; pop eléctrico (glitch) en los destacados,
// igualado en intensidad al pop normal
const POPS = aFotogramas(lineas.filter((_, i) => !ESPECIALES[i]));
const ZAPS = aFotogramas(lineas.filter((_, i) => ESPECIALES[i]));

export const Subtitulos: React.FC = () => {
  const escala = escalaEn(useCurrentFrame() / FPS);
  const {durationInFrames} = useVideoConfig();
  const total = durationInFrames / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {/* solo el vídeo hace zoom; los subtítulos quedan fijos encima */}
      <AbsoluteFill style={{transform: `scale(${escala})`, transformOrigin: ORIGEN}}>
        <OffthreadVideo src={staticFile('video.mp4')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      {lineas.map((l, i) => {
        const siguiente = lineas[i + 1];
        const ultima = l[l.length - 1].e + COLA;
        const fin = siguiente ? siguiente[0].s - ADELANTO : Math.min(total, ultima);
        return ESPECIALES[i] ? <LineaEspecial key={i} palabras={l} fin={fin} tipo={ESPECIALES[i]} /> : <Linea key={i} palabras={l} fin={fin} />;
      })}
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
      {ZAPS.map((f, i) => (
        <Sequence key={`zap${i}`} from={f} layout="none">
          <Audio src={staticFile('zap.wav')} volume={VOLUMEN_POP} />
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
