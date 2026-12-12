import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useSearchParams } from 'react-router'
import ProducerHeader from '../components/ProducerHeader'
import { ProductService } from '../services/productService'
import type { CategoriaProducto, DatosProducto, Producto } from '../types/product'

const CATEGORIAS_TEXTO: Record<string, string> = {
  frutas: 'Frutas',
  verduras: 'Verduras y hortalizas',
  tuberculos: 'Tubérculos',
  granos: 'Granos',
  otros: 'Otros productos',
}

interface BannerEstado {
  tipo: 'edit' | 'success' | 'error'
  titulo: string
  texto: string
  estado?: string
}

function placeholderImagen(nombre = 'Producto agrícola'): string {
  const texto = encodeURIComponent(nombre.slice(0, 22))
  return (
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="600">
        <rect width="100%" height="100%" fill="#eef7ef"/>
        <path d="M450 145c-80 0-150 70-150 150s70 160 150 160 150-80 150-160-70-150-150-150Z" fill="#d8ebda"/>
        <path d="M330 375c55-100 125-150 230-165-45 65-105 110-190 128 55 0 115-18 190-60-50 105-135 145-230 150Z" fill="#2e7d32"/>
        <text x="450" y="525" text-anchor="middle" font-family="Arial" font-size="34" fill="#607d8b">${texto}</text>
      </svg>`,
    )
  )
}

function procesarImagen(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('El archivo seleccionado no es una imagen.'))
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      const img = new Image()

      img.onload = () => {
        const maxW = 1000
        const maxH = 750
        const scale = Math.min(1, maxW / img.width, maxH / img.height)
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))

        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height

        const ctx = canvas.getContext('2d')
        if (!ctx) {
          reject(new Error('No fue posible procesar la imagen.'))
          return
        }

        ctx.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.84))
      }

      img.onerror = () => reject(new Error('No fue posible leer la imagen.'))
      img.src = String(reader.result || '')
    }

    reader.onerror = () => reject(new Error('No fue posible leer el archivo.'))
    reader.readAsDataURL(file)
  })
}

function FormularioProducto({ editId }: { editId: number | null }) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const estadoInicial = useMemo(() => {
    if (!editId) {
      return {
        producto: null as Producto | null,
        edicionInvalida: false,
        banner: null as BannerEstado | null,
      }
    }

    const propio = ProductService.listarMisProductos().find(
      (item) => item.id === editId,
    )

    if (!propio) {
      const existeEnCatalogo = ProductService.obtenerPorId(editId)
      return {
        producto: null,
        edicionInvalida: true,
        banner: {
          tipo: 'error' as const,
          titulo: existeEnCatalogo
            ? 'No fue posible editar el producto'
            : 'Producto no encontrado',
          texto: existeEnCatalogo
            ? 'No tienes permiso para editar este producto porque pertenece a otro productor.'
            : 'El producto que intentas editar no existe o no está disponible para tu cuenta.',
        },
      }
    }

    return {
      producto: propio,
      edicionInvalida: false,
      banner: {
        tipo: 'edit' as const,
        titulo: 'Modo edición',
        texto: 'Actualiza los datos del producto seleccionado.',
      },
    }
  }, [editId])

  const [productoEditando, setProductoEditando] = useState<Producto | null>(
    estadoInicial.producto,
  )
  const edicionInvalida = estadoInicial.edicionInvalida

  const [nombre, setNombre] = useState(estadoInicial.producto?.nombre || '')
  const [precio, setPrecio] = useState(
    estadoInicial.producto ? String(estadoInicial.producto.precio) : '',
  )
  const [disponibilidad, setDisponibilidad] = useState<'disponible' | 'agotado'>(
    estadoInicial.producto && !estadoInicial.producto.disponible ? 'agotado' : 'disponible',
  )
  const [categoria, setCategoria] = useState<CategoriaProducto | ''>(
    estadoInicial.producto?.categoria || '',
  )
  const [descripcion, setDescripcion] = useState(estadoInicial.producto?.descripcion || '')
  const [imageData, setImageData] = useState(estadoInicial.producto?.imagen || '')

  const [errorCampos, setErrorCampos] = useState(false)
  const [banner, setBanner] = useState<BannerEstado | null>(estadoInicial.banner)
  const [guardadoExitoso, setGuardadoExitoso] = useState(false)

  const manejarSeleccionImagen = async (e: ChangeEvent<HTMLInputElement>) => {
    if (edicionInvalida) return

    const file = e.target.files?.[0]
    if (!file) return

    try {
      const procesada = await procesarImagen(file)
      setImageData(procesada)
      setBanner(null)
    } catch (err) {
      setBanner({
        tipo: 'error',
        titulo: 'No fue posible cargar la fotografía',
        texto: err instanceof Error ? err.message : 'Error al procesar la imagen.',
      })
    }
  }

  const manejarEnvio = (e: FormEvent) => {
    e.preventDefault()
    if (edicionInvalida) return

    const nombreLimpio = nombre.trim()
    const precioValor = Number(precio)

    if (!nombreLimpio || !categoria || !precioValor || precioValor <= 0) {
      setErrorCampos(true)
      setBanner({
        tipo: 'error',
        titulo: 'No fue posible publicar el producto',
        texto: 'Completa nombre, categoría, precio y disponibilidad antes de continuar.',
      })
      return
    }

    setErrorCampos(false)

    const datos: DatosProducto = {
      nombre: nombreLimpio,
      precio: precioValor,
      unidad: productoEditando?.unidad || 'kg',
      categoria,
      disponible: disponibilidad === 'disponible',
      imagen: imageData || productoEditando?.imagen || placeholderImagen(nombreLimpio),
      descripcion:
        descripcion.trim() ||
        'Producto agrícola local publicado directamente por el productor.',
    }

    const resultado = productoEditando
      ? ProductService.editarProducto(productoEditando.id, datos)
      : ProductService.crearProducto(datos)

    if (!resultado.exito) {
      setBanner({
        tipo: 'error',
        titulo: 'No fue posible guardar el producto',
        texto: resultado.mensaje,
      })
      return
    }

    if (resultado.producto) {
      setProductoEditando(resultado.producto)
    }

    setGuardadoExitoso(true)
    setBanner({
      tipo: 'success',
      titulo: productoEditando
        ? 'Producto actualizado correctamente'
        : 'Producto publicado correctamente',
      texto:
        'La publicación ya está disponible dentro del catálogo y de la gestión de productos.',
      estado: 'Publicación guardada',
    })
  }

  const precioFormateado = new Intl.NumberFormat('es-CO').format(Number(precio) || 0)
  const previewTexto = `${nombre.trim() || 'Producto'} · ${
    CATEGORIAS_TEXTO[categoria] || 'Categoría'
  } · $${precioFormateado}/kg`

  const textoBoton = edicionInvalida
    ? 'Edición no disponible'
    : guardadoExitoso
      ? 'Publicación guardada'
      : productoEditando
        ? 'Guardar cambios'
        : 'Publicar producto'

  return (
    <main className="publish-shell">
      <section className="publish-heading">
        <h1>{productoEditando || edicionInvalida ? 'Editar producto' : 'Publicar nuevo producto'}</h1>
        <p>Completa la información para mostrar tu producto en el catálogo.</p>
      </section>

      {banner && (
        <div className={`publish-banner ${banner.tipo}`}>
          <div>
            <strong>{banner.titulo}</strong>
            <span>{banner.texto}</span>
          </div>
          {banner.estado && <b>{banner.estado}</b>}
        </div>
      )}

      <section className="publish-main-card">
        <form className="product-form" onSubmit={manejarEnvio} noValidate>
          <div className="photo-section">
            <label className="section-label">Fotografía</label>

            <div className="photo-upload-row">
              <button
                className="camera-box"
                type="button"
                aria-label="Seleccionar fotografía"
                disabled={edicionInvalida}
                onClick={() => fileInputRef.current?.click()}
              >
                <svg viewBox="0 0 64 64" aria-hidden="true">
                  <path d="M18 21h7l3-5h9l3 5h7a6 6 0 0 1 6 6v20a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V27a6 6 0 0 1 6-6Z"></path>
                  <circle cx="32" cy="36" r="10"></circle>
                </svg>
                {imageData && <img src={imageData} alt="Vista previa de la fotografía" />}
              </button>

              <button
                className="upload-copy"
                type="button"
                disabled={edicionInvalida}
                onClick={() => fileInputRef.current?.click()}
              >
                <strong>Subir imagen</strong>
                <span>JPG o PNG</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                disabled={edicionInvalida}
                hidden
                onChange={manejarSeleccionImagen}
              />
            </div>
          </div>

          <label htmlFor="product-name">Nombre del producto</label>
          <input
            id="product-name"
            type="text"
            placeholder="Papa criolla"
            maxLength={80}
            disabled={edicionInvalida}
            value={nombre}
            onChange={(e) => {
              setNombre(e.target.value)
              setGuardadoExitoso(false)
            }}
          />

          <div className="two-columns">
            <label>
              Precio (COP)
              <input
                id="product-price"
                type="number"
                inputMode="numeric"
                min={1}
                step={100}
                placeholder="$ 4.500"
                disabled={edicionInvalida}
                value={precio}
                onChange={(e) => {
                  setPrecio(e.target.value)
                  setGuardadoExitoso(false)
                }}
              />
            </label>

            <label>
              Disponibilidad
              <select
                id="product-availability"
                disabled={edicionInvalida}
                value={disponibilidad}
                onChange={(e) => {
                  setDisponibilidad(e.target.value as 'disponible' | 'agotado')
                  setGuardadoExitoso(false)
                }}
              >
                <option value="disponible">Disponible</option>
                <option value="agotado">Agotado</option>
              </select>
            </label>
          </div>

          <label htmlFor="product-category">Categoría</label>
          <select
            id="product-category"
            disabled={edicionInvalida}
            value={categoria}
            onChange={(e) => {
              setCategoria(e.target.value as CategoriaProducto | '')
              setGuardadoExitoso(false)
            }}
          >
            <option value="">Seleccione una categoría</option>
            <option value="frutas">Frutas</option>
            <option value="verduras">Verduras y hortalizas</option>
            <option value="tuberculos">Tubérculos</option>
            <option value="granos">Granos</option>
            <option value="otros">Otros productos</option>
          </select>

          <label htmlFor="product-description">Descripción</label>
          <textarea
            id="product-description"
            rows={3}
            maxLength={350}
            placeholder="Describe tu producto..."
            disabled={edicionInvalida}
            value={descripcion}
            onChange={(e) => {
              setDescripcion(e.target.value)
              setGuardadoExitoso(false)
            }}
          />

          {errorCampos && !edicionInvalida && (
            <div className="field-error">Hay campos obligatorios pendientes.</div>
          )}

          <button
            className={`publish-button ${guardadoExitoso ? 'success' : ''}`}
            type="submit"
            disabled={edicionInvalida}
          >
            {textoBoton}
          </button>
        </form>

        <aside className="publish-advice">
          <h2>Consejos para publicar</h2>

          <ol>
            <li>
              <b>1</b>
              <span>Usa una fotografía clara del producto.</span>
            </li>
            <li>
              <b>2</b>
              <span>Escribe un nombre fácil de reconocer.</span>
            </li>
            <li>
              <b>3</b>
              <span>Indica precio y disponibilidad reales.</span>
            </li>
            <li>
              <b>4</b>
              <span>Describe brevemente el estado y origen.</span>
            </li>
          </ol>

          <div className="preview-divider"></div>

          <h3>Vista previa</h3>
          <div className="live-preview">{previewTexto}</div>
        </aside>
      </section>
    </main>
  )
}

export default function PublicarProductoPage() {
  const [searchParams] = useSearchParams()
  const editId = Number(searchParams.get('editar')) || null

  useEffect(() => {
    const base = import.meta.env.BASE_URL
    const hojas = [
      `${base}css/publicar-producto.css`,
      `${base}css/menu-cuenta.css`,
      `${base}css/publicar-producto-movil.css`,
    ]

    const links = hojas.map((href) => {
      const link = document.createElement('link')
      link.rel = 'stylesheet'
      link.href = href
      document.head.appendChild(link)
      return link
    })

    return () => {
      links.forEach((link) => link.remove())
    }
  }, [])

  return (
    <>
      <ProducerHeader variant="publish" />
      <FormularioProducto key={editId ?? 'nuevo'} editId={editId} />
    </>
  )
}