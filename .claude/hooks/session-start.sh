#!/bin/bash
# Inicio automático de cada sesión de Claude Code en la nube (Jarvis_core).
#  1. Skills del repositorio: comprueba que estén las de Remotion y claude-webkit y repone las que falten.
#  2. Plugins de diseño (frontend-stack): los instala si faltan (también los declara .claude/settings.json).
#  3. Proyecto del editor de video (repo Line-time junto a este): instala sus dependencias si cambiaron.
#  4. BananaBatch + quickstart Veo/Nano Banana.
#  5. yt-dlp, faster-whisper, MarkItDown y Colab CLI.
# Cada bloque es independiente: si uno falla, avisa y sigue con el resto.
set -uo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

PROJECT_DIR="${CLAUDE_PROJECT_DIR:-$(pwd)}"
TOOLS_DIR="${CREATIVE_TOOLS_DIR:-$(dirname "$PROJECT_DIR")}"
SKILLS_DIR="$PROJECT_DIR/.claude/skills"
CACHE_DIR="$TOOLS_DIR/.skills-cache"
log() { echo "[session-start] $*" >&2; }

# ---------------------------------------------------------------- 1. Skills
WEBKIT_SKILLS="vercel-react-best-practices building-components web-design-guidelines shadcn-ui playwright-cli"
REMOTION_SKILLS="remotion-best-practices remotion-captions remotion-create remotion-docs remotion-elements \
remotion-interactivity remotion-license remotion-maps remotion-markup remotion-multimedia remotion-render \
remotion-saas remotion-studio remotion-upgrade"

reponer() {  # reponer <repo-url> <carpeta-de-skills-dentro-del-repo> <lista>
  local url="$1" sub="$2" lista="$3" falta="" dest
  for s in $lista; do [ -f "$SKILLS_DIR/$s/SKILL.md" ] || falta="$falta $s"; done
  [ -z "$falta" ] && return 0
  dest="$CACHE_DIR/$(basename "$url" .git)"
  log "Reponiendo skills que faltan:$falta"
  if [ ! -d "$dest/.git" ]; then
    mkdir -p "$CACHE_DIR"
    GIT_TERMINAL_PROMPT=0 git clone -q --depth 1 "$url" "$dest" >&2 || { log "AVISO: no se pudo clonar $url"; return 0; }
  fi
  for s in $falta; do
    [ -d "$dest/$sub/$s" ] && cp -r "$dest/$sub/$s" "$SKILLS_DIR/$s" || log "AVISO: $s no está en $url"
  done
}
reponer https://github.com/hainrixz/claude-webkit.git .claude/skills "$WEBKIT_SKILLS"
reponer https://github.com/remotion-dev/skills.git skills "$REMOTION_SKILLS"

# ---------------------------------------------------------------- 2. Plugins de diseño
if command -v claude >/dev/null 2>&1; then
  if ! (cd "$PROJECT_DIR" && timeout 60 claude plugin marketplace list 2>/dev/null) | grep -q "frontend-stack"; then
    log "Agregando el catálogo de plugins frontend-stack..."
    (cd "$PROJECT_DIR" && timeout 120 claude plugin marketplace add JaimeJunr/claude-code-frontend-skills >&2) \
      || log "AVISO: no se pudo agregar el catálogo frontend-stack"
  fi
  instalados="$(cd "$PROJECT_DIR" && timeout 60 claude plugin list 2>/dev/null || true)"
  for p in frontend-stack frontend-design impeccable ui-ux-pro-max taste hallmark emil-design-eng; do
    if ! grep -q "$p@frontend-stack" <<<"$instalados"; then
      log "Instalando plugin $p..."
      (cd "$PROJECT_DIR" && timeout 120 claude plugin install "$p@frontend-stack" --scope project -y >&2) \
        || log "AVISO: no se pudo instalar $p"
    fi
  done
fi

# ---------------------------------------------------------------- 3. Editor de video
EDITOR_DIR="$TOOLS_DIR/line-time"
if [ -f "$EDITOR_DIR/package.json" ]; then
  h="$EDITOR_DIR/node_modules/.session-start.sha256"
  if ! sha256sum --check --status "$h" 2>/dev/null; then
    log "Instalando dependencias del editor de video..."
    if (cd "$EDITOR_DIR" && { [ -f package-lock.json ] && npm ci --no-audit --no-fund --loglevel=error \
        || npm install --no-audit --no-fund --loglevel=error; }) >&2; then
      sha256sum "$EDITOR_DIR/package.json" "$EDITOR_DIR/package-lock.json" > "$h" 2>/dev/null || rm -f "$h"
    else
      log "AVISO: falló npm en el editor"
    fi
  fi
