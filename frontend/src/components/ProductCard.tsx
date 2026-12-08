import { useState } from 'react'
import { Link } from 'react-router'

interface ProductCardProps {
  id: number
  name: string
  price: string
  producer: string
  image: string
  alt: string
}

export default function ProductCard({
  id,
  name,
  price,
  producer,
  image,
  alt,
}: ProductCardProps) {
  const [isFavorite, setIsFavorite] = useState(false)

  function toggleFavorite() {
    setIsFavorite((previous) => !previous)
  }

  return (
    <article className="product-card">
      <img
        src={`${import.meta.env.BASE_URL}assets/img/${image}`}
        alt={alt}
      />

      <div className="product-content">
        <h3>{name}</h3>

        <strong>{price}</strong>

        <p>{producer}</p>

        <div className="product-actions">
          <Link
            className="btn btn-primary product-button"
            to={`/producto?producto=${id}`}
          >
            Ver productos
          </Link>

          <button
            className={`favorite${isFavorite ? ' is-favorite' : ''}`}
            type="button"
            aria-label={
              isFavorite
                ? `Quitar ${name} de favoritos`
                : `Agregar ${name} a favoritos`
            }
            aria-pressed={isFavorite}
            onClick={toggleFavorite}
          >
            {isFavorite ? '♥' : '♡'}
          </button>
        </div>
      </div>
    </article>
  )
}
