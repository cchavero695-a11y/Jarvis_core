---
name: analizar-perfil
description: Analiza en masa los reels de un perfil público de Instagram gastando muy pocos créditos de ScrapeCreators (1 por el perfil y 1 por cada 12 reels; descargar y transcribir es gratis con Gemini) y entrega un documento de tarjetas con el perfil, los reels agrupados por temas y cada reel con sus likes, comentarios, vistas, descripción y guion completo. Úsala cuando el usuario pase el link de un perfil de Instagram y pida analizarlo, ver qué publica, su estrategia, sus temas, sus guiones, «analiza este perfil», «qué publica mi avatar», «analiza los últimos N reels de…», o un análisis de varios perfiles para compararlos.
---

# analizar-perfil · de un link de perfil a un mapa de su contenido

`M` = carpeta de esta skill + `/motor`. Carpeta de trabajo: el scratchpad de la sesión, `<scratch>/perfil-<usuario>/`.

## 01 · Decir el coste ANTES de gastar
```bash
python3 $M/analizar.py coste --n <N> [--comentarios <K>]
```
Díselo al usuario en una línea (por defecto N = 40 reels, sin comentarios). Si pidió un número, usa ese.
Descargar los vídeos y transcribir con Gemini no gasta créditos de ScrapeCreators.

## 02 · Analizar
```bash
python3 $M/analizar.py analizar <link o @usuario> --n <N> [--comentarios <K>] --salida <scratch>/perfil-<usuario>
```
- Trae el perfil y los reels (descripción, vistas, likes, comentarios, duración, fecha), descarga cada vídeo y lo
  transcribe con Gemini. Escribe `datos.json` y `resumen.md`, y al final dice créditos usados y restantes.
- Si alguna transcripción falla por el límite gratis de Gemini, reintenta gratis más tarde:
  `python3 $M/analizar.py completar <carpeta>`.
- `--comentarios K` lee el texto de los comentarios de los K reels más vistos (1 crédito cada uno). Solo si lo pide
  o si hace falta saber qué pide su público.
- Si falla por red: `api.scrapecreators.com`, `*.cdninstagram.com` y `generativelanguage.googleapis.com` deben estar
  permitidos (las dos claves van en Secretos de red, ver CLAUDE.md del repositorio).

## 03 · Leer y agrupar
Lee `resumen.md` entero. Agrupa los reels en temas (los que el usuario pida; si no dice nada, entre 4 y 8) según lo
que **dice** cada vídeo, no solo la descripción. Cada reel va en un solo tema. Escribe `<carpeta>/temas.json`:
```json
{"temas": [{"nombre": "Ventas", "resumen": "De qué habla en este tema, 2-3 frases concretas.", "reels": [3, 7]}],
 "nota_perfil": "A dónde lleva el tráfico (links de la bio, «Comenta X»), canales que no usa."}
```

## 04 · Documento
```bash
python3 $M/construir_mapa.py <carpeta>
```
Genera `<carpeta>/mapa.html`: perfil (bio literal, links y a dónde llevan), tarjetas por tema con cifras aproximadas
(promedio y total) y las tarjetas de cada reel con datos exactos, descripción y guion completo, con fondo gris de
puntos y tarjetas grises sin flechas. Publícalo como Artifact (icono `map`) y da el enlace.

## 05 · Entregar
En el chat, breve: créditos usados y restantes, cuántos reels, los temas con cuántos reels tiene cada uno, los 3 más
vistos y 3-5 conclusiones de estrategia (temas que funcionan, formato, frecuencia, cómo capta: «Comenta X», link).
Si quiere, ofrece pasarlo a un tablero de Miro o analizar con `ver-video` (Gemini) lo visual de los mejores reels.

## Reglas
- Solo perfiles públicos. Nunca pidas ni uses la cuenta de Instagram del usuario.
- No inventes cifras: usa las de `datos.json`. Si un reel muestra exactamente 3 likes, avisa de que puede tener los
  likes ocultos (el documento lo marca con *).
- No extraigas correos ni datos personales para contactar gente.
