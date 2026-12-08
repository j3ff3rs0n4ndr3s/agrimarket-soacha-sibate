import { Link } from 'react-router'
import ProductCard from './ProductCard'

const featuredProducts = [
  {
    id: 1,
    name: 'Papa criolla',
    price: '$4.500/kg',
    producer: 'Productora: Marta Rojas',
    image: 'papa-criolla.jpg',
    alt: 'Papa criolla fresca',
  },
  {
    id: 3,
    name: 'Tomate',
    price: '$5.000/kg',
    producer: 'Productor: Carlos Méndez',
    image: 'tomate.jpg',
    alt: 'Tomates frescos',
  },
  {
    id: 5,
    name: 'Zanahoria',
    price: '$3.800/kg',
    producer: 'Productora: Ana Torres',
    image: 'zanahoria.jpg',
    alt: 'Zanahorias frescas',
  },
  {
    id: 6,
    name: 'Lechuga',
    price: '$2.500/und',
    producer: 'Productor: Luis Pérez',
    image: 'lechuga.jpg',
    alt: 'Lechuga fresca',
  },
]

export default function FeaturedProducts() {
  return (
    <section
      className="featured-products"
      aria-labelledby="featured-title"
    >
      <div className="section-heading">
        <h2 id="featured-title">
          Productos destacados
        </h2>

        <Link to="/catalogo">
          Ver todos <span aria-hidden="true">→</span>
        </Link>
      </div>

      <div className="product-grid">
        {featuredProducts.map((product) => (
          <ProductCard
            key={product.id}
            {...product}
          />
        ))}
      </div>
    </section>
  )
}
