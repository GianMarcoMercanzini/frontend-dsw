// import { useEffect, useState } from "react";
// import { Link } from "react-router-dom";
// import { obtenerUsuariosAdmin, eliminarUsuario } from "../../services/authService.js";
// import "./usuariosAdmin.css";

// export default function UsuariosAdmin() {
//   const [usuarios, setUsuarios] = useState([]);
//   const [error, setError] = useState("");
//   const [errorEliminar, setErrorEliminar] = useState("");
//   const [mensajeExito, setMensajeExito] = useState("");
//   const [usuarioPendiente, setUsuarioPendiente] = useState(null);

//   const subirArriba = () => {
//     window.scrollTo({ top: 0, behavior: "smooth" });
//   };

//   const cargarUsuarios = async () => {
//     const data = await obtenerUsuariosAdmin();
//     setUsuarios(data);
//   };

//   useEffect(() => {
//     const fetchUsuarios = async () => {
//       try {
//         await cargarUsuarios();
//       } catch (err) {
//         setError(err.message || "Error al cargar usuarios");
//       }
//     };
//     fetchUsuarios();
//   }, []);

//   const ejecutarEliminacion = async (id) => {
//     setErrorEliminar("");
//     setMensajeExito("");

//     try {
//       const data = await eliminarUsuario(id);
//       await cargarUsuarios();
//       setUsuarioPendiente(null);
//       setMensajeExito(data?.message || "Usuario eliminado con éxito");
//       subirArriba();
//     } catch (err) {
//       setUsuarioPendiente(null);
//       setErrorEliminar(err.message || "Error al eliminar usuario");
//       subirArriba();
//     }
//   };

//   const handleEliminar = (usuario) => {
//     setErrorEliminar("");
//     setMensajeExito("");

//     if (usuario.equiposSinOtrosMiembros?.length > 0) {
//       setUsuarioPendiente(usuario);
//       subirArriba();
//       return;
//     }

//     setUsuarioPendiente(null);
//     const confirmDelete = window.confirm("¿Seguro que deseas eliminar este usuario?");
//     if (!confirmDelete) return;

//     ejecutarEliminacion(usuario.id);
//   };

//   const cancelarEliminacion = () => {
//     setUsuarioPendiente(null);
//   };

//   return (
//     <div className="usuarios-container">
//       <h2 className="titulo">Gestión de Usuarios</h2>

//       {usuarioPendiente && (
//         <div className="advertencia-confirmacion">
//           <p>
//             Si eliminas este usuario se eliminará el equipo{" "}
//             {usuarioPendiente.equiposSinOtrosMiembros.join(", ")} al no tener
//             integrantes
//           </p>
//           <div className="advertencia-acciones">
//             <button
//               className="btn-eliminar"
//               onClick={() => ejecutarEliminacion(usuarioPendiente.id)}
//             >
//               Confirmar
//             </button>
//             <button className="btn-cancelar" onClick={cancelarEliminacion}>
//               Cancelar
//             </button>
//           </div>
//         </div>
//       )}

//       {mensajeExito && <p className="exito">{mensajeExito}</p>}
//       {error && <p className="error">{error}</p>}
//       {errorEliminar && <p className="error">{errorEliminar}</p>}

//       {!error && (
//         <div className="usuarios-lista">
//           {usuarios.length === 0 ? (
//             <p>No hay usuarios registrados.</p>
//           ) : (
//             usuarios.map((usuario) => (
//               <div key={usuario.id} className="usuario-card">
//                 <h3>{usuario.nombre} {usuario.apellido}</h3>
//                 <p><strong>Email:</strong> {usuario.email}</p>
//                 <p><strong>Nombre de usuario:</strong> {usuario.nombreUsuario}</p>
//                 <p><strong>País:</strong> {usuario.pais}</p>
//                 <p><strong>Rol:</strong> {usuario.rol}</p>

//                 {usuario.equiposMiembro?.length > 0 && (
//                   <p>
//                     <strong>Miembro de:</strong>{" "}
//                     {usuario.equiposMiembro.join(", ")}
//                   </p>
//                 )}

