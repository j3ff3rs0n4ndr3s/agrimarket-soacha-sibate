import { useEffect, useState } from 'react';
import { AuthService } from '../services/authService';
import type { Usuario } from '../types/auth';

export default function AdminUsersPage() {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [busqueda, setBusqueda] = useState('');

  function cargarUsuarios() {
    setUsuarios(AuthService.listarUsuariosAdmin());
  }

  useEffect(() => {
    cargarUsuarios();
  }, []);

  function cambiarEstado(usuario: Usuario) {
    const resultado = usuario.bloqueado
      ? AuthService.activarUsuario(usuario.id)
      : AuthService.bloquearUsuario(usuario.id);

    alert(resultado.mensaje);

    cargarUsuarios();
  }

  const filtrados = usuarios.filter((usuario) =>
    `${usuario.nombre} ${usuario.email}`
      .toLowerCase()
      .includes(busqueda.toLowerCase()),
  );

  return (
    <section className="admin-content">

      <h2>Gestión de usuarios</h2>

      <p>Consulta y administra las cuentas registradas.</p>

      <input
        type="search"
        placeholder="Buscar por nombre o correo..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <div className="admin-user-stats">
        <span>Total: {usuarios.length}</span>

        <span>
          Activos: {usuarios.filter(u => !u.bloqueado).length}
        </span>

        <span>
          Bloqueados: {usuarios.filter(u => u.bloqueado).length}
        </span>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Municipio</th>
              <th>Rol</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            {filtrados.map((usuario) => (
              <tr key={usuario.id}>
                <td>{usuario.nombre}</td>
                <td>{usuario.email}</td>
                <td>{usuario.municipio}</td>
                <td>{usuario.rol}</td>

                <td>
                  {usuario.bloqueado ? 'Bloqueado' : 'Activo'}
                </td>

                <td>
                  {usuario.sistema ? (
                    <span>Cuenta del sistema</span>
                  ) : (
                    <button
                      onClick={() => cambiarEstado(usuario)}
                    >
                      {usuario.bloqueado ? 'Activar' : 'Bloquear'}
                    </button>
                  )}
                </td>
              </tr>
            ))}

            {filtrados.length === 0 && (
              <tr>
                <td colSpan={6}>
                  No se encontraron usuarios.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

    </section>
  );
}