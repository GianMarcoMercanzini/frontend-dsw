import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { obtenerUsuariosAdmin, eliminarUsuario } from "../../services/authService.js";
import "./usuariosAdmin.css";

export default function UsuariosAdmin() {
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState("");
  const [errorEliminar, setErrorEliminar] = useState("");

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        const data = await obtenerUsuariosAdmin();
        setUsuarios(data);
      } catch (err) {
        setError(err.message || "Error al cargar usuarios");
      }
    };
    fetchUsuarios();
  }, []);

  const handleEliminar = async (id) => {
    const confirmDelete = window.confirm("¿Seguro que deseas eliminar este usuario?");
    if (!confirmDelete) return;
    setErrorEliminar("");
    try {
      await eliminarUsuario(id);
      setUsuarios((prev) => prev.filter((u) => u.id !== id));
    } catch (err) {
      setErrorEliminar(err.message);
    }
  };

  return (
    <div className="usuarios-container">
      <h2 className="titulo">Gestión de Usuarios</h2>
      {error && <p className="error">{error}</p>}
      {errorEliminar && <p className="error">{errorEliminar}</p>}

      {!error && (
        <div className="usuarios-lista">
          {usuarios.length === 0 ? (
            <p>No hay usuarios registrados.</p>
          ) : (
            usuarios.map((usuario) => (
              <div key={usuario.id} className="usuario-card">
                <h3>{usuario.nombre} {usuario.apellido}</h3>
                <p><strong>Email:</strong> {usuario.email}</p>
                <p><strong>Nombre de usuario:</strong> {usuario.nombreUsuario}</p>
                <p><strong>País:</strong> {usuario.pais}</p>
                <p><strong>Rol:</strong> {usuario.rol}</p>

                {/* Equipos donde participa */}
                {usuario.equiposMiembro?.length > 0 && (
                  <p>
                    <strong>Miembro de:</strong>{" "}
                    {usuario.equiposMiembro.join(", ")}
                  </p>
                )}

                {/* Equipos donde es capitán */}
                {usuario.equiposCapitan?.length > 0 && (
                  <p>
                    <strong>Capitán de:</strong>{" "}
                    {usuario.equiposCapitan.join(", ")}
                  </p>
                )}

                {/* Torneos creados */}
                {usuario.torneosCreados?.length > 0 && (
                  <p>
                    <strong>Torneos creados:</strong>{" "}
                    {usuario.torneosCreados.join(", ")}
                  </p>
                )}

                <div className="usuario-acciones">
                  <Link className="btn-editar" to={`/admin/usuarios/actualizar/${usuario.id}`}>
                    Editar
                  </Link>

                  <button className="btn-eliminar" onClick={() => handleEliminar(usuario.id)}>
                    Eliminar usuario
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
