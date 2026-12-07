#!/usr/bin/env python3
"""analizar.py · analiza en masa los reels de un perfil de Instagram gastando muy pocos créditos.

  python3 analizar.py coste <perfil> [--n 40] [--comentarios 5]
  python3 analizar.py analizar <perfil> [--n 40] [--comentarios 5] [--sin-transcribir] --salida DIR
  python3 analizar.py completar DIR        (reintenta gratis las transcripciones que fallaron)

<perfil> puede ser el link (https://www.instagram.com/usuario) o el usuario (@usuario).

Créditos de ScrapeCreators: 1 por el perfil + 1 por cada 12 reels (+1 por reel si pides comentarios).
Descargar los vídeos y transcribirlos con Gemini es gratis (plan gratuito de Google, con límite diario).
Las claves las pone el proxy del entorno (Secretos de red); aquí solo se envía un valor de relleno.
"""
from __future__ import annotations

import argparse
import base64
import concurrent.futures as cf
import datetime as dt
import json
import math
import os
import re
import ssl
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

SC = "https://api.scrapecreators.com"
GM = "https://generativelanguage.googleapis.com"
CTX = ssl.create_default_context(cafile=os.environ.get("SSL_CERT_FILE") or None)
SC_KEY = os.environ.get("SCRAPECREATORS_API_KEY") or "proxy"
GM_KEY = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY") or "proxy"
creditos = {"usados": 0, "quedan": None}


def handle_de(p: str) -> str:
    p = p.strip()
    m = re.search(r"instagram\.com/([A-Za-z0-9._]+)", p)
    h = m.group(1) if m else p.lstrip("@")
    if h in ("reel", "p", "reels", "stories"):
        sys.exit("ERROR  eso es el link de una publicación, no de un perfil")
    return h


def _get(url, headers, tiempo=120, raw=False):
    r = urllib.request.Request(url, headers=headers)
    try:
        with urllib.request.urlopen(r, context=CTX, timeout=tiempo) as resp:
            data = resp.read()
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{e.code}: {e.read().decode(errors='ignore')[:300]}") from None
    except urllib.error.URLError as e:
        raise RuntimeError(f"sin conexión ({e.reason}). ¿Está permitido el dominio en el entorno?") from None
    return data if raw else json.loads(data)


def sc(path, **params) -> dict:
    q = urllib.parse.urlencode({k: v for k, v in params.items() if v is not None})
    d = _get(f"{SC}{path}?{q}", {"x-api-key": SC_KEY})
    creditos["usados"] += int(d.get("credits_charged") or 1)
    if d.get("credits_remaining") is not None:
        creditos["quedan"] = d["credits_remaining"]
    return d


