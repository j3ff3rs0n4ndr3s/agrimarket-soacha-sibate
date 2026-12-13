import { useEffect, useState } from 'react'
import type { CSSProperties, FormEvent } from 'react'
import { Link, useNavigate } from 'react-router'
import Header from '../components/Header'
import ConsumidorLayout from '../layouts/ConsumidorLayout'
import { useAuth } from '../hooks/useAuth'
import type { CategoriaProducto } from '../types/product'

const categorias: { valor: CategoriaProducto; nombre: string }[] = [
  { valor: 'frutas', nombre: 'Frutas' },
  { valor: 'verduras', nombre: 'Verduras y hortalizas' },
  { valor: 'tuberculos', nombre: 'Tubérculos' },
  { valor: 'granos', nombre: 'Granos' },
  { valor: 'otros', nombre: 'Otros productos' },
]

export default function CategoriasPage() {
  const { sesion } = useAuth()
  const navigate = useNavigate()
  const [texto, setTexto] = useState('')
  useEffect(() => {
    const enlace = document.createElement('link')
    enlace.rel = 'stylesheet'
    enlace.href = `${import.meta.env.BASE_URL}css/categorias-movil.css`
    document.head.appendChild(enlace)
    return () => enlace.remove()
  }, [])
  function buscar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const q = texto.trim()
    navigate(q ? `/catalogo?q=${encodeURIComponent(q)}` : '/catalogo')
  }
  const contenido = (
    <main className="consumer-main categories-main" style={{ width: 'calc(100% - 40px)', maxWidth: 1344, margin: '32px auto',
      '--ag-border': '#dce5dc', '--ag-text': '#20372a', '--ag-green': '#2e7d32', '--ag-muted': '#63746a' } as CSSProperties}>
      <section className="consumer-welcome">
        <h1>Explora por categorías</h1><p>Encuentra productos por tipo.</p>
      </section>
      <form className="categories-search" onSubmit={buscar} role="search">
        <label className="categories-search-field">
          <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>
          <input type="search" aria-label="Buscar productos" placeholder="Buscar productos" value={texto} onChange={e => setTexto(e.target.value)} />
        </label><button type="submit">Buscar</button>
      </form>
      <section className="categories-grid" aria-label="Categorías de productos">
        {categorias.map(c => <Link className="categories-tile" key={c.valor} to={`/catalogo?categoria=${c.valor}`}><strong>{c.nombre}</strong><span>Explorar</span></Link>)}
      </section>
    </main>
  )
  return sesion?.rol === 'consumidor' ? <ConsumidorLayout>{contenido}</ConsumidorLayout> : <><Header />{contenido}</>
}
