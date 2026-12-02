import { useState, useEffect, useMemo } from 'react';
import { obtenerEquipos, eliminarEquipo } from '../../services/equipoService.js';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';
import './Equipo.css';

export default function Equipos() {
  const [equipos, setEquipos] = useState([]);
  const [error, setError] = useState('');
  const [equipoSeleccionado, setEquipoSeleccionado] = useState(null);
  const [busquedaEquipo, setBusquedaEquipo] = useState('');
  const [capitanFiltro, setCapitanFiltro] = useState('');

  const navigate = useNavigate();
  const { usuario } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await obtenerEquipos();
        setEquipos(data);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchData();
  }, []);

  const handleCrearEquipo = () => navigate('/equipos/crear');
  const handleActualizarEquipo = (id) => navigate(`/equipos/actualizar/${id}`);

  const handleEliminarEquipo = async (id) => {
    if (window.confirm('¿Seguro que deseas eliminar este equipo?')) {
      setError('');
      try {
        await eliminarEquipo(id);
        setEquipos((prev) => prev.filter((e) => e.id !== id));
      } catch (err) {
        setError(err.message);
      }
    }
  };

  //obtener capitanes
  const capitanesDisponibles = useMemo(() => {
    const capitanesMap = new Map();

    equipos.forEach(equipo => {
      if (equipo.capitan?.id) {
        capitanesMap.set(
          String(equipo.capitan.id),
          equipo.capitan.nombre
        );
      }
    });

    return Array.from(capitanesMap, ([id, nombre]) => ({
      id,
      nombre
    })).sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [equipos]);

  //aplicar filtros
  const equiposFiltrados = useMemo(() => {
    const termino = busquedaEquipo.trim().toLowerCase();
    return equipos.filter(equipo => {

      //coincide nombre
      const coincideNombre =
        !termino || (equipo.nombre || '').toLowerCase().includes(termino);

      //coincide capitan
      const coincideCapitan =
        !capitanFiltro || String(equipo.capitan?.id) === capitanFiltro;

      return coincideCapitan && coincideNombre;
    });
  }, [equipos, busquedaEquipo, capitanFiltro])

  const handleMostrarMiembros = (equipo) => {
    setEquipoSeleccionado((prev) =>
      prev?.id === equipo.id ? null : equipo
    );
  };

  return (
    <div className="contenedor-equipos">
      <h1>Lista de Equipos</h1>
      {error && <p className="error">{error}</p>}

      {/* Filtros de equipos */}
      <div className="filtros-equipos">

        <div className="campo-filtro-equipos">
          <label htmlFor="buscarEquipo">Buscar equipo</label>

          <input
            id="buscarEquipo"
            type="text"
            placeholder="Nombre del equipo..."
            value={busquedaEquipo}
            onChange={(e) => setBusquedaEquipo(e.target.value)}
          />
        </div>

        <div className="campo-filtro-equipos">
          <label htmlFor="capitanFiltro">Capitán</label>

          <select
            id="capitanFiltro"
            value={capitanFiltro}
            onChange={(e) => setCapitanFiltro(e.target.value)}
          >
            <option value="">Todos los capitanes</option>

            {capitanesDisponibles.map(capitan => (
              <option key={capitan.id} value={capitan.id}>
                {capitan.nombre}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          className="btn-limpiar-equipos"
          onClick={() => {
            setBusquedaEquipo('');
            setCapitanFiltro('');
          }}
        >
          Limpiar filtros
        </button>

      </div>

      <p className="resumen-filtros-equipos">
        Mostrando {equiposFiltrados.length} de {equipos.length} equipos
      </p>

      <div className="lista-equipos">
        {equiposFiltrados.length > 0 ? (
          equiposFiltrados.map((e) => (
            <div key={e.id} className="tarjeta-equipo">
              <div className="contenido-tarjeta">
                <h3>{e.nombre}</h3>
                <p><strong>Capitán:</strong> {e.capitan?.nombre || 'Sin capitán'}</p>
                <p><strong>Miembros:</strong> {e.jugadores?.length + 1 || 1}</p>
                <p><strong>Descripción:</strong> {e.descripcion || 'Sin descripción'}</p>

                {equipoSeleccionado?.id === e.id && (
                  <div className="miembros-lista">
                    <h4>Miembros del equipo:</h4>
                    <ul>
                      <li>👑 {e.capitan?.nombre} (Capitán)</li>
                      {e.jugadores && e.jugadores.length > 0 ? (
                        e.jugadores.map((jugador) => (
                          <li key={jugador.id}>👤 {jugador.nombre}</li>
                        ))
                      ) : (
                        <li>No hay otros miembros en el equipo</li>
                      )}
                    </ul>
                  </div>
                )}
              </div>

              <div className="botones-tarjeta">
                <button
                  className="btnVerMiembros"
                  onClick={() => handleMostrarMiembros(e)}
                >
                  {equipoSeleccionado?.id === e.id
                    ? 'Ocultar miembros'
                    : 'Ver miembros'}
                </button>

                {usuario?.id === e.capitan?.id && (
                  <>
                    <button
                      className="btnActualizar"
                      onClick={() => handleActualizarEquipo(e.id)}
                    >
                      Actualizar
                    </button>
                    <button
                      className="btnEliminar"
                      onClick={() => handleEliminarEquipo(e.id)}
                    >
                      Eliminar
                    </button>
                  </>
                )}
              </div>
            </div>
          ))
        ) : (
          <p>
            {equipos.length === 0
              ? 'No hay equipos disponibles.'
              : 'No se encontraron equipos con esos filtros.'}
          </p>
        )}

        {/*Tarjeta para Agregar Equipo */}
        {usuario && (
          <div className="tarjeta-equipo-agregar" onClick={handleCrearEquipo}>
            <button className="btnAgregarTarjeta">
              <span className="icono-agregar">+</span>
              <span className="texto-agregar">Agregar Equipo</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

}