//                 {usuario.equiposCapitan?.length > 0 && (
//                   <p>
//                     <strong>Capitán de:</strong>{" "}
//                     {usuario.equiposCapitan.join(", ")}
//                   </p>
//                 )}

//                 {usuario.torneosCreados?.length > 0 && (
//                   <p>
//                     <strong>Torneos creados:</strong>{" "}
//                     {usuario.torneosCreados.join(", ")}
//                   </p>
//                 )}

//                 <div className="usuario-acciones">
//                   <Link className="btn-editar" to={`/admin/usuarios/actualizar/${usuario.id}`}>
//                     Editar
//                   </Link>

//                   <button className="btn-eliminar" onClick={() => handleEliminar(usuario)}>
//                     Eliminar usuario
//                   </button>
//                 </div>
//               </div>
//             ))
//           )}
//         </div>
//       )}
//     </div>
//   );
// }
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { obtenerUsuariosAdmin, eliminarUsuario } from "../../services/authService.js";
import "./usuariosAdmin.css";

export default function UsuariosAdmin() {
  const [usuarios, setUsuarios] = useState([]);
  const [error, setError] = useState("");
  const [errorEliminar, setErrorEliminar] = useState("");
  const [mensajeExito, setMensajeExito] = useState("");
  const [usuarioPendiente, setUsuarioPendiente] = useState(null);

  const subirArriba = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cargarUsuarios = async () => {
    const data = await obtenerUsuariosAdmin();
    setUsuarios(data);
  };

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        await cargarUsuarios();
      } catch (err) {
        setError(err.message || "Error al cargar usuarios");
      }
    };
    fetchUsuarios();
  }, []);

  const ejecutarEliminacion = async (id) => {
    setErrorEliminar("");
    setMensajeExito("");

    try {
      const data = await eliminarUsuario(id);
      await cargarUsuarios();
      setUsuarioPendiente(null);
      setMensajeExito(data?.message || "Usuario eliminado con éxito");
      subirArriba();
    } catch (err) {
      setUsuarioPendiente(null);
      setErrorEliminar(err.message || "Error al eliminar usuario");
      subirArriba();
    }
  };

  const handleEliminar = (usuario) => {
    setErrorEliminar("");
    setMensajeExito("");

    const equiposSinIntegrantes = usuario.equiposSinOtrosMiembros ?? [];
    setUsuarioPendiente({
      usuario,
      equiposSinIntegrantes,
    });
    subirArriba();
  };

  const cancelarEliminacion = () => {
    setUsuarioPendiente(null);
  };

  return (
    <div className="usuarios-container">
      <h2 className="titulo">Gestión de Usuarios</h2>

      {usuarioPendiente && (
        <div className="advertencia-confirmacion">
          <p>
            {usuarioPendiente.equiposSinIntegrantes.length > 0
              ? `Si eliminas este usuario se eliminará el equipo ${usuarioPendiente.equiposSinIntegrantes.join(", ")} al no tener integrantes`
              : `¿Seguro que deseas eliminar al usuario ${usuarioPendiente.usuario.nombreUsuario}?`}
          </p>
          <div className="advertencia-acciones">
            <button
              className="btn-eliminar"
              onClick={() => ejecutarEliminacion(usuarioPendiente.usuario.id)}
            >
              Confirmar
            </button>
            <button className="btn-cancelar" onClick={cancelarEliminacion}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {mensajeExito && <p className="exito">{mensajeExito}</p>}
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

                {usuario.equiposMiembro?.length > 0 && (
                  <p>
                    <strong>Miembro de:</strong>{" "}
                    {usuario.equiposMiembro.join(", ")}
                  </p>
                )}

                {usuario.equiposCapitan?.length > 0 && (
                  <p>
                    <strong>Capitán de:</strong>{" "}
                    {usuario.equiposCapitan.join(", ")}
                  </p>
                )}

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

                  <button className="btn-eliminar" onClick={() => handleEliminar(usuario)}>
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