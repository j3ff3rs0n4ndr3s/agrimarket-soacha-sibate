function guardar<T>(clave: string, valor: T): void {
  localStorage.setItem(clave, JSON.stringify(valor))
}

function obtener<T>(clave: string): T | null
function obtener<T>(clave: string, valorPorDefecto: T): T

function obtener<T>(
  clave: string,
  valorPorDefecto: T | null = null,
): T | null {
  const dato = localStorage.getItem(clave)

  if (dato === null) {
    return valorPorDefecto
  }

  try {
    return JSON.parse(dato) as T
  } catch {
    return valorPorDefecto
  }
}

function eliminar(clave: string): void {
  localStorage.removeItem(clave)
}

export const Storage = {
  guardar,
  obtener,
  eliminar,
}
