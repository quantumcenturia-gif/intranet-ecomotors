/** Guía visual de uso: capturas reales (celular) con marcas numeradas. Generado a partir de las capturas en public/guia. */

export type GuiaMark = { n: number; label: string; x: number; y: number; w: number; h: number };
export type GuiaShot = { img: string; w: number; h: number; marks: GuiaMark[] };
export type GuiaStep =
  | { kind: "shot"; title: string; emoji: string; shot: GuiaShot; note?: string; href?: string }
  | { kind: "flow"; flow: "tarea" | "riesgo" | "seguridad" };
export type GuiaSectionId = "todos" | "encargados" | "seguridad" | "coordinacion";
export type GuiaSection = { id: GuiaSectionId; label: string; emoji: string; steps: GuiaStep[] };

export const GUIA: GuiaSection[] = [
  {
    "id": "todos",
    "label": "Para todos",
    "emoji": "🙌",
    "steps": [
      {
        "kind": "shot",
        "title": "Entra con tu correo",
        "emoji": "🔑",
        "shot": {
          "img": "/guia/entrar.webp",
          "w": 326,
          "h": 264,
          "marks": [
            {
              "n": 1,
              "label": "Tu correo UNI",
              "x": 4.91,
              "y": 15.15,
              "w": 90.18,
              "h": 15.91
            },
            {
              "n": 2,
              "label": "Tu contraseña",
              "x": 4.91,
              "y": 46.21,
              "w": 90.18,
              "h": 15.91
            },
            {
              "n": 3,
              "label": "Pulsa «Entrar»",
              "x": 4.91,
              "y": 77.27,
              "w": 90.18,
              "h": 16.67
            },
            {
              "n": 0,
              "label": "¿La olvidaste? Recupérala aquí",
              "x": 4.91,
              "y": 65.15,
              "w": 90.18,
              "h": 6.06
            }
          ]
        },
        "note": "La primera vez te pedirá crear tu propia contraseña."
      },
      {
        "kind": "shot",
        "title": "Tu inicio",
        "emoji": "🏠",
        "shot": {
          "img": "/guia/inicio.webp",
          "w": 390,
          "h": 844,
          "marks": [
            {
              "n": 1,
              "label": "Avisos nuevos 🔔",
              "x": 77.44,
              "y": 1.42,
              "w": 6.15,
              "h": 2.84
            },
            {
              "n": 2,
              "label": "Menú",
              "x": 87.69,
              "y": 0.95,
              "w": 8.21,
              "h": 3.79
            },
            {
              "n": 3,
              "label": "Tus tareas pendientes",
              "x": 4.1,
              "y": 38.63,
              "w": 91.79,
              "h": 11.37
            }
          ]
        },
        "href": "/"
      },
      {
        "kind": "shot",
        "title": "El menú",
        "emoji": "☰",
        "shot": {
          "img": "/guia/menu.webp",
          "w": 390,
          "h": 844,
          "marks": [
            {
              "n": 1,
              "label": "Tareas",
              "x": 3.08,
              "y": 13.86,
              "w": 67.69,
              "h": 4.74
            },
            {
              "n": 2,
              "label": "Seguridad",
              "x": 3.08,
              "y": 19.08,
              "w": 67.69,
              "h": 4.74
            },
            {
              "n": 3,
              "label": "Asistencia",
              "x": 3.08,
              "y": 24.29,
              "w": 67.69,
              "h": 4.74
            },
            {
              "n": 4,
              "label": "Horas",
              "x": 3.08,
              "y": 29.5,
              "w": 67.69,
              "h": 4.74
            }
          ]
        }
      },
      {
        "kind": "shot",
        "title": "Tus tareas",
        "emoji": "📋",
        "shot": {
          "img": "/guia/tareas.webp",
          "w": 390,
          "h": 806,
          "marks": [
            {
              "n": 1,
              "label": "Tus tareas",
              "x": 5.13,
              "y": 21.09,
              "w": 25.75,
              "h": 4.47
            },
            {
              "n": 2,
              "label": "Convocatorias: trabajos abiertos",
              "x": 31.9,
              "y": 21.09,
              "w": 43.52,
              "h": 4.47
            },
            {
              "n": 3,
              "label": "Toca una para abrirla",
              "x": 4.36,
              "y": 58.31,
              "w": 91.28,
              "h": 13.77
            }
          ]
        },
        "href": "/tareas"
      },
      {
        "kind": "flow",
        "flow": "tarea"
      },
      {
        "kind": "shot",
        "title": "Entrega tu trabajo",
        "emoji": "📤",
        "shot": {
          "img": "/guia/entregar.webp",
          "w": 374,
          "h": 597,
          "marks": [
            {
              "n": 1,
              "label": "Sube tu archivo a tu Drive",
              "x": 12.03,
              "y": 20.94,
              "w": 58.1,
              "h": 6.03
            },
            {
              "n": 2,
              "label": "Tu avance (%)",
              "x": 8.82,
              "y": 35.01,
              "w": 82.35,
              "h": 6.37
            },
            {
              "n": 3,
              "label": "Elige «En revisión»",
              "x": 8.82,
              "y": 47.4,
              "w": 82.35,
              "h": 6.37
            },
            {
              "n": 4,
              "label": "Pega el enlace del archivo",
              "x": 8.82,
              "y": 62.48,
              "w": 82.35,
              "h": 6.37
            },
            {
              "n": 5,
              "label": "Guarda",
              "x": 8.82,
              "y": 88.44,
              "w": 36.09,
              "h": 6.03
            }
          ]
        }
      },
      {
        "kind": "shot",
        "title": "Si tu tarea tiene riesgo",
        "emoji": "🦺",
        "shot": {
          "img": "/guia/seguridad-tarea.webp",
          "w": 374,
          "h": 458,
          "marks": [
            {
              "n": 1,
              "label": "Nivel de riesgo",
              "x": 40.3,
              "y": 7.64,
              "w": 24.53,
              "h": 4.37
            },
            {
              "n": 2,
              "label": "Condiciones de Seguridad",
              "x": 12.83,
              "y": 33.62,
              "w": 23.82,
              "h": 3.93
            },
            {
              "n": 3,
              "label": "EPP que debes usar",
              "x": 9.63,
              "y": 83.19,
              "w": 81.55,
              "h": 9.61
            }
          ]
        },
        "note": "Sin el visto bueno de Seguridad no se empieza."
      },
      {
        "kind": "shot",
        "title": "Apúntate a una convocatoria",
        "emoji": "🙋",
        "shot": {
          "img": "/guia/convocatoria.webp",
          "w": 374,
          "h": 336,
          "marks": [
            {
              "n": 1,
              "label": "Horas que vale",
              "x": 9.63,
              "y": 26.49,
              "w": 49.66,
              "h": 5.95
            },
            {
              "n": 2,
              "label": "Comentario (opcional)",
              "x": 13.9,
              "y": 61.01,
              "w": 72.99,
              "h": 11.31
            },
            {
              "n": 3,
              "label": "«Yo lo voy a hacer»",
              "x": 13.9,
              "y": 74.7,
              "w": 72.99,
              "h": 10.71
            }
          ]
        },
        "note": "Tu encargado/a te acepta y la tarea pasa a ser tuya."
      },
      {
        "kind": "shot",
        "title": "Marca tu asistencia",
        "emoji": "📍",
        "shot": {
          "img": "/guia/asistencia.webp",
          "w": 370,
          "h": 186,
          "marks": [
            {
              "n": 1,
              "label": "«Marcar entrada» al llegar",
              "x": 8.11,
              "y": 66.13,
              "w": 42.27,
              "h": 19.35
            }
          ]
        },
        "note": "Al irte: «Marcar salida».",
        "href": "/asistencia"
      },
      {
        "kind": "shot",
        "title": "Registra otras horas",
        "emoji": "⏱️",
        "shot": {
          "img": "/guia/horas.webp",
          "w": 374,
          "h": 390,
          "marks": [
            {
              "n": 1,
              "label": "Cuántas horas",
              "x": 7.75,
              "y": 31.54,
              "w": 84.49,
              "h": 9.74
            },
            {
              "n": 2,
              "label": "Qué hiciste",
              "x": 7.75,
              "y": 69.49,
              "w": 84.49,
              "h": 9.74
            },
            {
              "n": 3,
              "label": "Registrar",
              "x": 7.75,
              "y": 83.33,
              "w": 31.1,
              "h": 9.23
            }
          ]
        },
        "note": "Las horas de tareas validadas se suman solas ✅",
        "href": "/horas"
      },
      {
        "kind": "shot",
        "title": "Cuida tu seguridad",
        "emoji": "⛑️",
        "shot": {
          "img": "/guia/seguridad.webp",
          "w": 374,
          "h": 356,
          "marks": [
            {
              "n": 1,
              "label": "¿Viste algo inseguro? Repórtalo",
              "x": 2.14,
              "y": 33.71,
              "w": 95.72,
              "h": 29.78
            },
            {
              "n": 2,
              "label": "Lee las fichas de seguridad",
              "x": 2.14,
              "y": 67.98,
              "w": 95.72,
              "h": 29.78
            }
          ]
        },
        "href": "/seguridad"
      },
      {
        "kind": "shot",
        "title": "Mi espacio",
        "emoji": "👤",
        "shot": {
          "img": "/guia/mi-espacio.webp",
          "w": 390,
          "h": 844,
          "marks": [
            {
              "n": 1,
              "label": "Tu foto y tus datos",
              "x": 29.39,
              "y": 46.33,
              "w": 41.22,
              "h": 4.5
            },
            {
              "n": 2,
              "label": "Tu avance, asistencia y horas",
              "x": 4.1,
              "y": 56.64,
              "w": 91.79,
              "h": 25.59
            }
          ]
        },
        "href": "/perfil"
      }
    ]
  },
  {
    "id": "encargados",
    "label": "Encargados",
    "emoji": "🧭",
    "steps": [
      {
        "kind": "shot",
        "title": "Publica una tarea",
        "emoji": "➕",
        "shot": {
          "img": "/guia/publicar-boton.webp",
          "w": 370,
          "h": 418,
          "marks": [
            {
              "n": 1,
              "label": "«Publicar tarea»",
              "x": 1.62,
              "y": 27.27,
              "w": 39.91,
              "h": 8.61
            }
          ]
        },
        "note": "En Tareas.",
        "href": "/tareas/nueva"
      },
      {
        "kind": "shot",
        "title": "Llena lo básico",
        "emoji": "✍️",
        "shot": {
          "img": "/guia/publicar.webp",
          "w": 324,
          "h": 779,
          "marks": [
            {
              "n": 1,
              "label": "Qué hay que hacer",
              "x": 2.47,
              "y": 3.59,
              "w": 95.06,
              "h": 4.88
            },
            {
              "n": 2,
              "label": "Para una persona o convocatoria",
              "x": 2.47,
              "y": 28.63,
              "w": 95.06,
              "h": 26.19
            },
            {
              "n": 3,
              "label": "Responsable",
              "x": 2.47,
              "y": 68.93,
              "w": 95.06,
              "h": 4.88
            },
            {
              "n": 4,
              "label": "Colaboradores (opcional)",
              "x": 6.48,
              "y": 77.54,
              "w": 87.04,
              "h": 7.7
            },
            {
              "n": 5,
              "label": "Horas que vale",
              "x": 2.47,
              "y": 91.53,
              "w": 95.06,
              "h": 4.88
            }
          ]
        }
      },
      {
        "kind": "shot",
        "title": "¿Tiene riesgo?",
        "emoji": "🦺",
        "shot": {
          "img": "/guia/publicar-seguridad.webp",
          "w": 290,
          "h": 750,
          "marks": [
            {
              "n": 1,
              "label": "Nivel de riesgo",
              "x": 2.76,
              "y": 22.67,
              "w": 94.48,
              "h": 10.4
            },
            {
              "n": 2,
              "label": "Peligros y EPP",
              "x": 2.76,
              "y": 62.4,
              "w": 94.48,
              "h": 8
            },
            {
              "n": 3,
              "label": "Cuándo",
              "x": 2.76,
              "y": 75.2,
              "w": 94.48,
              "h": 5.07
            },
            {
              "n": 4,
              "label": "Dónde",
              "x": 2.76,
              "y": 93.87,
              "w": 94.48,
              "h": 5.07
            }
          ]
        }
      },
      {
        "kind": "flow",
        "flow": "riesgo"
      },
      {
        "kind": "shot",
        "title": "Elige quién lo hace",
        "emoji": "🙋",
        "shot": {
          "img": "/guia/convocatoria-decidir.webp",
          "w": 374,
          "h": 396,
          "marks": [
            {
              "n": 1,
              "label": "Quién se apuntó",
              "x": 9.89,
              "y": 55.05,
              "w": 81.02,
              "h": 36.36
            },
            {
              "n": 2,
              "label": "Aceptar o rechazar",
              "x": 46.42,
              "y": 69.44,
              "w": 41.28,
              "h": 7.58
            }
          ]
        },
        "note": "Para las convocatorias."
      },
      {
        "kind": "shot",
        "title": "Revisa y valida",
        "emoji": "✅",
        "shot": {
          "img": "/guia/revisar.webp",
          "w": 374,
          "h": 383,
          "marks": [
            {
              "n": 1,
              "label": "«Completada y validada»",
              "x": 7.75,
              "y": 16.97,
              "w": 84.49,
              "h": 9.92
            },
            {
              "n": 2,
              "label": "Horas que se suman",
              "x": 7.75,
              "y": 35.25,
              "w": 84.49,
              "h": 9.92
            },
            {
              "n": 3,
              "label": "Comentario",
              "x": 7.75,
              "y": 57.7,
              "w": 84.49,
              "h": 20.37
            },
            {
              "n": 4,
              "label": "Guarda",
              "x": 7.75,
              "y": 83.03,
              "w": 84.49,
              "h": 9.4
            }
          ]
        },
        "note": "Las horas se suman solas a todos los que trabajaron."
      },
      {
        "kind": "shot",
        "title": "Abre la asistencia",
        "emoji": "📍",
        "shot": {
          "img": "/guia/abrir-asistencia.webp",
          "w": 374,
          "h": 330,
          "marks": [
            {
              "n": 1,
              "label": "Tu área",
              "x": 7.75,
              "y": 26.97,
              "w": 84.49,
              "h": 11.52
            },
            {
              "n": 2,
              "label": "«Abrir asistencia»",
              "x": 7.75,
              "y": 80.3,
              "w": 42.2,
              "h": 10.91
            }
          ]
        },
        "href": "/asistencia"
      },
      {
        "kind": "shot",
        "title": "Ciérrala al terminar",
        "emoji": "🔒",
        "shot": {
          "img": "/guia/cerrar-asistencia.webp",
          "w": 370,
          "h": 300,
          "marks": [
            {
              "n": 1,
              "label": "«Cerrar» al terminar",
              "x": 8.38,
              "y": 78.34,
              "w": 45.13,
              "h": 12.0
            }
          ]
        }
      },
      {
        "kind": "shot",
        "title": "Mira tu panel",
        "emoji": "📊",
        "shot": {
          "img": "/guia/panel.webp",
          "w": 390,
          "h": 844,
          "marks": [
            {
              "n": 1,
              "label": "Avance de tu equipo de un vistazo",
              "x": 18.46,
              "y": 7.82,
              "w": 72.94,
              "h": 3.79
            }
          ]
        },
        "href": "/panel"
      }
    ]
  },
  {
    "id": "seguridad",
    "label": "Seguridad",
    "emoji": "🦺",
    "steps": [
      {
        "kind": "flow",
        "flow": "riesgo"
      },
      {
        "kind": "flow",
        "flow": "seguridad"
      },
      {
        "kind": "shot",
        "title": "Aprueba o detén un trabajo",
        "emoji": "🦺",
        "shot": {
          "img": "/guia/seguridad-decidir.webp",
          "w": 321,
          "h": 489,
          "marks": [
            {
              "n": 1,
              "label": "Elige: aprobar, con condiciones o detener",
              "x": 7.79,
              "y": 11.66,
              "w": 84.42,
              "h": 26.58
            },
            {
              "n": 2,
              "label": "Condiciones o motivo",
              "x": 7.79,
              "y": 57.46,
              "w": 84.42,
              "h": 11.86
            },
            {
              "n": 3,
              "label": "Guarda",
              "x": 7.79,
              "y": 87.53,
              "w": 44.5,
              "h": 7.36
            }
          ]
        },
        "note": "Te llega un aviso 🔔 cada vez que hay uno nuevo.",
        "href": "/seguridad?vista=aprobar"
      }
    ]
  },
  {
    "id": "coordinacion",
    "label": "Coordinación",
    "emoji": "⭐",
    "steps": [
      {
        "kind": "shot",
        "title": "Mira como otro rol",
        "emoji": "👀",
        "shot": {
          "img": "/guia/ver-como.webp",
          "w": 374,
          "h": 654,
          "marks": [
            {
              "n": 1,
              "label": "Elige el rol",
              "x": 8.82,
              "y": 8.72,
              "w": 82.35,
              "h": 21.71
            },
            {
              "n": 2,
              "label": "Elige el área",
              "x": 8.82,
              "y": 67.74,
              "w": 82.35,
              "h": 5.81
            },
            {
              "n": 3,
              "label": "«Mirar»",
              "x": 8.82,
              "y": 89.45,
              "w": 45.68,
              "h": 5.5
            }
          ]
        },
        "note": "Para ver la página como la ve cada uno. Luego sal de la vista previa.",
        "href": "/vista-previa"
      },
      {
        "kind": "shot",
        "title": "Crea cuentas",
        "emoji": "👥",
        "shot": {
          "img": "/guia/crear-cuentas.webp",
          "w": 390,
          "h": 116,
          "marks": [
            {
              "n": 1,
              "label": "«Crear cuentas»",
              "x": 6.15,
              "y": 48.28,
              "w": 41.27,
              "h": 31.03
            }
          ]
        },
        "note": "En Administración, para quien aún no tiene cuenta.",
        "href": "/admin"
      },
      {
        "kind": "shot",
        "title": "Mira el avance del equipo",
        "emoji": "📊",
        "shot": {
          "img": "/guia/panel.webp",
          "w": 390,
          "h": 844,
          "marks": [
            {
              "n": 1,
              "label": "Avance de cada área",
              "x": 18.46,
              "y": 7.82,
              "w": 72.94,
              "h": 3.79
            }
          ]
        },
        "href": "/panel"
      }
    ]
  }
];
