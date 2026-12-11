import { useState, useEffect, useMemo, useCallback } from 'react';
import { obtenerTorneos, eliminarTorneo } from '../../services/torneoService.js';
import { inscribirUsuarioIndividual, inscribirEquipo, verificarInscripcion } from '../../services/inscripcionService.js';
import { useAuth } from '../../context/useAuth.js';
import { useNavigate } from 'react-router-dom';
import ModalEquipos from './modalEquipos.jsx';
import './Torneo.css';

function Torneos() {
  const [torneos, setTorneos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [inscripcionLoading, setInscripcionLoading] = useState(null);
  const [mostrarModalEquipos, setMostrarModalEquipos] = useState(false);
  const [torneoSeleccionado, setTorneoSeleccionado] = useState(null);
  const [estadosInscripcion, setEstadosInscripcion] = useState({});
  const [busquedaTorneo, setBusquedaTorneo] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState('');
  const [juegoFiltro, setJuegoFiltro] = useState('');
  const [avisoInscripcion, setAvisoInscripcion] = useState(null);
  const [torneoAEliminar, setTorneoAEliminar] = useState(null);

  const navigate = useNavigate();
  const { usuario } = useAuth();

  const puedeInscribirse = useCallback((torneo) => {
    if (!usuario) return false;

    const ahora = new Date();
    const inicioIns = new Date(torneo.fechaInicioIns);
    const finIns = new Date(torneo.fechaFinIns);

    return ahora >= inicioIns && ahora <= finIns && torneo.estado === 'Pendiente';
  }, [usuario]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await obtenerTorneos();
        setTorneos(data);

        if (usuario) {
          const estados = {};
          for (const torneo of data) {
            if (puedeInscribirse(torneo)) {
              try {
                const respuesta = await verificarInscripcion(torneo.id, usuario.id);
                estados[torneo.id] = respuesta.estaInscrito;
              } catch (err) {
                console.error('Error verificando inscripción:', err);
                estados[torneo.id] = false;
              }
            } else {
              estados[torneo.id] = false;
            }
          }
          setEstadosInscripcion(estados);
        }
      } catch (err) {
        setError(err.message || 'Error al cargar torneos');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [usuario, puedeInscribirse]);

  useEffect(() => {
    if (avisoInscripcion || torneoAEliminar || error) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [avisoInscripcion, torneoAEliminar, error]);

  // Obtener estados disponibles de los torneos
  const estadosDisponibles = useMemo(() => {
    return [...new Set(
      torneos.map(torneo => torneo.estado).filter(Boolean)
    )].sort((a, b) => a.localeCompare(b));
  }, [torneos]);

  const juegosDisponibles = useMemo(() => {
    const juegosMap = new Map();

    torneos.forEach(torneo => {
      if (torneo.juego?.id) {
        juegosMap.set(
          String(torneo.juego.id),
          torneo.juego.nombre
        );
      }
    });

    return Array.from(juegosMap, ([id, nombre]) => ({
      id,
      nombre
    })).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [torneos]);

  // Aplicar filtros
  const torneosFiltrados = useMemo(() => {
    const termino = busquedaTorneo.trim().toLowerCase();

    return torneos.filter(torneo => {
      const coincideNombre =
        !termino || (torneo.nombre || '').toLowerCase().includes(termino);

      const coincideJuego =
        !juegoFiltro || String(torneo.juego?.id) === juegoFiltro;

      const coincideEstado =
        !estadoFiltro || torneo.estado === estadoFiltro;

      return coincideNombre && coincideEstado && coincideJuego;
    });
  }, [torneos, busquedaTorneo, estadoFiltro, juegoFiltro]);

  const handleInscripcionIndividual = async (torneo) => {
    if (!usuario) {
      setError('Debes iniciar sesión para inscribirte');
      return;
    }

    setInscripcionLoading(torneo.id);
    setError("");
    setAvisoInscripcion(null);

    try {
      await inscribirUsuarioIndividual(torneo.id, usuario.id);
      setEstadosInscripcion(prev => ({
        ...prev,
        [torneo.id]: true
      }));
      setAvisoInscripcion({
        mensaje: `¡Inscripción individual exitosa en "${torneo.nombre}"!`,
      });
    } catch (err) {
      setError(err.message || 'Error al inscribirse');
    } finally {
      setInscripcionLoading(null);
    }
  };

  const handleInscripcionEquipo = async (torneo) => {
    if (!usuario) {
      setError('Debes iniciar sesión para inscribirte');
      return;
    }

    setTorneoSeleccionado(torneo);
    setMostrarModalEquipos(true);
  };

  const handleSeleccionarEquipo = async (equipoId) => {
    if (!torneoSeleccionado) return;

    const nombreTorneo = torneoSeleccionado.nombre;
    const torneoId = torneoSeleccionado.id;

    setInscripcionLoading(torneoId);
    setError("");
    setAvisoInscripcion(null);
    setMostrarModalEquipos(false);
    setTorneoSeleccionado(null);

    try {
      await inscribirEquipo(torneoId, equipoId);
      setEstadosInscripcion(prev => ({
        ...prev,
        [torneoId]: true
      }));
      setAvisoInscripcion({
        mensaje: `¡Equipo inscrito exitosamente en "${nombreTorneo}"!`,
      });
    } catch (err) {
      setError(err.message || 'Error al inscribir equipo');
    } finally {
      setInscripcionLoading(null);
    }
  };

  const handleInscripcion = (torneo) => {
    if (!usuario) {
      setError('Debes iniciar sesión para inscribirte');
      navigate('/login');
      return;
    }

    if (torneo.tipoDeTorneo?.esIndividual) {
      handleInscripcionIndividual(torneo);
    } else {
      handleInscripcionEquipo(torneo);
    }
  };

  const getTextoBotonInscripcion = (torneo) => {
    if (estadosInscripcion[torneo.id]) {
      return 'Ya Inscrito';
    }
    if (inscripcionLoading === torneo.id) {
      return 'Inscribiendo...';
    }
    return 'Inscribirse';
  };

  const handleActualizarTorneo = (torneoId) => {
    navigate(`/torneos/actualizar/${torneoId}`);
  };

  const handleCrearTorneo = () => {
    navigate('/torneos/crear');
  };

  const handleEliminarTorneo = (torneo) => {
    setError("");
    setAvisoInscripcion(null);
    setTorneoAEliminar(torneo);
  };

  const confirmarEliminarTorneo = async () => {
    if (!torneoAEliminar) return;

    const torneoId = torneoAEliminar.id;
    const nombreTorneo = torneoAEliminar.nombre;

    try {
      await eliminarTorneo(torneoId);
      setTorneos((prev) => prev.filter((t) => t.id !== torneoId));
      setTorneoAEliminar(null);
      setAvisoInscripcion({
        mensaje: `Torneo "${nombreTorneo}" eliminado exitosamente.`,
      });
    } catch (err) {
      setTorneoAEliminar(null);
      setError(err.message || 'Error al eliminar torneo');
    }
  };

  const esDueñoDelTorneo = (torneo) => {
    return usuario && torneo.creador?.id === usuario.id;
  };

  if (loading) {
    return (
      <div className='contenedor-torneos'>
        <h1>Lista de Torneos</h1>
        <p>Cargando torneos...</p>
      </div>
    );
  }

  return (
    <div className='contenedor-torneos'>
      <h1>Lista de Torneos</h1>
      {error && <div className="error">{error}</div>}

      {avisoInscripcion && (
        <div className="exito">
          <div>{avisoInscripcion.mensaje}</div>
          <div className="aviso-inscripcion-acciones">
            <button
              type="button"
              className="btn-aviso-verde"
              onClick={() => setAvisoInscripcion(null)}
            >
              Aceptar
            </button>
          </div>
        </div>
      )}

      {torneoAEliminar && (
        <div className="aviso-inscripcion">
          <div>
            ¿Estás seguro de que quieres eliminar el torneo &ldquo;{torneoAEliminar.nombre}&rdquo;?
          </div>
          <div className="aviso-inscripcion-acciones">
            <button
              type="button"
              className="btn-aviso-verde"
              onClick={confirmarEliminarTorneo}
            >
              Aceptar
            </button>
            <button
              type="button"
              className="btn-aviso-rojo"
              onClick={() => setTorneoAEliminar(null)}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Filtros de torneos */}
      <div className="filtros-torneos">
        <div className="campo-filtro-torneos">
          <label htmlFor="buscarTorneo">Buscar torneo</label>
          <input
            id="buscarTorneo"
            type="text"
            placeholder="Nombre del torneo..."
            value={busquedaTorneo}
            onChange={(e) => setBusquedaTorneo(e.target.value)}
          />
        </div>

        <div className="campo-filtro-torneos">
          <label htmlFor="estadoFiltro">Estado</label>
          <select
            id="estadoFiltro"
            value={estadoFiltro}
            onChange={(e) => setEstadoFiltro(e.target.value)}
          >
            <option value="">Todos los estados</option>

            {estadosDisponibles.map(estado => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </select>
        </div>

        <div className="campo-filtro-torneos">
          <label htmlFor="juegoFiltro">Juego</label>
          <select
            id="juegoFiltro"
            value={juegoFiltro}
            onChange={(e) => setJuegoFiltro(e.target.value)}
          >
            <option value="">Todos los juegos</option>

            {juegosDisponibles.map(juego => (
              <option key={juego.id} value={juego.id}>
                {juego.nombre}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn-limpiar-torneos"
          onClick={() => {
            setBusquedaTorneo('');
            setEstadoFiltro('');
            setJuegoFiltro('');
          }}
        >
          Limpiar filtros
        </button>
      </div>

      <p className="resumen-filtros-torneos">
        Mostrando {torneosFiltrados.length} de {torneos.length} torneos
      </p>

      <div className='lista-torneos'>
        {torneosFiltrados.length > 0 ? (
          torneosFiltrados.map((t) => (
            <div key={t.id} className="tarjeta-torneo">
              <div className="contenido-tarjeta">
                <h3>{t.nombre}</h3>
                <p><strong>Descripción y Reglas:</strong> {t.descripcionReglas || 'No especificado'}</p>
                <p><strong>Resultado:</strong> {t.resultado || 'Sin resultado aún'}</p>
                <p><strong>Juego:</strong> {t.juego?.nombre || 'No especificado'}</p>
                <p><strong>Tipo:</strong> {t.tipoDeTorneo?.nombre || 'No especificado'}</p>
                <p><strong>Estado:</strong> {t.estado}</p>
                <p><strong>Estado Inscripción:</strong> {t.estadoInscripcion || 'No disponible'}</p>

                {t.tipoDeTorneo?.esIndividual ? (
                  <p><strong>Jugadores Individuales:</strong> {t.cantJugadores}</p>
                ) : (
                  <>
                    <p><strong>Jugadores por Equipo:</strong> {t.cantJugadoresEquipo}</p>
                    <p><strong>Cantidad de Equipos:</strong> {t.cantEquipos}</p>
                  </>
                )}

                <p><strong>Inicio Inscripciones:</strong> {new Date(t.fechaInicioIns).toLocaleDateString()}</p>
                <p><strong>Fin Inscripciones:</strong> {new Date(t.fechaFinIns).toLocaleDateString()}</p>
                <p><strong>Inicio Torneo:</strong> {new Date(t.fechaInicio).toLocaleDateString()}</p>

                {estadosInscripcion[t.id] && (
                  <div className="inscripcion-confirmada">
                    Ya estás inscrito en este torneo
                  </div>
                )}
              </div>

              <div className="botones-tarjeta">
                {puedeInscribirse(t) && !estadosInscripcion[t.id] && (
                  <button
                    className={`btnInscribir ${inscripcionLoading === t.id ? 'loading' : ''}`}
                    onClick={() => handleInscripcion(t)}
                    disabled={inscripcionLoading === t.id}
                  >
                    {getTextoBotonInscripcion(t)}
                  </button>
                )}

                {esDueñoDelTorneo(t) && (
                  <>
                    <button
                      className='btnActualizar'
                      onClick={() => handleActualizarTorneo(t.id)}
                    >
                      Actualizar
                    </button>
                    <button
                      className='btnEliminar'
                      onClick={() => handleEliminarTorneo(t)}
                    >
                      Eliminar
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <p className='sin-resultados-torneos'>
            No se encontraron tornoes con esos filtros
          </p>
        )}

        {/* Tarjeta para Agregar Torneo (solo admin) */}
        {usuario?.rol === 'admin' && (
          <div className="tarjeta-agregar" onClick={handleCrearTorneo}>
            <button className="btnAgregarTarjeta">
              <span className="icono-agregar">+</span>
              <span className="texto-agregar">Agregar Torneo</span>
            </button>
          </div>
        )}
      </div>

      {mostrarModalEquipos && (
        <ModalEquipos
          torneo={torneoSeleccionado}
          onSeleccionarEquipo={handleSeleccionarEquipo}
          onCancelar={() => {
            setMostrarModalEquipos(false);
            setTorneoSeleccionado(null);
          }}
        />
      )}
    </div>
  );
}

export default Torneos;