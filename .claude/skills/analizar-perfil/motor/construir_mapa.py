#!/usr/bin/env python3
"""construir_mapa.py · arma el documento de tarjetas (perfil + temas + reels uno por uno).

  python3 construir_mapa.py <carpeta_del_analisis>

Lee <carpeta>/datos.json (de analizar.py) y <carpeta>/temas.json, y escribe <carpeta>/mapa.html.

temas.json (lo escribe Claude después de leer resumen.md):
{
  "temas": [
    {"nombre": "Ventas", "resumen": "De qué habla en este tema...", "reels": [3, 7, 12]},
    ...                                   (entre 3 y 8 temas; cada reel en un solo tema)
  ],
  "nota_perfil": "Opcional: a dónde lleva el tráfico, canales que no usa, etc."
}
"""
import html
import json
import sys
from pathlib import Path

AQUI = Path(__file__).resolve().parent


def nf(n):
    return "—" if n is None else f"{n:,}".replace(",", ".")


def perfil_html(p, nota):
    e = html.escape
    ini = "".join(w[0] for w in (p.get("nombre") or p["usuario"]).split()[:2]).upper() or "?"
    links = "".join(
        f'<div class="linkrow" style="margin-top:6px"><span style="color:var(--muted)">{e(l["titulo"] or "Enlace")}</span>'
        f'<a href="{e(l["url"])}" target="_blank" rel="noopener">{e(l["url"].split("://")[-1])}</a></div>'
        for l in p.get("links") or []) or '<p class="txt quiet">No tiene enlaces en el perfil.</p>'
    ver = ' <span class="ver" title="Cuenta verificada">✔︎</span>' if p.get("verificada") else ""
    cat = f' · {e(p["categoria"])}' if p.get("categoria") else ""
    nota_html = f'<div class="panel"><p class="lbl">Notas</p><p class="txt">{e(nota)}</p></div>' if nota else ""
    return f'''    <article class="node profile">
      <div class="nh" style="padding-bottom:2px"><svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg><h3>Perfil</h3><span class="more">···</span></div>
      <div class="ph">
        <div class="av" aria-hidden="true">{e(ini)}</div>
        <div><h3>{e(p.get("nombre") or p["usuario"])}{ver}</h3><div class="user">@{e(p["usuario"])} · cuenta pública{cat}</div></div>
      </div>
      <div class="metrics">
        <div class="m"><span class="mk">Seguidores</span><span class="mv">{nf(p.get("seguidores"))}</span></div>
        <div class="m"><span class="mk">Seguidos</span><span class="mv">{nf(p.get("seguidos"))}</span></div>
        <div class="m"><span class="mk">Publicaciones</span><span class="mv">{nf(p.get("publicaciones"))}</span></div>
      </div>
      <div class="panel"><p class="lbl">Biografía (literal)</p><p class="bio">{e(p.get("bio") or "Sin biografía.")}</p></div>
      <div class="panel"><p class="lbl">Enlaces del perfil</p>{links}</div>
      {nota_html}
    </article>'''


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    car = Path(sys.argv[1]).expanduser()
    datos = json.loads((car / "datos.json").read_text(encoding="utf-8"))
    temas = json.loads((car / "temas.json").read_text(encoding="utf-8"))
    rs = datos["reels"]
    por_n = {r["n"]: r for r in rs}
    if not 1 <= len(temas["temas"]) <= 8:
        sys.exit("ERROR  usa entre 1 y 8 temas")
    asign = {}
    for i, t in enumerate(temas["temas"], 1):
        for n in t["reels"]:
            if n in asign:
                sys.exit(f"ERROR  el reel #{n} está en dos temas")
            if n not in por_n:
                sys.exit(f"ERROR  el reel #{n} no existe")
            asign[n] = str(i)
    faltan = sorted(set(por_n) - set(asign))
    if faltan:
        sys.exit(f"ERROR  estos reels no tienen tema: {faltan}")
    groups = []
    for i, t in enumerate(temas["temas"], 1):
        g = [por_n[n] for n in t["reels"]]
        d = {"id": str(i), "name": t["nombre"], "sum": t["resumen"], "ids": t["reels"], "n": len(g),
             "top": max(g, key=lambda r: r["vistas"])["n"]}
        for k in ("vistas", "likes", "coms"):
            d[k + "_t"] = sum(r[k] for r in g)
            d[k + "_p"] = round(d[k + "_t"] / len(g))
        groups.append(d)
    reels = [{"n": r["n"], "code": r["code"], "fecha": r["fecha"], "vistas": r["vistas"], "likes": r["likes"],
              "coms": r["coms"], "dur": r["dur"], "caption": r["caption"], "guion": r.get("guion") or "(sin transcripción)",
              "g": asign[r["n"]], "kw": r.get("kw")} for r in rs]
    p = datos["perfil"]
    t = (AQUI.parent / "plantilla" / "mapa.html").read_text(encoding="utf-8")
    rep = {"{{NOMBRE}}": html.escape(p.get("nombre") or p["usuario"]), "{{USUARIO}}": html.escape(p["usuario"]),
           "{{NT}}": str(len(groups)), "{{NR}}": str(len(reels)),
           "{{PERFIL}}": perfil_html(p, temas.get("nota_perfil"))}
    for k, v in rep.items():
        t = t.replace(k, v)
    payload = json.dumps({"groups": groups, "reels": reels}, ensure_ascii=False).replace("</", "<\\/")
    t = t.replace("__DATA__", payload)
    (car / "mapa.html").write_text(t, encoding="utf-8")
    print(f"OK  {car / 'mapa.html'}  ({len(groups)} temas, {len(reels)} reels)")


if __name__ == "__main__":
    main()
