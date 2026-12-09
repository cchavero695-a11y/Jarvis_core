# Proyecto Remotion (creado con la Línea de tiempo)

## Cómo empezar
1. Instala Node.js (versión 18 o más nueva) si no lo tienes.
2. Abre una terminal dentro de esta carpeta y escribe:
   - `npm install`
   - `npm run studio`   → abre el editor de Remotion en el navegador
3. Para sacar el video final: `npm run render` (queda en `out/video.mp4`).
   Para sacar un solo cuadro de prueba: `npm run still`.

## Tu video
Copia tu video dentro de la carpeta `public/` y llámalo `video.mp4`.

## Dónde está cada cosa
- `src/data.ts` → todas las piezas: texto, tipografía, tamaño, color, posición, **cuándo aparece y desaparece**, animaciones, zooms, transiciones, sonidos y música.
- `src/Video.tsx` → dibuja todo. Las animaciones son las mismas que ves en la línea de tiempo.
- `ESTILO.md` → la lista de todo en palabras (para leer rápido o para pasársela a otra persona/IA).

## Notas
- La tipografía **Helvetica Neue** es del sistema de Mac/iPad: en Windows o Linux se verá como Arial. Las demás se descargan de Google Fonts (hace falta internet al renderizar).
- Los tiempos están en segundos. Cuadros = segundos × fps.
- Posiciones X/Y: píxeles desde el **centro** del cuadro (derecha y abajo son positivos).
