import { useState, useEffect } from "react";
import {
  obtenerJuegos,
  eliminarJuego,
  obtenerTorneosActivosPorJuego,
  obtenerTorneosFinalizadosPorJuego
} from "../../services/juegoService.js";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/useAuth.js";
import './Juegos.css';

function Juegos() {
  const [juegos, setJuegos] = useState([]);
  const [juegosConTorneos, setJuegosConTorneos] = useState({}); // Objeto para almacenar torneos por juego
  const [loading, setLoading] = useState({}); // Loading por juego individual
  const [error, setError] = useState("");
  const [juegoAEliminar, setJuegoAEliminar] = useState(null);
  const [avisoJuego, setAvisoJuego] = useState(null);

  const navigate = useNavigate();
  const { usuario } = useAuth();

  useEffect(() => {

    const fetchData = async () => {
      try {
        const data = await obtenerJuegos();
        setJuegos(data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
  if (juegoAEliminar || avisoJuego || error) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}, [juegoAEliminar, avisoJuego, error]);

  const toggleTorneosDeJuego = async (juegoId) => {
    // Si ya está mostrando torneos, los oculta
    if (juegosConTorneos[juegoId]) {
      setJuegosConTorneos(prev => {
        const nuevoEstado = { ...prev };
        delete nuevoEstado[juegoId];
        return nuevoEstado;
      });
      return;
    }

    // Si no está mostrando torneos, los carga
    setLoading(prev => ({ ...prev, [juegoId]: true }));
    try {
      const [activos, finalizados] = await Promise.all([
        obtenerTorneosActivosPorJuego(juegoId),
        obtenerTorneosFinalizadosPorJuego(juegoId)
      ]);

      setJuegosConTorneos(prev => ({
        ...prev,
        [juegoId]: {
          activos,
          finalizados
        }
      }));
    } catch (err) {
      setError(`Error al cargar torneos del juego: ${err.message}`);
    } finally {
      setLoading(prev => {
        const nuevoLoading = { ...prev };
        delete nuevoLoading[juegoId];
        return nuevoLoading;
      });
    }
  };

  const handleAgregarJuego = () => {
    navigate('/juegos/crear');
  };

  const handleActualizarJuego = (juegoId) => {
    navigate(`/juegos/actualizar/${juegoId}`);
  };

const handleEliminarJuego = (juego) => {
  setError("");
  setAvisoJuego(null);
  setJuegoAEliminar(juego);
};

const confirmarEliminarJuego = async () => {
  if (!juegoAEliminar) return;

  const juegoId = juegoAEliminar.id;
  const nombreJuego = juegoAEliminar.nombre;

  try {
    await eliminarJuego(juegoId);
    setJuegos(prev => prev.filter(j => j.id !== juegoId));
    setJuegosConTorneos(prev => {
      const nuevoEstado = { ...prev };
      delete nuevoEstado[juegoId];
      return nuevoEstado;
    });
    setJuegoAEliminar(null);
    setAvisoJuego(`Juego "${nombreJuego}" eliminado correctamente`);
  } catch (err) {
    setJuegoAEliminar(null);
    setError(err.message);
  }
};

  const esAdmin = usuario?.rol === 'admin';

  return (
    <div className="contenedor-juegos">
      <h1>Gestión de Juegos</h1>
      {error && <p className="error">{error}</p>}

      {avisoJuego && (
  <div className="aviso-juego">
    <div>{avisoJuego}</div>
    <div className="aviso-juego-acciones">
      <button
        type="button"
        className="btn-aviso-aceptar"
        onClick={() => setAvisoJuego(null)}
      >
        Aceptar
      </button>
    </div>
  </div>
)}

{juegoAEliminar && (
  <div className="aviso-juego">
    <div>
      ¿Estás seguro de que quieres eliminar el juego &ldquo;{juegoAEliminar.nombre}&rdquo;?
    </div>
    <div className="aviso-juego-acciones">
      <button
        type="button"
        className="btn-aviso-aceptar"
        onClick={confirmarEliminarJuego}
      >
        Aceptar
      </button>
      <button
        type="button"
        className="btn-aviso-cancelar"
        onClick={() => setJuegoAEliminar(null)}
      >
        Cancelar
      </button>
    </div>
  </div>
)}

      <div className="lista-juegos">
        {juegos.length > 0 ? (
          juegos.map((j) => (
            <div key={j.id} className="tarjeta-juego">
              <div className="contenido-tarjeta">
                <h3>{j.nombre}</h3>
                <p><strong>Descripción:</strong> {j.descripcion}</p>
                <p><strong>Tipo:</strong> {j.tipoDeJuego?.nombre || 'No especificado'}</p>
                <p><strong>Plataformas:</strong> {j.plataformas?.map(p => p.nombre).join(', ') || 'No especificado'}</p>

                {/* Botón para ver/ocultar torneos */}
                <button
                  className="btnVerTorneos"
                  onClick={() => toggleTorneosDeJuego(j.id)}
                  disabled={loading[j.id]}
                >
                  {loading[j.id]
                    ? 'Cargando...'
                    : juegosConTorneos[j.id]
                      ? 'Ocultar Torneos'
                      : 'Ver Torneos'
                  }
                </button>

                {/* Mostrar torneos si este juego está expandido */}
                {juegosConTorneos[j.id] && (
                  <div className="torneos-info">
                    <div className="torneos-activos">
                      <h4>Torneos Activos: {juegosConTorneos[j.id].activos.length}</h4>
                      {juegosConTorneos[j.id].activos.length > 0 ? (
                        <ul>
                          {juegosConTorneos[j.id].activos.map(torneo => (
                            <li key={torneo.id}>
                              <strong>{torneo.nombre}</strong> - {torneo.plataforma?.nombre}
                              (Hasta: {new Date(torneo.fechaFin).toLocaleDateString()})
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p>No hay torneos activos</p>
                      )}
                    </div>

                    <div className="torneos-finalizados">
                      <h4>Torneos Finalizados: {juegosConTorneos[j.id].finalizados.length}</h4>
                      {juegosConTorneos[j.id].finalizados.length > 0 ? (
                        <ul>
                          {juegosConTorneos[j.id].finalizados.slice(0, 3).map(torneo => (
                            <li key={torneo.id}>
                              <strong>{torneo.nombre}</strong> - {torneo.plataforma?.nombre}
                              {torneo.resultado && ` - Resultado: ${torneo.resultado}`}
                            </li>
                          ))}
                          {juegosConTorneos[j.id].finalizados.length > 3 && (
                            <p>... y {juegosConTorneos[j.id].finalizados.length - 3} más</p>
                          )}
                        </ul>
                      ) : (
                        <p>No hay torneos finalizados</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Solo los administradores pueden modificar juegos */}
              {esAdmin && (
                <div className="botones-tarjeta">
                  <button
                    className="btnCrud"
                    onClick={() => handleActualizarJuego(j.id)}
                  >
                    Actualizar
                  </button>
                  <button
                    className="btnEliminar"
                    onClick={() => handleEliminarJuego(j)}
                  >
                    Eliminar
                  </button>
                </div>
              )}
            </div>
          ))
        ) : (
          <p>No hay juegos disponibles.</p>
        )}

        {/* Tarjeta para Agregar juegos */}
        {usuario?.rol === 'admin' && (
          <div className="tarjeta-agregar" onClick={handleAgregarJuego}>
            <button className="btnAgregarTarjeta">
              <div className="icono-agregar">+</div>
              <div className="texto-agregar">Agregar Juego</div>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default Juegos;