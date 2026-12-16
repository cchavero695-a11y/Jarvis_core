# Repositorios de código abierto: qué se queda

Repaso de las 7 sesiones de Claude Code (16/12/2026). Total revisado: 27.

## Se quedan (13): irán al script de inicio

| Tema | Repositorio | Para qué |
|---|---|---|
| Descargar y ver vídeos | yt-dlp | Descargar vídeos de Pinterest, Instagram, YouTube… |
| Descargar y ver vídeos | faster-whisper | Transcribir lo que se dice |
| Animación y edición | Remotion | Animaciones en código |
| Animación y edición | remotion-dev/skills | Guías oficiales de Remotion |
| IA de Google | GH05TCREW/bananabatch | Imágenes en lote con Nano Banana (necesita clave de pago) |
| IA de Google | cchavero695-a11y/veo-3-nano-banana-gemini-api-quickstart | Vídeo con Veo 3.1 e imágenes (necesita clave de pago) |
| Clonar voz | resemble-ai/chatterbox | Clonar tu voz (se usa en Colab con tarjeta T4) |
| Tarjeta gráfica gratis | Colab CLI (Google) | Usar Colab con tarjeta T4 desde Claude Code |
| Redes sociales | ScrapeCreators/social-media-research-skills | 13 skills para analizar perfiles (gasta créditos) |
| Skills y documentos | deniscorral3am/aprende-skill | Aprender de vídeos y crear skills |
| Skills y documentos | microsoft/markitdown | Convertir PDF, Word y Excel a texto |
| Diseño web | hainrixz/claude-webkit | 5 skills de desarrollo web |
| Diseño web | JaimeJunr/claude-code-frontend-skills | Plugins de diseño (frontend-stack) |

## Pendientes (8): analizar en otro momento

| Tema | Repositorio |
|---|---|
| Animación y edición | k4yt3x/video2x (subir calidad con IA; necesita tarjeta gráfica) |
| Avatares | TMElyralab/MuseTalk |
| Avatares | TMElyralab/MuseV |
| Avatares | chaojie/ComfyUI-MuseTalk |
| Avatares | MeiGen-AI/InfiniteTalk |
| Avatares | MeiGen-AI/LongCat-Video-Avatar |
| Avatares | meituan-longcat/LongCat-Video |
| Avatares | zhenye234/Talker-T2AV |

## Descartados (6)

FFmpeg, OpenCV, duixcom/Duix.Avatar, PunithVT/ai-avatar-system, colab-mcp, kaggle-mcp.

Nota: FFmpeg viene ya instalado en la máquina y lo usan por dentro yt-dlp y Remotion; no se añade al
script, pero seguirá ahí.

## Skill propia importante: analizar-perfil

Combina ScrapeCreators + yt-dlp + Gemini para analizar los reels de un perfil gastando muy pocos créditos
(1 por el perfil y 1 por cada 12 reels; descargar y transcribir es gratis). Está en
`.claude/skills/analizar-perfil/` (creada el 7/12/2026). Desde el 16/12/2026 está en esta rama junto con todo lo demás.
