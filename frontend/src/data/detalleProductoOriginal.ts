// Datos del prototipo original, extraidos de js/detalle-producto.js.
// No contienen operaciones ni reemplazan ProductService.
export interface FotoDetalle { imagen: string; alt: string }
interface ProductorOriginal { nombreCompleto?: string; ubicacion?: string; foto?: string; genero?: string }
export const datosDetalleOriginal: {
  galerias: Partial<Record<string, FotoDetalle[]>>
  descripciones: Partial<Record<string, string>>
  productores: Partial<Record<string, ProductorOriginal>>
} = {
  "galerias": {
    "1": [
      {
        "imagen": "../assets/img/detalle/papa-criolla-cosecha.png",
        "alt": "Papa criolla recién cosechada en el cultivo"
      },
      {
        "imagen": "../assets/img/detalle/papa-criolla-canasta.png",
        "alt": "Papa criolla presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/papa-criolla-abierta.png",
        "alt": "Papa criolla abierta mostrando su interior amarillo"
      }
    ],
    "2": [
      {
        "imagen": "../assets/img/detalle/papa-pastusa-cosecha.webp",
        "alt": "Papa pastusa recién cosechada junto a la planta"
      },
      {
        "imagen": "../assets/img/detalle/papa-pastusa-canasta.webp",
        "alt": "Papa pastusa presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/papa-pastusa-abierta.webp",
        "alt": "Papa pastusa abierta mostrando su interior"
      }
    ],
    "3": [
      {
        "imagen": "../assets/img/detalle/tomate-chonto-cosecha.webp",
        "alt": "Tomate chonto maduro en la planta"
      },
      {
        "imagen": "../assets/img/detalle/tomate-chonto-canasta.webp",
        "alt": "Tomate chonto presentado en canasta"
      },
      {
        "imagen": "../assets/img/detalle/tomate-chonto-cortado.webp",
        "alt": "Tomate chonto cortado mostrando su interior"
      }
    ],
    "4": [
      {
        "imagen": "../assets/img/detalle/tomate-cherry-cosecha.webp",
        "alt": "Tomate cherry maduro en la planta"
      },
      {
        "imagen": "../assets/img/detalle/tomate-cherry-canasta.webp",
        "alt": "Tomate cherry presentado en canasta"
      },
      {
        "imagen": "../assets/img/detalle/tomate-cherry-cortado.webp",
        "alt": "Tomate cherry cortado mostrando su interior"
      }
    ],
    "5": [
      {
        "imagen": "../assets/img/detalle/zanahoria-cosecha.webp",
        "alt": "Zanahorias frescas recién cosechadas"
      },
      {
        "imagen": "../assets/img/detalle/zanahoria-canasta.webp",
        "alt": "Zanahorias presentadas en caja de madera"
      },
      {
        "imagen": "../assets/img/detalle/zanahoria-detalle.webp",
        "alt": "Detalle de zanahorias frescas con sus hojas"
      }
    ],
    "6": [
      {
        "imagen": "../assets/img/detalle/lechuga-crespa-cosecha.webp",
        "alt": "Lechuga crespa fresca en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/lechuga-crespa-canasta.webp",
        "alt": "Lechuga crespa presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/lechuga-crespa-detalle.webp",
        "alt": "Detalle de las hojas frescas de lechuga crespa"
      }
    ],
    "7": [
      {
        "imagen": "../assets/img/detalle/lechuga-batavia-cosecha.webp",
        "alt": "Lechuga batavia fresca en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/lechuga-batavia-canasta.webp",
        "alt": "Lechuga batavia presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/lechuga-batavia-detalle.webp",
        "alt": "Detalle de las hojas frescas de lechuga batavia"
      }
    ],
    "8": [
      {
        "imagen": "../assets/img/detalle/cebolla-larga-cosecha.webp",
        "alt": "Cebolla larga recién cosechada en el campo"
      },
      {
        "imagen": "../assets/img/detalle/cebolla-larga-canasta.webp",
        "alt": "Cebolla larga presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/cebolla-larga-detalle.webp",
        "alt": "Detalle de cebolla larga fresca"
      }
    ],
    "9": [
      {
        "imagen": "../assets/img/detalle/cebolla-cabezona-cosecha.webp",
        "alt": "Cebolla cabezona recién cosechada"
      },
      {
        "imagen": "../assets/img/detalle/cebolla-cabezona-canasta.webp",
        "alt": "Cebolla cabezona presentada para mercado"
      },
      {
        "imagen": "../assets/img/detalle/cebolla-cabezona-detalle.webp",
        "alt": "Cebolla cabezona cortada mostrando sus capas"
      }
    ],
    "10": [
      {
        "imagen": "../assets/img/detalle/cilantro-cosecha.webp",
        "alt": "Cilantro fresco creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/cilantro-canasta.webp",
        "alt": "Cilantro fresco presentado para mercado"
      },
      {
        "imagen": "../assets/img/detalle/cilantro-detalle.webp",
        "alt": "Detalle de hojas y tallos frescos de cilantro"
      }
    ],
    "11": [
      {
        "imagen": "../assets/img/detalle/espinaca-cosecha.webp",
        "alt": "Espinaca fresca creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/espinaca-canasta.webp",
        "alt": "Espinaca fresca presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/espinaca-detalle.webp",
        "alt": "Detalle de hojas frescas de espinaca"
      }
    ],
    "12": [
      {
        "imagen": "../assets/img/detalle/pepino-cohombro-cosecha.webp",
        "alt": "Pepino cohombro creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/pepino-cohombro-canasta.webp",
        "alt": "Pepino cohombro presentado en canasta"
      },
      {
        "imagen": "../assets/img/detalle/pepino-cohombro-detalle.webp",
        "alt": "Pepino cohombro cortado mostrando su interior"
      }
    ],
    "13": [
      {
        "imagen": "../assets/img/detalle/habichuela-cosecha.webp",
        "alt": "Habichuela fresca creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/habichuela-canasta.webp",
        "alt": "Habichuela fresca presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/habichuela-detalle.webp",
        "alt": "Detalle de habichuela fresca cortada"
      }
    ],
    "14": [
      {
        "imagen": "../assets/img/detalle/arveja-verde-cosecha.webp",
        "alt": "Arveja verde creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/arveja-verde-canasta.webp",
        "alt": "Arveja verde presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/arveja-verde-detalle.webp",
        "alt": "Vaina de arveja verde abierta mostrando los granos"
      }
    ],
    "15": [
      {
        "imagen": "../assets/img/detalle/pimenton-rojo-cosecha.webp",
        "alt": "Pimentón rojo creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/pimenton-rojo-canasta.webp",
        "alt": "Pimentón rojo presentado en canasta"
      },
      {
        "imagen": "../assets/img/detalle/pimenton-rojo-detalle.webp",
        "alt": "Pimentón rojo cortado mostrando su interior"
      }
    ],
    "16": [
      {
        "imagen": "../assets/img/detalle/remolacha-cosecha.webp",
        "alt": "Remolacha recién cosechada en el campo"
      },
      {
        "imagen": "../assets/img/detalle/remolacha-canasta.webp",
        "alt": "Remolacha presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/remolacha-detalle.webp",
        "alt": "Detalle de remolachas frescas recién cosechadas"
      }
    ],
    "17": [
      {
        "imagen": "../assets/img/detalle/repollo-cosecha.webp",
        "alt": "Repollo fresco creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/repollo-canasta.webp",
        "alt": "Repollo fresco presentado en canasta"
      },
      {
        "imagen": "../assets/img/detalle/repollo-detalle.webp",
        "alt": "Repollo cortado mostrando sus capas interiores"
      }
    ],
    "18": [
      {
        "imagen": "../assets/img/detalle/rabano-cosecha.webp",
        "alt": "Rábano fresco creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/rabano-canasta.webp",
        "alt": "Rábano fresco presentado en canasta"
      },
      {
        "imagen": "../assets/img/detalle/rabano-detalle.webp",
        "alt": "Rábano cortado mostrando su interior blanco"
      }
    ],
    "19": [
      {
        "imagen": "../assets/img/detalle/aguacate-cosecha.webp",
        "alt": "Aguacate creciendo en el árbol"
      },
      {
        "imagen": "../assets/img/detalle/aguacate-canasta.webp",
        "alt": "Aguacates frescos presentados en canasta"
      },
      {
        "imagen": "../assets/img/detalle/aguacate-detalle.webp",
        "alt": "Aguacate abierto mostrando pulpa y semilla"
      }
    ],
    "20": [
      {
        "imagen": "../assets/img/detalle/maiz-tierno-cosecha.webp",
        "alt": "Maíz tierno creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/maiz-tierno-canasta.webp",
        "alt": "Mazorca de maíz tierno presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/maiz-tierno-detalle.webp",
        "alt": "Detalle de los granos de maíz tierno"
      }
    ],
    "21": [
      {
        "imagen": "../assets/img/detalle/yuca-cosecha.webp",
        "alt": "Yuca recién cosechada en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/yuca-canasta.webp",
        "alt": "Yuca fresca presentada en canasta"
      },
      {
        "imagen": "../assets/img/detalle/yuca-detalle.webp",
        "alt": "Yuca cortada mostrando su interior blanco"
      }
    ],
    "22": [
      {
        "imagen": "../assets/img/detalle/platano-cosecha.webp",
        "alt": "Plátano creciendo en la planta"
      },
      {
        "imagen": "../assets/img/detalle/platano-canasta.webp",
        "alt": "Plátanos frescos presentados en canasta"
      },
      {
        "imagen": "../assets/img/detalle/platano-detalle.webp",
        "alt": "Plátano abierto y cortado mostrando su interior"
      }
    ],
    "23": [
      {
        "imagen": "../assets/img/detalle/fresa-cosecha.webp",
        "alt": "Fresas creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/fresa-canasta.webp",
        "alt": "Fresas frescas presentadas en canasta"
      },
      {
        "imagen": "../assets/img/detalle/fresa-detalle.webp",
        "alt": "Fresa cortada mostrando su interior"
      }
    ],
    "24": [
      {
        "imagen": "../assets/img/detalle/mora-cosecha.webp",
        "alt": "Moras creciendo en cultivo"
      },
      {
        "imagen": "../assets/img/detalle/mora-canasta.webp",
        "alt": "Moras frescas presentadas en canasta"
      },
      {
        "imagen": "../assets/img/detalle/mora-detalle.webp",
        "alt": "Detalle de moras frescas mostrando su textura"
      }
    ]
  },
  "descripciones": {
    "1": "Papa criolla fresca, cosechada localmente en Soacha y Sibaté. Ideal para preparaciones tradicionales y compra directa al productor.",
    "2": "Papa pastusa seleccionada, ideal para sopas, purés y preparaciones caseras. Producto agrícola ofrecido directamente por productores locales.",
    "3": "Tomate chonto fresco y seleccionado, ideal para ensaladas, guisos y preparaciones tradicionales.",
    "4": "Tomate cherry fresco, de sabor suave y excelente para ensaladas y preparaciones rápidas.",
    "5": "Zanahoria fresca y crocante, cultivada por productores de la región.",
    "6": "Lechuga crespa fresca, ideal para ensaladas y preparaciones saludables.",
    "7": "Lechuga batavia fresca, seleccionada y lista para consumo.",
    "8": "Cebolla larga fresca, ideal para sopas, guisos y preparaciones tradicionales colombianas.",
    "9": "Cebolla cabezona seleccionada, fresca y disponible directamente del productor.",
    "10": "Cilantro fresco en manojo, ideal para aromatizar sopas, guisos y ensaladas.",
    "11": "Espinaca fresca en manojo, cultivada localmente y lista para preparaciones saludables.",
    "12": "Pepino cohombro fresco, ideal para ensaladas y preparaciones frías.",
    "13": "Habichuela fresca y seleccionada, cosechada para venta directa.",
    "14": "Arveja verde fresca, ideal para sopas, arroces y preparaciones tradicionales.",
    "15": "Pimentón rojo fresco y carnoso, ideal para ensaladas, guisos y salteados.",
    "16": "Remolacha fresca, de color intenso y excelente para ensaladas y jugos.",
    "17": "Repollo fresco y compacto, ideal para ensaladas y preparaciones cocidas.",
    "18": "Rábano fresco en manojo, crocante y de sabor característico.",
    "19": "Aguacate fresco seleccionado, ideal para acompañar comidas y ensaladas.",
    "20": "Maíz tierno fresco, ideal para sopas, asados y preparaciones tradicionales.",
    "21": "Yuca fresca seleccionada, ideal para cocinar, freír o acompañar platos típicos.",
    "22": "Plátano fresco, ideal para preparaciones dulces o saladas.",
    "23": "Fresa fresca seleccionada, ideal para consumo directo, postres y jugos.",
    "24": "Mora fresca de la región, ideal para jugos, postres y preparaciones caseras."
  },
  "productores": {
    "Martha Rojas": {
      "nombreCompleto": "Marta Lucía Rojas",
      "ubicacion": "Sibaté, Cundinamarca",
      "foto": "../assets/img/productores/martha-rojas.webp",
      "genero": "f"
    },
    "Jorge Ramírez": {
      "nombreCompleto": "Jorge Ramírez",
      "ubicacion": "Soacha, Cundinamarca",
      "foto": "../assets/img/productores/jorge-ramirez.webp",
      "genero": "m"
    },
    "Carlos Méndez": {
      "nombreCompleto": "Carlos Méndez",
      "ubicacion": "Sibaté, Cundinamarca",
      "foto": "../assets/img/productores/carlos-mendez.webp",
      "genero": "m"
    },
    "Sandra Ruiz": {
      "nombreCompleto": "Sandra Ruiz",
      "ubicacion": "Soacha, Cundinamarca",
      "foto": "../assets/img/productores/sandra-ruiz.webp",
      "genero": "f"
    },
    "Ana Torres": {
      "nombreCompleto": "Ana Torres",
      "ubicacion": "Sibaté, Cundinamarca",
      "foto": "../assets/img/productores/ana-torres.webp",
      "genero": "f"
    },
    "Luis Pérez": {
      "nombreCompleto": "Luis Pérez",
      "ubicacion": "Soacha, Cundinamarca",
      "foto": "../assets/img/productores/luis-perez.webp",
      "genero": "m"
    },
    "Diana Vargas": {
      "nombreCompleto": "Diana Vargas",
      "ubicacion": "Sibaté, Cundinamarca",
      "foto": "../assets/img/productores/diana-vargas.webp",
      "genero": "f"
    },
    "Pedro Cárdenas": {
      "nombreCompleto": "Pedro Cárdenas",
      "ubicacion": "Soacha, Cundinamarca",
      "foto": "../assets/img/productores/pedro-cardenas.webp",
      "genero": "m"
    },
    "Gloria Sánchez": {
      "nombreCompleto": "Gloria Sánchez",
      "ubicacion": "Sibaté, Cundinamarca",
      "foto": "../assets/img/productores/gloria-sanchez.webp",
      "genero": "f"
    },
    "Hernando López": {
      "nombreCompleto": "Hernando López",
      "ubicacion": "Soacha, Cundinamarca",
      "foto": "../assets/img/productores/hernando-lopez.webp",
      "genero": "m"
    },
    "Óscar Medina": {
      "nombreCompleto": "Óscar Medina",
      "ubicacion": "Sibaté, Cundinamarca",
      "foto": "../assets/img/productores/oscar-medina.webp",
      "genero": "m"
    }
  }
}
