// Datos de TODO el video, pieza por pieza (texto, frames, zooms, transiciones, sonidos, música).
// Los tiempos están en segundos. Puedes editar números y textos directamente aquí.
export const PROJECT: any = {
  "width": 1080,
  "height": 1920,
  "fps": 30,
  "duration": 16.9,
  "fontsUrl": "https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;700;800;900&display=swap",
  "fontLoads": [
    "800 40px \"Poppins\""
  ],
  "video": {
    "on": true,
    "name": "Pinterest - Google Business Profile (720p).mp4",
    "mute": false
  },
  "library": {
    "frmAnim": [
      {
        "id": "obp1",
        "name": "Se expande a lo ancho con desenfoque",
        "note": "La caja nace angosta y borrosa desde el centro y se estira a lo ancho; su contenido aparece después.",
        "fx": {
          "d": 0.45,
          "ez": "expo",
          "bd": 0.6,
          "f": {
            "sx": 0.25,
            "bl": 0.12,
            "o": 0
          },
          "wash": {
            "c": "avg",
            "dl": 0.25,
            "d": 0.45
          }
        }
      },
      {
        "id": "obp2",
        "name": "Cae desde arriba con desenfoque",
        "note": "Baja un poco desde arriba, borrosa, y se asienta suave.",
        "fx": {
          "d": 0.65,
          "ez": "expo",
          "f": {
            "y": -0.35,
            "sc": 0.92,
            "bl": 0.15,
            "o": 0
          }
        }
      },
      {
        "id": "obp3",
        "name": "Sube suave con desenfoque",
        "note": "Sube un poco desde abajo mientras se aclara y se enfoca.",
        "fx": {
          "d": 0.6,
          "ez": "expo",
          "f": {
            "y": 0.25,
            "bl": 0.1,
            "o": 0
          }
        }
      },
      {
        "id": "obp4",
        "name": "Crece desde un punto con color",
        "note": "Crece desde un punto, borrosa y cubierta de un degradado lila; luego aparece su contenido.",
        "fx": {
          "d": 0.45,
          "ez": "out",
          "bd": 0.55,
          "f": {
            "sc": 0.06,
            "bl": 0.15,
            "o": 0
          },
          "wash": {
            "c1": "#a58bff",
            "c2": "#8fd3ff",
            "dl": 0.3,
            "d": 0.5
          }
        }
      },
      {
        "id": "obp5",
        "name": "Crece desde la izquierda con color",
        "note": "Se estira desde su borde izquierdo con un degradado rosa y se enfoca de a poco.",
        "fx": {
          "d": 0.38,
          "ez": "out",
          "bd": 0.65,
          "ox": 0,
          "oy": 0.5,
          "f": {
            "sx": 0.1,
            "sy": 0.7,
            "bl": 0.15,
            "o": 0
          },
          "wash": {
            "c1": "#f2a6e8",
            "c2": "#b9c3ff",
            "dl": 0.2,
            "d": 0.5
          }
        }
      },
      {
        "id": "obp6",
        "name": "Línea que se dibuja",
        "note": "La línea o flecha se dibuja de punta a punta con un punto brillante adelante. En otros objetos es un barrido de izquierda a derecha.",
        "line": 1,
        "fx": {
          "d": 0.8,
          "ez": "inout",
          "draw": 1,
          "dot": 1
        }
      },
      {
        "id": "obp7",
        "name": "Aparece de golpe desde un punto con color",
        "note": "Crece rápido desde un punto con un degradado rosa, borrosa, y se aclara.",
        "fx": {
          "d": 0.4,
          "ez": "expo",
          "bd": 0.5,
          "f": {
            "sc": 0.3,
            "bl": 0.12,
            "o": 0
          },
          "wash": {
            "c1": "#f2a6e8",
            "c2": "#c7b5ff",
            "dl": 0.2,
            "d": 0.45
          }
        }
      },
      {
        "id": "obp8",
        "name": "Sale de detrás hacia la derecha",
        "note": "Se desliza desde la izquierda, como si saliera de detrás de otro objeto, con degradado rosa.",
        "fx": {
          "d": 0.5,
          "ez": "expo",
          "f": {
            "x": -0.6,
            "bl": 0.08,
            "o": 0
          },
          "wash": {
            "c1": "#f2a6e8",
            "c2": "#c7b5ff",
            "dl": 0.15,
            "d": 0.45
          }
        }
      },
      {
        "id": "obp9",
        "name": "Se va con desenfoque",
        "note": "Salida: al final se desenfoca, crece apenas y desaparece.",
        "fx": {
          "d": 0.01,
          "ex": {
            "d": 0.45,
            "f": {
              "bl": 0.12,
              "o": 0,
              "sc": 1.04
            }
          }
        }
      }
    ],
    "trn": [
      {
        "id": "trp1",
        "name": "Anillo de puntos",
        "note": "Un anillo de puntos blancos (semitono) nace en el centro y se abre rápido hasta salir de la pantalla; por dentro deja un hueco que crece más lento. Los puntos son más chicos hacia adentro.",
        "fx": {
          "k": "dots",
          "d": 1.5
        }
      },
      {
        "id": "trp2",
        "name": "Anillo de píxeles",
        "note": "Un anillo de cuadritos blancos y grises que parpadean al azar nace en el centro y se abre rápido hasta salir de la pantalla, dejando un hueco que crece más lento.",
        "fx": {
          "k": "pix",
          "d": 1.5
        }
      },
      {
        "id": "trp3",
        "name": "Luz rosa con desenfoque",
        "note": "Una luz rosa-violeta baja de arriba hacia abajo mientras el video se desenfoca un poco. Pon el corte de tu video cerca del 70 % de la transición (cuando la luz pasa por el medio).",
        "fx": {
          "k": "glow",
          "d": 0.95
        }
      },
      {
        "id": "trp4",
        "name": "Destello rojo y blanco con glitch",
        "note": "Muy rápido: la imagen se tiñe de rojo, queda roja, pasa a blanco con rayas y se rompe en franjas (glitch) que desaparecen. En el video original pasa solo dentro del ojo; aquí cubre toda la pantalla. Pon el corte cerca del 70 %.",
        "fx": {
          "k": "flash",
          "d": 0.3
        }
      },
      {
        "id": "trp5",
        "name": "Destello blanco",
        "note": "Al entrar el clip nuevo, la pantalla se pone casi blanca y desenfocada en un instante, y luego se aclara suave hasta verse normal. Pon el corte justo al inicio de la transición.",
        "fx": {
          "k": "wflash",
          "d": 0.52
        }
      }
    ],
    "txtAnim": [
      {
        "id": "txp1",
        "name": "Palabras con desenfoque lateral + acercamiento",
        "sample": "Focus on creativity",
        "note": "Cada palabra entra desde la derecha desenfocada y frena suave; la línea se re-centra. Al final todo se acerca.",
        "fx": {
          "u": "word",
          "st": 0.17,
          "d": 0.55,
          "ez": "expo",
          "f": {
            "x": 1.3,
            "bl": 0.14,
            "o": 0
          },
          "rcs": 1,
          "zm": [
            1,
            1.2
          ],
          "zs": "auto",
          "zg": 0.25,
          "zd": 0.45,
          "zez": "inout"
        }
      },
      {
        "id": "txp2",
        "name": "Letras suben con desenfoque",
        "sample": "Type",
        "note": "Letra por letra sube desde abajo desenfocada y frena rápido. Al final se van hacia arriba.",
        "fx": {
          "u": "char",
          "st": 0.04,
          "d": 0.38,
          "ez": "expo",
          "f": {
            "y": 0.6,
            "bl": 0.1,
            "o": 0
          },
          "zm": [
            1,
            1.02
          ],
          "ex": {
            "d": 0.25,
            "st": 0.02,
            "f": {
              "y": -0.5,
              "bl": 0.1,
              "o": 0
            }
          }
        }
      },
      {
        "id": "txp3",
        "name": "Entra grande y desenfocado",
        "sample": "Get started now",
        "note": "Todo el texto llega muy grande y borroso y se encoge de golpe hasta quedar nítido. Sale bajando y desenfocándose.",
        "fx": {
          "u": "all",
          "d": 0.4,
          "ez": "expo",
          "f": {
            "sc": 1.75,
            "bl": 0.16,
            "o": 0.5
          },
          "zm": [
            1,
            0.975
          ],
          "ex": {
            "d": 0.2,
            "f": {
              "y": 0.08,
              "bl": 0.05,
              "o": 0
            }
          }
        }
      },
      {
        "id": "txp4",
        "name": "Máquina de escribir con cursor",
        "sample": "Create a perfect routine",
        "note": "Se escribe rápido letra por letra con cursor de bloque; parpadea al terminar.",
        "fx": {
          "u": "char",
          "st": 0.028,
          "d": 1.5,
          "tw": 1,
          "cur": 1,
          "ez": "linear"
        },
        "ed": 1
      },
      {
        "id": "txp5",
        "name": "Palabras aparecen suaves",
        "sample": "Think more. Be more.",
        "note": "Palabras rápidas que entran desde la derecha con fundido; la línea se re-centra de forma suave.",
        "fx": {
          "u": "word",
          "st": 0.09,
          "d": 0.7,
          "ez": "expo",
          "f": {
            "x": 0.8,
            "o": 0
          },
          "rcs": 1
        }
      },
      {
        "id": "txp6",
        "name": "Números que ruedan",
        "sample": "$2,125.95",
        "note": "Cada número cuenta hacia arriba como un contador, con los bordes difuminados, hasta quedar en su valor.",
        "fx": {
          "u": "char",
          "st": 0,
          "d": 0.65,
          "ez": "expo",
          "odo": 1
        }
      },
      {
        "id": "txp7",
        "name": "Escritura con estela suave",
        "sample": "What is the best place?",
        "note": "Escritura rápida: cada letra aparece con un fundido corto que deja una estela.",
        "fx": {
          "u": "char",
          "st": 0.04,
          "d": 0.3,
          "ez": "linear",
          "f": {
            "o": 0
          }
        }
      },
      {
        "id": "txp8",
        "name": "Palabras con desenfoque, línea centrada",
        "sample": "You just speak",
        "note": "Palabra por palabra con fundido, un poco de desenfoque y un leve deslizamiento; la línea se re-centra suave.",
        "fx": {
          "u": "word",
          "st": 0.4,
          "d": 0.45,
          "ez": "expo",
          "f": {
            "x": 0.25,
            "bl": 0.1,
            "o": 0
          },
          "rcs": 1
        }
      },
      {
        "id": "txp10",
        "name": "Palabras suben con rebote",
        "sample": "Animate your text",
        "note": "Cada palabra sube desde abajo, desenfocada; se pasa un poco de su lugar y vuelve con un rebote suave.",
        "fx": {
          "u": "word",
          "st": 0.1,
          "d": 0.9,
          "ez": "spr",
          "spr": [
            0.3,
            13.5
          ],
          "od": 0.12,
          "bd": 0.15,
          "f": {
            "y": 0.4,
            "bl": 0.1,
            "o": 0
          }
        }
      },
      {
        "id": "txp11",
        "name": "Palabras suben lento y se oscurecen",
        "sample": "Pre-built animations ready to use",
        "note": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa.",
        "fx": {
          "u": "word",
          "st": 0.15,
          "d": 1,
          "ez": "expo",
          "hb": 1,
          "bd": 0.15,
          "f": {
            "y": 0.3,
            "bl": 0.06,
            "o": 0.3
          }
        }
      },
      {
        "id": "txp9",
        "name": "Barrido de letras por palabra, línea centrada",
        "sample": "Votre business. Piloté",
        "note": "Cada palabra aparece con un barrido de letras de izquierda a derecha; la línea se re-centra suave.",
        "fx": {
          "u": "word",
          "st": 0.25,
          "d": 0.35,
          "ez": "expo",
          "f": {
            "o": 0,
            "x": 0.2
          },
          "sw": 0.03,
          "rcs": 1
        }
      }
    ],
    "efx": []
  },
  "clips": [
    {
      "id": "mozbsb",
      "lane": "zoom",
      "ts": 0,
      "te": 1.2,
      "z0": 1.25,
      "z1": 1,
      "fx": 0,
      "fy": 0,
      "ez": "c3",
      "hold": true
    },
    {
      "id": "m2x8qw",
      "lane": "txt",
      "ts": 0.31,
      "te": 0.86,
      "text": "How healthy",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "3y1ut8",
      "lane": "txt",
      "ts": 0.86,
      "te": 1.4,
      "text": "is your",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "qt19bm",
      "lane": "txt",
      "ts": 1.4,
      "te": 2.65,
      "text": "online reputation?",
      "font": "Poppins",
      "weight": 800,
      "size": 116,
      "color": "#ffffff",
      "ls": -4.6,
      "lh": 0.85,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 76,
      "y": 24,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "shx": 0,
      "shy": 0,
      "sho": 0,
      "fill": "solid",
      "tex": "none",
      "it": "0",
      "up": "0",
      "stc": "#000000",
      "bxon": "0",
      "stw": 0,
      "ln": [
        {
          "n": 1,
          "x": -322,
          "y": 227,
          "size": 110,
          "weight": 500
        },
        {
          "n": 1,
          "x": -27,
          "y": 322,
          "size": 161,
          "weight": 800
        }
      ],
      "tfx": {
        "u": "word",
        "st": 0.4,
        "d": 0.45,
        "ez": "expo",
        "f": {
          "x": 0.25,
          "bl": 0.1,
          "o": 0
        },
        "rcs": 1
      },
      "animName": "Palabras con desenfoque, línea centrada",
      "animNote": "Palabra por palabra con fundido, un poco de desenfoque y un leve deslizamiento; la línea se re-centra suave."
    },
    {
      "id": "l5cgnv",
      "lane": "trn",
      "ts": 2.7,
      "te": 3.22,
      "type": "dip",
      "color": "#000000",
      "dir": "r",
      "trfx": {
        "k": "wflash",
        "d": 0.52
      },
      "styleName": "Destello blanco",
      "styleNote": "Al entrar el clip nuevo, la pantalla se pone casi blanca y desenfocada en un instante, y luego se aclara suave hasta verse normal. Pon el corte justo al inicio de la transición."
    },
    {
      "id": "s0b28w",
      "lane": "zoom",
      "ts": 2.77,
      "te": 3.1,
      "z0": 1,
      "z1": 1.2,
      "fx": 0,
      "fy": 0,
      "ez": "out",
      "hold": false,
      "zt": "cut"
    },
    {
      "id": "rytfwi",
      "lane": "frm",
      "ts": 3.03,
      "te": 5.53,
      "w": 1080,
      "x": 0,
      "y": 0,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.3,
      "ao": "none",
      "od": 0.3,
      "ez": "out",
      "ds": 80,
      "pm": "only",
      "pcs": [
        {
          "id": "ktjktu",
          "nm": "Analyze data",
          "tp": "boton",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 0.2,
          "kind": "img",
          "bb": [
            0.10833333333333334,
            0.7359375,
            0.3851851851851852,
            0.05416666666666667
          ],
          "avg": "#e7e9ef",
          "anim": "obp1",
          "file": "frame-1-pieza-1.png",
          "tipo": "Botón",
          "ofx": {
            "d": 0.45,
            "ez": "expo",
            "bd": 0.6,
            "f": {
              "sx": 0.25,
              "bl": 0.12,
              "o": 0
            },
            "wash": {
              "c": "avg",
              "dl": 0.25,
              "d": 0.45
            }
          },
          "animName": "Se expande a lo ancho con desenfoque",
          "animNote": "La caja nace angosta y borrosa desde el centro y se estira a lo ancho; su contenido aparece después."
        },
        {
          "id": "u5x6ax",
          "nm": "Meta Ads",
          "tp": "casilla",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 1.3,
          "kind": "img",
          "bb": [
            0.7657407407407407,
            0.6151041666666667,
            0.15,
            0.084375
          ],
          "avg": "#9ea8b5",
          "anim": "obp7",
          "file": "frame-1-pieza-2.png",
          "tipo": "Casilla",
          "ofx": {
            "d": 0.4,
            "ez": "expo",
            "bd": 0.5,
            "f": {
              "sc": 0.3,
              "bl": 0.12,
              "o": 0
            },
            "wash": {
              "c1": "#f2a6e8",
              "c2": "#c7b5ff",
              "dl": 0.2,
              "d": 0.45
            }
          },
          "animName": "Aparece de golpe desde un punto con color",
          "animNote": "Crece rápido desde un punto con un degradado rosa, borrosa, y se aclara."
        },
        {
          "id": "9m3rzh",
          "nm": "Google Ads",
          "tp": "casilla",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 1.5,
          "kind": "img",
          "bb": [
            0.7657407407407407,
            0.7208333333333333,
            0.15,
            0.084375
          ],
          "avg": "#ca7272",
          "anim": "obp8",
          "file": "frame-1-pieza-3.png",
          "tipo": "Casilla",
          "ofx": {
            "d": 0.5,
            "ez": "expo",
            "f": {
              "x": -0.6,
              "bl": 0.08,
              "o": 0
            },
            "wash": {
              "c1": "#f2a6e8",
              "c2": "#c7b5ff",
              "dl": 0.15,
              "d": 0.45
            }
          },
          "animName": "Sale de detrás hacia la derecha",
          "animNote": "Se desliza desde la izquierda, como si saliera de detrás de otro objeto, con degradado rosa."
        },
        {
          "id": "c8etmg",
          "nm": "LinkedIn Ads",
          "tp": "casilla",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 1.3,
          "kind": "img",
          "bb": [
            0.7657407407407407,
            0.8302083333333333,
            0.15,
            0.084375
          ],
          "avg": "#f0a87f",
          "anim": "obp4",
          "file": "frame-1-pieza-4.png",
          "tipo": "Casilla",
          "ofx": {
            "d": 0.45,
            "ez": "out",
            "bd": 0.55,
            "f": {
              "sc": 0.06,
              "bl": 0.15,
              "o": 0
            },
            "wash": {
              "c1": "#a58bff",
              "c2": "#8fd3ff",
              "dl": 0.3,
              "d": 0.5
            }
          },
          "animName": "Crece desde un punto con color",
          "animNote": "Crece desde un punto, borrosa y cubierta de un degradado lila; luego aparece su contenido."
        },
        {
          "id": "y30hn6",
          "nm": "Conector superior",
          "tp": "linea",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 1,
          "kind": "svg",
          "svg": "<path d=\"M629.6 1454.2C639.9 1455.0 680.9 1489.7 691.2 1459.2C701.5 1428.7 681.8 1302.6 691.7 1271.2C701.6 1239.8 740.8 1271.1 750.6 1271.0\" fill=\"none\" stroke=\"#c8c8c8\" stroke-width=\"2.0\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
          "vb": [
            624.6,
            1266,
            131,
            198.2
          ],
          "bb": [
            0.5783703703703703,
            0.6593958333333333,
            0.12125925925925919,
            0.10320833333333337
          ],
          "lp": [
            [
              629.6,
              1454.2
            ],
            [
              691.2,
              1459.2
            ],
            [
              691.7,
              1271.2
            ],
            [
              750.6,
              1271
            ]
          ],
          "anim": "obp6",
          "tipo": "Línea",
          "ofx": {
            "d": 0.8,
            "ez": "inout",
            "draw": 1,
            "dot": 1
          },
          "animName": "Línea que se dibuja",
          "animNote": "La línea o flecha se dibuja de punta a punta con un punto brillante adelante. En otros objetos es un barrido de izquierda a derecha."
        },
        {
          "id": "fcgytv",
          "nm": "Conector central",
          "tp": "linea",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 1.1,
          "kind": "svg",
          "svg": "<path d=\"M630.0 1472.0C632.3 1472.0 639.3 1472.0 644.0 1472.0C648.7 1472.0 653.3 1472.0 658.0 1472.0C662.7 1472.0 667.3 1472.0 672.0 1472.0C676.7 1472.0 681.3 1472.0 686.0 1472.0C690.7 1472.0 695.3 1472.0 700.0 1472.0C704.7 1472.0 709.3 1472.0 714.0 1472.0C718.7 1472.0 723.3 1472.0 728.0 1472.0C732.7 1472.0 738.3 1472.0 742.0 1472.0C745.7 1472.0 748.7 1472.0 750.0 1472.0\" fill=\"none\" stroke=\"#c8c8c8\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
          "vb": [
            625,
            1467,
            130,
            10
          ],
          "bb": [
            0.5787037037037037,
            0.7640625,
            0.12037037037037036,
            0.005208333333333333
          ],
          "lp": [
            [
              630,
              1472
            ],
            [
              644,
              1472
            ],
            [
              658,
              1472
            ],
            [
              672,
              1472
            ],
            [
              686,
              1472
            ],
            [
              700,
              1472
            ],
            [
              714,
              1472
            ],
            [
              728,
              1472
            ],
            [
              742,
              1472
            ],
            [
              750,
              1472
            ]
          ],
          "anim": "obp6",
          "tipo": "Línea",
          "ofx": {
            "d": 0.8,
            "ez": "inout",
            "draw": 1,
            "dot": 1
          },
          "animName": "Línea que se dibuja",
          "animNote": "La línea o flecha se dibuja de punta a punta con un punto brillante adelante. En otros objetos es un barrido de izquierda a derecha."
        },
        {
          "id": "rzn1v5",
          "nm": "Conector inferior",
          "tp": "linea",
          "ai": "none",
          "ad": 0.45,
          "ao": "fade",
          "od": 1,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 1,
          "kind": "svg",
          "svg": "<path d=\"M629.6 1490.2C639.9 1488.9 680.9 1450.3 691.2 1482.2C701.5 1514.2 681.3 1648.6 691.2 1681.9C701.1 1715.2 740.7 1681.9 750.6 1681.9\" fill=\"none\" stroke=\"#c8c8c8\" stroke-width=\"1.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/>",
          "vb": [
            624.6,
            1477.2,
            131,
            209.7
          ],
          "bb": [
            0.5783703703703703,
            0.7693958333333334,
            0.12125925925925919,
            0.10920833333333337
          ],
          "lp": [
            [
              629.6,
              1490.2
            ],
            [
              691.2,
              1482.2
            ],
            [
              691.2,
              1681.9
            ],
            [
              750.6,
              1681.9
            ]
          ],
          "anim": "obp6",
          "tipo": "Línea",
          "ofx": {
            "d": 0.8,
            "ez": "inout",
            "draw": 1,
            "dot": 1
          },
          "animName": "Línea que se dibuja",
          "animNote": "La línea o flecha se dibuja de punta a punta con un punto brillante adelante. En otros objetos es un barrido de izquierda a derecha."
        }
      ],
      "ratio": 1.7777777777777777,
      "asset": "IMG_2702.png"
    },
    {
      "id": "2cocf8",
      "lane": "zoom",
      "ts": 3.4,
      "te": 5.9,
      "z0": 1.2,
      "z1": 1,
      "fx": 0,
      "fy": 0,
      "ez": "c2",
      "hold": false
    },
    {
      "id": "gq53h4",
      "lane": "txt",
      "ts": 5.5,
      "te": 6.06,
      "text": "vital signs",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "eg9mpr",
      "lane": "txt",
      "ts": 6.06,
      "te": 6.4,
      "text": "strong",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "35wqe4",
      "lane": "zoom",
      "ts": 6.13,
      "te": 8.1,
      "z0": 1,
      "z1": 1.15,
      "fx": 0,
      "fy": 0,
      "ez": "c2",
      "hold": true
    },
    {
      "id": "h0tood",
      "lane": "txt",
      "ts": 6.4,
      "te": 6.98,
      "text": "and boost",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "4y1fvb",
      "lane": "txt",
      "ts": 6.98,
      "te": 7.2,
      "text": "your",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "uzgzuq",
      "lane": "txt",
      "ts": 7.2,
      "te": 7.83,
      "text": "visibility.",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "jgfucm",
      "lane": "zoom",
      "ts": 8.1,
      "te": 8.2,
      "z0": 1,
      "z1": 1.25,
      "fx": 0,
      "fy": 0,
      "ez": "out",
      "hold": false,
      "zt": "cut"
    },
    {
      "id": "qh3cci",
      "lane": "frm",
      "ts": 8.17,
      "te": 10.17,
      "w": 1080,
      "x": 0,
      "y": 0,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.3,
      "ao": "none",
      "od": 0.3,
      "ez": "out",
      "ds": 80,
      "pm": "only",
      "pcs": [
        {
          "id": "y2bv5x",
          "nm": "Caja de búsqueda",
          "tp": "casilla",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 0.2,
          "kind": "img",
          "bb": [
            0.14444444444444443,
            0.6770833333333334,
            0.7453703703703703,
            0.0609375
          ],
          "avg": "#dedede",
          "anim": "obp1",
          "file": "frame-2-pieza-1.png",
          "tipo": "Casilla",
          "ofx": {
            "d": 0.45,
            "ez": "expo",
            "bd": 0.6,
            "f": {
              "sx": 0.25,
              "bl": 0.12,
              "o": 0
            },
            "wash": {
              "c": "avg",
              "dl": 0.25,
              "d": 0.45
            }
          },
          "animName": "Se expande a lo ancho con desenfoque",
          "animNote": "La caja nace angosta y borrosa desde el centro y se estira a lo ancho; su contenido aparece después."
        },
        {
          "id": "a3zamw",
          "nm": "Texto Information about reviews",
          "tp": "texto",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 0.7,
          "kind": "img",
          "bb": [
            0.22870370370370371,
            0.6947916666666667,
            0.38981481481481484,
            0.023958333333333335
          ],
          "avg": "#c9c9c9",
          "anim": "txp4",
          "file": "frame-2-pieza-2.png",
          "tipo": "Texto",
          "tfx": {
            "u": "char",
            "st": 0.028,
            "d": 1.5,
            "tw": 1,
            "cur": 1,
            "ez": "linear"
          }
        }
      ],
      "ratio": 1.7777777777777777,
      "asset": "IMG_2704.png"
    },
    {
      "id": "548a65",
      "lane": "zoom",
      "ts": 9.9,
      "te": 12.1,
      "z0": 1.25,
      "z1": 1,
      "fx": 0,
      "fy": 0,
      "ez": "out",
      "hold": true
    },
    {
      "id": "fy793l",
      "lane": "txt",
      "ts": 10.01,
      "te": 11.26,
      "text": "SEO, and",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "ur7u67",
      "lane": "txt",
      "ts": 11.26,
      "te": 11.77,
      "text": "strategy.",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "msrrfz",
      "lane": "trn",
      "ts": 12,
      "te": 12.52,
      "type": "dip",
      "color": "#000000",
      "dir": "r",
      "trfx": {
        "k": "wflash",
        "d": 0.52
      },
      "styleName": "Destello blanco",
      "styleNote": "Al entrar el clip nuevo, la pantalla se pone casi blanca y desenfocada en un instante, y luego se aclara suave hasta verse normal. Pon el corte justo al inicio de la transición."
    },
    {
      "id": "376y5k",
      "lane": "zoom",
      "ts": 12.1,
      "te": 14.3,
      "z0": 1.25,
      "z1": 1,
      "fx": 0,
      "fy": 0,
      "ez": "out",
      "hold": true
    },
    {
      "id": "b0602w",
      "lane": "frm",
      "ts": 12.1,
      "te": 14.33,
      "w": 1080,
      "x": 0,
      "y": 0,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.3,
      "ao": "none",
      "od": 0.3,
      "ez": "out",
      "ds": 80,
      "pm": "only",
      "pcs": [
        {
          "id": "8jqvzu",
          "nm": "Cuadro blanco",
          "tp": "casilla",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 0.4,
          "kind": "img",
          "bb": [
            0.24351851851851852,
            0.59375,
            0.5481481481481482,
            0.30833333333333335
          ],
          "avg": "#a3a3a4",
          "anim": "obp1",
          "file": "frame-3-pieza-1.png",
          "tipo": "Casilla",
          "ofx": {
            "d": 0.45,
            "ez": "expo",
            "bd": 0.6,
            "f": {
              "sx": 0.25,
              "bl": 0.12,
              "o": 0
            },
            "wash": {
              "c": "avg",
              "dl": 0.25,
              "d": 0.45
            }
          },
          "animName": "Se expande a lo ancho con desenfoque",
          "animNote": "La caja nace angosta y borrosa desde el centro y se estira a lo ancho; su contenido aparece después."
        },
        {
          "id": "y7wepv",
          "nm": "Analysis",
          "tp": "texto",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 0.65,
          "kind": "img",
          "bb": [
            0.46944444444444444,
            0.6317708333333333,
            0.1,
            0.015104166666666667
          ],
          "avg": "#e5e5e5",
          "anim": "txp2",
          "file": "frame-3-pieza-2.png",
          "tipo": "Texto",
          "tfx": {
            "u": "char",
            "st": 0.04,
            "d": 0.38,
            "ez": "expo",
            "f": {
              "y": 0.6,
              "bl": 0.1,
              "o": 0
            },
            "zm": [
              1,
              1.02
            ],
            "ex": {
              "d": 0.25,
              "st": 0.02,
              "f": {
                "y": -0.5,
                "bl": 0.1,
                "o": 0
              }
            }
          }
        },
        {
          "id": "z7xf75",
          "nm": "Lest go",
          "tp": "texto",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 0.9,
          "kind": "img",
          "bb": [
            0.3592592592592593,
            0.6765625,
            0.3194444444444444,
            0.050520833333333334
          ],
          "avg": "#989898",
          "anim": "txp11",
          "file": "frame-3-pieza-3.png",
          "tipo": "Texto",
          "tfx": {
            "u": "word",
            "st": 0.15,
            "d": 1,
            "ez": "expo",
            "hb": 1,
            "bd": 0.15,
            "f": {
              "y": 0.3,
              "bl": 0.06,
              "o": 0.3
            }
          }
        },
        {
          "id": "xainzo",
          "nm": "100",
          "tp": "texto",
          "ai": "none",
          "ad": 0.45,
          "ao": "none",
          "od": 0.3,
          "ez": "out",
          "ds": 60,
          "o": 1,
          "dl": 1.15,
          "kind": "img",
          "bb": [
            0.3787037037037037,
            0.8015625,
            0.25555555555555554,
            0.03854166666666667
          ],
          "avg": "#616161",
          "anim": "txp6",
          "file": "frame-3-pieza-4.png",
          "tipo": "Texto",
          "tfx": {
            "u": "char",
            "st": 0,
            "d": 0.65,
            "ez": "expo",
            "odo": 1
          }
        }
      ],
      "ratio": 1.7777777777777777,
      "asset": "IMG_2706.png"
    },
    {
      "id": "t0fs5d",
      "lane": "zoom",
      "ts": 14.3,
      "te": 14.4,
      "z0": 1.25,
      "z1": 1.15,
      "fx": 0,
      "fy": 0,
      "ez": "out",
      "hold": false,
      "zt": "cut"
    },
    {
      "id": "q80lf0",
      "lane": "txt",
      "ts": 14.52,
      "te": 15.1,
      "text": "and you get",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "8b643e",
      "lane": "txt",
      "ts": 15.1,
      "te": 15.5,
      "text": "customized",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "vizvma",
      "lane": "txt",
      "ts": 15.5,
      "te": 15.92,
      "text": "results",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    },
    {
      "id": "oxsjih",
      "lane": "txt",
      "ts": 15.92,
      "te": 16.6,
      "text": "instantly.",
      "font": "Helvetica Neue",
      "weight": 500,
      "size": 96,
      "color": "#ffffff",
      "ls": -2.5,
      "lh": 1.1,
      "shadow": 0,
      "shadowColor": "#000000",
      "align": "center",
      "x": 28,
      "y": 374,
      "s": 1,
      "o": 1,
      "ai": "none",
      "ad": 0.25,
      "ao": "none",
      "od": 0.2,
      "ez": "out",
      "ds": 80,
      "sub": 1,
      "tfx": {
        "u": "word",
        "st": 0.15,
        "d": 1,
        "ez": "expo",
        "hb": 1,
        "bd": 0.15,
        "f": {
          "y": 0.3,
          "bl": 0.06,
          "o": 0.3
        }
      },
      "animName": "Palabras suben lento y se oscurecen",
      "animNote": "Cada palabra aparece de golpe pero tenue (30 %) y algo borrosa; mientras sube con frenado largo se va viendo más, con la misma curva, hasta verse completa."
    }
  ]
};