fi

# ---------------------------------------------------------------- 4. BananaBatch + quickstart
BANANA_DIR="$TOOLS_DIR/bananabatch"
VEO_DIR="$TOOLS_DIR/veo-3-nano-banana-gemini-api-quickstart"
if [ ! -d "$BANANA_DIR/.git" ]; then
  log "Clonando BananaBatch..."
  git clone -q --depth 1 https://github.com/GH05TCREW/bananabatch.git "$BANANA_DIR" >&2 || log "AVISO: no se pudo clonar BananaBatch"
fi
if [ ! -d "$VEO_DIR/.git" ]; then
  log "Clonando tu fork del quickstart..."
  GIT_TERMINAL_PROMPT=0 git clone -q --depth 1 https://github.com/cchavero695-a11y/veo-3-nano-banana-gemini-api-quickstart.git "$VEO_DIR" >&2 \
    || { rm -rf "$VEO_DIR"; log "AVISO: no se pudo clonar el quickstart"; }
fi
if [ -d "$BANANA_DIR/.git" ]; then
  pyhashes="$(python3 -I -c 'import sysconfig; print(sysconfig.get_path("purelib"))')/.session-start-bananabatch.sha256"
  if ! sha256sum --check --status "$pyhashes" 2>/dev/null; then
    log "Instalando BananaBatch y Streamlit..."
    python3 -m pip install --quiet -e "$BANANA_DIR" streamlit >&2 \
      && sha256sum "$BANANA_DIR/pyproject.toml" > "$pyhashes" || log "AVISO: falló pip de BananaBatch"
  fi
fi
if [ -d "$VEO_DIR/.git" ]; then
  nodehashes="$VEO_DIR/node_modules/.session-start.sha256"
  if ! sha256sum --check --status "$nodehashes" 2>/dev/null; then
    log "Instalando dependencias del quickstart..."
    (cd "$VEO_DIR" && npm install --no-audit --no-fund --loglevel=error) >&2 \
      && sha256sum "$VEO_DIR/package.json" "$VEO_DIR/package-lock.json" > "$nodehashes" 2>/dev/null || log "AVISO: falló npm del quickstart"
  fi
fi

# ---------------------------------------------------------------- 5. Herramientas de vídeo y documentos
# yt-dlp (descargar vídeos), faster-whisper (transcribir), MarkItDown (leer documentos).
# Ver docs/repositorios-decisiones.md para saber por qué están estas y no otras.
faltan_py=""
python3 -I -c 'import yt_dlp' 2>/dev/null || faltan_py="$faltan_py yt-dlp"
python3 -I -c 'import faster_whisper' 2>/dev/null || faltan_py="$faltan_py faster-whisper"
command -v markitdown >/dev/null 2>&1 || faltan_py="$faltan_py markitdown[all]"
if [ -n "$faltan_py" ]; then
  log "Instalando:$faltan_py"
  python3 -m pip install --quiet -U $faltan_py >&2 || log "AVISO: falló pip de$faltan_py"
fi

# Colab CLI: usar Colab con tarjeta T4 gratis desde aquí (Chatterbox y los pendientes de avatares corren ahí).
if ! command -v colab >/dev/null 2>&1; then
  log "Instalando Colab CLI..."
  if command -v uv >/dev/null 2>&1; then
    uv tool install -q google-colab-cli >&2 || log "AVISO: falló la instalación de Colab CLI"
  else
    python3 -m pip install --quiet google-colab-cli >&2 || log "AVISO: falló la instalación de Colab CLI"
  fi
fi

# Clave de Gemini (la inyecta el proxy si está en Secretos de red)
if [ -n "${CLAUDE_ENV_FILE:-}" ]; then
  {
    echo 'export GEMINI_PAID_API_KEY="${GEMINI_PAID_API_KEY:-inyectada-por-el-proxy}"'
    echo 'export GEMINI_API_KEY="${GEMINI_API_KEY:-$GEMINI_PAID_API_KEY}"'
    echo "export BANANABATCH_DIR=\"$BANANA_DIR\""
    echo "export VEO_QUICKSTART_DIR=\"$VEO_DIR\""
    echo "export EDITOR_VIDEO_DIR=\"$EDITOR_DIR\""
  } >> "$CLAUDE_ENV_FILE"
fi

log "Listo."
exit 0
