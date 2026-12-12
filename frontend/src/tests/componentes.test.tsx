
// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest'
import {
  render,
  screen,
  cleanup,
} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
  afterEach,
} from 'vitest'
import {
  MemoryRouter,
  Routes,
  Route,
} from 'react-router'

import ProductCard from '../components/ProductCard'
import ProtectedRoute from '../components/ProtectedRoute'
import LogoutButton from '../components/LogoutButton'

const { mockUseAuth } = vi.hoisted(() => ({
  mockUseAuth: vi.fn(),
}))

vi.mock('../hooks/useAuth', () => ({
  useAuth: mockUseAuth,
}))

const producto = {
  id: 1,
  name: 'Manzana roja',
  price: '$7.000',
  producer: 'Productor de prueba',
  image: 'manzana.jpg',
  alt: 'Manzanas rojas',
}

beforeEach(() => {
  vi.resetAllMocks()
})

afterEach(() => {
  cleanup()
})

describe('ProductCard - Tarjeta de producto', () => {
  it('muestra la información y el enlace del producto', () => {
    render(
      <MemoryRouter>
        <ProductCard {...producto} />
      </MemoryRouter>,
    )

    expect(
      screen.getByText('Manzana roja'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('$7.000'),
    ).toBeInTheDocument()

    expect(
      screen.getByText('Productor de prueba'),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('img', {
        name: 'Manzanas rojas',
      }),
    ).toBeInTheDocument()

    expect(
      screen.getByRole('link', {
        name: 'Ver productos',
      }),
    ).toHaveAttribute('href', '/producto?producto=1')
  })

  it('permite activar y desactivar el favorito visual', async () => {
    const user = userEvent.setup()

    render(
      <MemoryRouter>
        <ProductCard {...producto} />
      </MemoryRouter>,
    )

    const boton = screen.getByRole('button', {
      name: 'Agregar Manzana roja a favoritos',
    })

    expect(boton).toHaveAttribute('aria-pressed', 'false')

    await user.click(boton)

    expect(boton).toHaveAttribute('aria-pressed', 'true')
    expect(boton).toHaveClass('is-favorite')

    await user.click(boton)

    expect(boton).toHaveAttribute('aria-pressed', 'false')
  })
})

describe('ProtectedRoute - Protección de rutas', () => {
  it('redirige al login cuando no existe sesión', async () => {
    mockUseAuth.mockReturnValue({
      autenticado: false,
      sesion: null,
    })

    render(
      <MemoryRouter initialEntries={['/productor']}>
        <Routes>
          <Route
            path="/productor"
            element={
              <ProtectedRoute roles={['productor']}>
                <p>Panel privado</p>
              </ProtectedRoute>
            }
          />
          <Route
            path="/login"
            element={<p>Inicio de sesión</p>}
          />
        </Routes>
      </MemoryRouter>,
    )

    expect(
      await screen.findByText('Inicio de sesión'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Panel privado'),
    ).not.toBeInTheDocument()
  })

  it('permite el acceso al rol autorizado', () => {
    mockUseAuth.mockReturnValue({
      autenticado: true,
      sesion: { rol: 'productor' },
    })

    render(
      <MemoryRouter>
        <ProtectedRoute roles={['productor']}>
          <p>Panel del productor</p>
        </ProtectedRoute>
      </MemoryRouter>,
    )

    expect(
      screen.getByText('Panel del productor'),
    ).toBeInTheDocument()
  })

  it('rechaza el acceso de un rol no autorizado', async () => {
    mockUseAuth.mockReturnValue({
      autenticado: true,
      sesion: { rol: 'consumidor' },
    })

    render(
      <MemoryRouter initialEntries={['/productor']}>
        <Routes>
          <Route
            path="/productor"
            element={
              <ProtectedRoute roles={['productor']}>
                <p>Panel privado</p>
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<p>Inicio público</p>} />
        </Routes>
      </MemoryRouter>,
    )

    expect(
      await screen.findByText('Inicio público'),
    ).toBeInTheDocument()

    expect(
      screen.queryByText('Panel privado'),
    ).not.toBeInTheDocument()
  })

  it('permite acceder a una ruta compartida', () => {
    mockUseAuth.mockReturnValue({
      autenticado: true,
      sesion: { rol: 'consumidor' },
    })

    render(
      <MemoryRouter>
        <ProtectedRoute>
          <p>Mi perfil</p>
        </ProtectedRoute>
      </MemoryRouter>,
    )

    expect(
      screen.getByText('Mi perfil'),
    ).toBeInTheDocument()
  })
})

describe('LogoutButton - Cierre de sesión', () => {
  it('no muestra el botón a usuarios sin sesión', () => {
    mockUseAuth.mockReturnValue({
      autenticado: false,
      cerrarSesion: vi.fn(),
    })

    render(
      <MemoryRouter>
        <LogoutButton />
      </MemoryRouter>,
    )

    expect(
      screen.queryByRole('button', {
        name: 'Cerrar sesión',
      }),
    ).not.toBeInTheDocument()
  })

  it('cierra la sesión y redirige al login', async () => {
    const user = userEvent.setup()
    const cerrarSesion = vi.fn()

    mockUseAuth.mockReturnValue({
      autenticado: true,
      cerrarSesion,
    })

    render(
      <MemoryRouter initialEntries={['/perfil']}>
        <Routes>
          <Route
            path="/perfil"
            element={<LogoutButton />}
          />
          <Route
            path="/login"
            element={<p>Inicio de sesión</p>}
          />
        </Routes>
      </MemoryRouter>,
    )

    await user.click(
      screen.getByRole('button', {
        name: 'Cerrar sesión',
      }),
    )

    expect(cerrarSesion).toHaveBeenCalledTimes(1)

    expect(
      await screen.findByText('Inicio de sesión'),
    ).toBeInTheDocument()
  })
})