def gm_post(path, body, tiempo=300) -> dict:
    r = urllib.request.Request(f"{GM}{path}", data=json.dumps(body).encode(),
                               headers={"x-goog-api-key": GM_KEY, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(r, context=CTX, timeout=tiempo) as resp:
            return json.loads(resp.read())
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"Gemini {e.code}: {e.read().decode(errors='ignore')[:300]}") from None


_modelo = None


def modelo_gemini() -> str:
    global _modelo
    if _modelo:
        return _modelo
    if os.environ.get("GEMINI_MODEL"):
        _modelo = os.environ["GEMINI_MODEL"]
        return _modelo
    d = _get(f"{GM}/v1beta/models?pageSize=200", {"x-goog-api-key": GM_KEY})
    ms = [m["name"].split("/", 1)[1] for m in d.get("models", [])
          if "generateContent" in m.get("supportedGenerationMethods", [])]
    ms = [m for m in ms if m.startswith("gemini-") and "flash" in m and "preview" not in m
          and not re.search(r"lite|tts|image|live|audio|thinking|exp|embedding|8b", m)]
    ver = lambda m: float((re.search(r"gemini-(\d+(?:\.\d+)?)", m) or [0, 0])[1])
    _modelo = max(ms, key=lambda m: (ver(m), m.endswith("latest"), -len(m))) if ms else "gemini-2.5-flash"
    return _modelo


# ---------------------------------------------------------------- datos de Instagram
def perfil(h: str) -> dict:
    u = (sc("/v1/instagram/profile", handle=h).get("data") or {}).get("user") or {}
    links = [{"titulo": b.get("title") or "", "url": b.get("url") or ""} for b in (u.get("bio_links") or [])]
    if not links and u.get("external_url"):
        links = [{"titulo": "", "url": u["external_url"]}]
    return {
        "usuario": u.get("username") or h, "nombre": u.get("full_name") or h,
        "bio": u.get("biography") or "", "verificada": bool(u.get("is_verified")),
        "privada": bool(u.get("is_private")), "categoria": u.get("category_name"),
        "seguidores": (u.get("edge_followed_by") or {}).get("count"),
        "seguidos": (u.get("edge_follow") or {}).get("count"),
        "publicaciones": (u.get("edge_owner_to_timeline_media") or {}).get("count"),
        "links": links,
    }


def reels(h: str, n: int) -> list[dict]:
    out, seen, max_id = [], set(), None
    while len(out) < n:
        d = sc("/v1/instagram/user/reels", handle=h, max_id=max_id)
        for it in d.get("items") or []:
            m = it.get("media", it)
            if m.get("pk") in seen:
                continue
            seen.add(m.get("pk"))
            cap = m.get("caption")
            cap = cap.get("text", "") if isinstance(cap, dict) else (cap or "")
            vv = m.get("video_versions") or []
            out.append({
                "code": m.get("code"), "taken_at": m.get("taken_at"),
                "vistas": m.get("play_count") or m.get("ig_play_count") or 0,
                "likes": m.get("like_count") or 0, "coms": m.get("comment_count") or 0,
                "dur": round(m.get("video_duration") or 0), "caption": cap,
                "video_url": vv[0].get("url") if vv else None,
            })
        pi = d.get("paging_info") or {}
        max_id = pi.get("max_id")
        if not pi.get("more_available") or not max_id:
            break
    out.sort(key=lambda r: r["taken_at"] or 0, reverse=True)
    out = out[:n]
    dias = ["lun", "mar", "mié", "jue", "vie", "sáb", "dom"]
    meses = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"]
    for i, r in enumerate(out, 1):
        t = dt.datetime.fromtimestamp(r["taken_at"] or 0, dt.timezone.utc)
        r["n"] = i
        r["fecha"] = f"{dias[t.weekday()]} {t.day} {meses[t.month - 1]} {t.year} · {t:%H:%M} UTC"
        m = re.search(r"[Cc]omenta\s+[\"“«]?([A-Za-zÁÉÍÓÚÑÜáéíóúñü0-9]+)", r["caption"])
        r["kw"] = m.group(1).upper() if m else None
    return out


def comentarios(r: dict) -> list[str]:
    d = sc("/v2/instagram/post/comments", url=f"https://www.instagram.com/reel/{r['code']}/")
    return [(c.get("text") or "").strip() for c in d.get("comments") or [] if (c.get("text") or "").strip()]


# ---------------------------------------------------------------- vídeo y transcripción
def descargar(r: dict, carpeta: Path) -> Path | None:
    if not r.get("video_url"):
        return None
    f = carpeta / f"{r['n']:02d}-{r['code']}.mp4"
    if f.exists() and f.stat().st_size > 0:
        return f
    for intento in range(3):
        try:
            f.write_bytes(_get(r["video_url"], {}, tiempo=180, raw=True))
            return f
        except RuntimeError as e:
            err = e
            time.sleep(3 * (intento + 1))
    r["error"] = f"descarga: {err}"
    return None


_ultimo = [0.0]


def _espaciar(seg: float = 5.0):
    """Gemini gratis limita las peticiones por minuto: deja unos segundos entre una y otra."""
    falta = _ultimo[0] + seg - time.time()
    if falta > 0:
        time.sleep(falta)
    _ultimo[0] = time.time()


def transcribir(video: Path) -> str:
    audio = video.with_suffix(".mp3")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000",
                    "-b:a", "32k", str(audio)], check=True)
    if audio.stat().st_size < 2000:
        return ""
    b64 = base64.b64encode(audio.read_bytes()).decode()
    prompt = ("Transcribe literalmente todo lo que se dice en este audio, en el idioma original, sin traducir, "
              "sin resumir y sin añadir comentarios ni marcas de tiempo. Si solo hay música y nadie habla, "
              "responde exactamente: [sin voz]")
    modelos = [modelo_gemini()] + [m for m in ("gemini-flash-latest", "gemini-flash-lite-latest") if m != modelo_gemini()]
    for intento in range(6):
        _espaciar()
        mod = modelos[min(intento // 2, len(modelos) - 1)]  # cada 2 fallos prueba otro modelo
        try:
            d = gm_post(f"/v1beta/models/{mod}:generateContent",
                        {"contents": [{"parts": [{"inline_data": {"mime_type": "audio/mp3", "data": b64}},
                                                 {"text": prompt}]}]})
            c = (d.get("candidates") or [{}])[0]
            t = "".join(p.get("text", "") for p in (c.get("content") or {}).get("parts", []) if not p.get("thought"))
            return t.strip()
        except RuntimeError as e:
            if any(c in str(e) for c in ("429", "503", "500", "404")):
                time.sleep(20 * (intento + 1))
                continue
            raise
    raise RuntimeError("Gemini no respondió (límite de uso alcanzado, reintenta más tarde)")


def transcribir_todos(rs: list[dict], carpeta: Path) -> None:
    pend = [r for r in rs if not r.get("guion")]
    for i, r in enumerate(pend, 1):
        v = carpeta / f"{r['n']:02d}-{r['code']}.mp4"
        if not v.exists():
            r["error"] = r.get("error") or "no se pudo descargar el vídeo"
        else:
            try:
                r["guion"] = transcribir(v)
                r.pop("error", None)
            except Exception as e:  # una transcripción fallida no tumba las demás
                r["error"] = f"transcripción: {e}"
        estado = "OK" if r.get("guion") else "ERROR " + r.get("error", "")
        print(f"  [{i}/{len(pend)}] #{r['n']} {r['code']} · {r['vistas']} vistas · {estado}", flush=True)


def escribir(sal: Path, datos: dict) -> None:
    p, rs = datos["perfil"], datos["reels"]
    (sal / "datos.json").write_text(json.dumps(datos, ensure_ascii=False, indent=1), encoding="utf-8")
    md = [f"# @{p['usuario']} · {p['nombre']}", "", f"Seguidores: {p['seguidores']} · Seguidos: {p['seguidos']} · "
          f"Publicaciones: {p['publicaciones']}", "", "Bio: " + p["bio"].replace("\n", " / "),
          "Links: " + (", ".join(f"{l['titulo']} → {l['url']}" for l in p["links"]) or "ninguno"), ""]
    for r in rs:
        md += [f"## #{r['n']} {r['code']} · {r['fecha']} · {r['vistas']} vistas · {r['likes']} likes · "
               f"{r['coms']} coms · {r['dur']} s", f"DESCRIPCIÓN: {r['caption']}", f"DICE: {r.get('guion', '')}"]
        if r.get("comentarios"):
            md.append("COMENTARIOS: " + " | ".join(r["comentarios"][:15]))
        md.append("")
    (sal / "resumen.md").write_text("\n".join(md), encoding="utf-8")
    fallos = [r for r in rs if r.get("error")]
    print(f"\nListo: {len(rs) - len(fallos)}/{len(rs)} completos. Créditos usados en esta ejecución: "
          f"{creditos['usados']} · quedan: {datos.get('creditos_quedan')}\nResumen: {sal / 'resumen.md'}")
    for r in fallos:
        print(f"  AVISO #{r['n']} {r['code']}: {r['error']}")
    if fallos:
        print("Para reintentar gratis lo que falló: python3 analizar.py completar " + str(sal))


def cmd_completar(a) -> int:
    sal = Path(a.carpeta).expanduser()
    datos = json.loads((sal / "datos.json").read_text(encoding="utf-8"))
    transcribir_todos(datos["reels"], sal / "videos")
    escribir(sal, datos)
    return 0


# ---------------------------------------------------------------- comandos
def coste(n: int, k: int) -> int:
    return 1 + math.ceil(n / 12) + k


def cmd_coste(a) -> int:
    c = coste(a.n, a.comentarios)
    print(f"Créditos de ScrapeCreators: {c}  (1 perfil + {math.ceil(a.n / 12)} páginas de reels"
          + (f" + {a.comentarios} de comentarios" if a.comentarios else "") + ")")
    print("Descargar vídeos y transcribir con Gemini: gratis.")
    return 0


def cmd_analizar(a) -> int:
    h = handle_de(a.perfil)
    sal = Path(a.salida).expanduser()
    (sal / "videos").mkdir(parents=True, exist_ok=True)
    print(f"@{h}: {a.n} reels · coste estimado {coste(a.n, a.comentarios)} créditos", flush=True)
    try:
        p = perfil(h)
        if p["privada"]:
            print("ERROR  la cuenta es privada: solo se pueden analizar perfiles públicos")
            return 1
        rs = reels(h, a.n)
    except RuntimeError as e:
        print(f"ERROR  ScrapeCreators: {e}")
        return 1
    print(f"{len(rs)} reels encontrados. Créditos usados: {creditos['usados']} · quedan: {creditos['quedan']}", flush=True)

    with cf.ThreadPoolExecutor(max_workers=4) as ex:
        videos = list(ex.map(lambda r: descargar(r, sal / "videos"), rs))
    print(f"Vídeos descargados: {sum(1 for v in videos if v)}/{len(rs)}", flush=True)
    if not a.sin_transcribir:
        transcribir_todos(rs, sal / "videos")

    if a.comentarios:
        for r in sorted(rs, key=lambda r: -r["vistas"])[: a.comentarios]:
            try:
                r["comentarios"] = comentarios(r)
            except RuntimeError as e:
                r["comentarios_error"] = str(e)
    datos = {"perfil": p, "reels": rs, "generado": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
             "creditos_usados": creditos["usados"], "creditos_quedan": creditos["quedan"]}
    escribir(sal, datos)
    return 0


def main() -> int:
    ap = argparse.ArgumentParser(description="Análisis en masa de reels de un perfil de Instagram")
    sub = ap.add_subparsers(dest="cmd", required=True)
    for nombre, fn in (("coste", cmd_coste), ("analizar", cmd_analizar)):
        s = sub.add_parser(nombre)
        if nombre == "analizar":
            s.add_argument("perfil")
            s.add_argument("--salida", required=True)
            s.add_argument("--sin-transcribir", action="store_true")
        else:
            s.add_argument("perfil", nargs="?")
        s.add_argument("--n", type=int, default=40, help="cuántos reels, del más reciente hacia atrás (40)")
        s.add_argument("--comentarios", type=int, default=0, help="leer comentarios de los N reels más vistos")
        s.set_defaults(fn=fn)
    c = sub.add_parser("completar", help="reintenta gratis las transcripciones que fallaron")
    c.add_argument("carpeta")
    c.set_defaults(fn=cmd_completar)
    a = ap.parse_args()
    return a.fn(a)


if __name__ == "__main__":
    sys.exit(main())
