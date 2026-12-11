import { useState, useEffect, useMemo } from 'react';
import { obtenerEquipos, eliminarEquipo } from '../../services/equipoService.js';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';
import './Equipo.css';

export default function Equipos() {
  const [equipos, setEquipos] = useState([]);
  const [error, setError] = useState('');
  const [equiposAbiertos, setEquiposAbiertos] = useState(() => new Set());
  const [busquedaEquipo, setBusquedaEquipo] = useState('');
  const [capitanFiltro, setCapitanFiltro] = useState('');
  const [equipoAEliminar, setEquipoAEliminar] = useState(null);
  const [avisoEquipo, setAvisoEquipo] = useState(null);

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

  useEffect(() => {
  if (equipoAEliminar || avisoEquipo || error) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}, [equipoAEliminar, avisoEquipo, error]);

  const handleCrearEquipo = () => navigate('/equipos/crear');
  const handleActualizarEquipo = (id) => navigate(`/equipos/actualizar/${id}`);

const handleEliminarEquipo = (equipo) => {
  setError('');
  setAvisoEquipo(null);
  setEquipoAEliminar(equipo);
};

const confirmarEliminarEquipo = async () => {
  if (!equipoAEliminar) return;

  const equipoId = equipoAEliminar.id;
  const nombreEquipo = equipoAEliminar.nombre;

  try {
    await eliminarEquipo(equipoId);
    setEquipos((prev) => prev.filter((e) => e.id !== equipoId));
    setEquiposAbiertos((prev) => {
      const next = new Set(prev);
      next.delete(equipoId);
      return next;
    });
    setEquipoAEliminar(null);
    setAvisoEquipo(`Equipo "${nombreEquipo}" eliminado correctamente`);
  } catch (err) {
    setEquipoAEliminar(null);
    setError(err.message);
  }
};

  const capitanesDisponibles = useMemo(() => {
    const capitanesMap = new Map();

    equipos.forEach((equipo) => {
      if (equipo.capitan?.id) {
        capitanesMap.set(String(equipo.capitan.id), equipo.capitan.nombre);
      }
    });

    return Array.from(capitanesMap, ([id, nombre]) => ({ id, nombre })).sort((a, b) =>
      a.nombre.localeCompare(b.nombre)
    );
  }, [equipos]);

  const equiposFiltrados = useMemo(() => {
    const termino = busquedaEquipo.trim().toLowerCase();
    return equipos.filter((equipo) => {
      const coincideNombre =
        !termino || (equipo.nombre || '').toLowerCase().includes(termino);
      const coincideCapitan =
        !capitanFiltro || String(equipo.capitan?.id) === capitanFiltro;

      return coincideCapitan && coincideNombre;
    });
  }, [equipos, busquedaEquipo, capitanFiltro]);

  const handleToggleMiembros = (id) => {
    setEquiposAbiertos((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  return (
    <div className="contenedor-equipos">
      <h1>Lista de Equipos</h1>
      {error && <p className="error">{error}</p>}

      {avisoEquipo && (
  <div className="aviso-equipo">
    <div>{avisoEquipo}</div>
    <div className="aviso-equipo-acciones">
      <button
        type="button"
        className="btn-aviso-aceptar"
        onClick={() => setAvisoEquipo(null)}
      >
        Aceptar
      </button>
    </div>
  </div>
)}

{equipoAEliminar && (
  <div className="aviso-equipo">
    <div>
      ¿Seguro que deseas eliminar el equipo &ldquo;{equipoAEliminar.nombre}&rdquo;?
    </div>
    <div className="aviso-equipo-acciones">
      <button
        type="button"
        className="btn-aviso-aceptar"
        onClick={confirmarEliminarEquipo}
      >
        Aceptar
      </button>
      <button
        type="button"
        className="btn-aviso-cancelar"
        onClick={() => setEquipoAEliminar(null)}
      >
        Cancelar
      </button>
    </div>
  </div>
)}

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
            {capitanesDisponibles.map((capitan) => (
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
          equiposFiltrados.map((e) => {
            const estaAbierto = equiposAbiertos.has(e.id);

            return (
              <div
  key={e.id}
  className={`tarjeta-equipo ${estaAbierto ? 'esta-volteada' : ''}`}
>
  <div className="tarjeta-equipo-inner">
    {/* FRENTE */}
    <div className="cara-tarjeta cara-frente">
      <div className="contenido-tarjeta">
        <h3 className="titulo-equipo-subrayado">{e.nombre}</h3>
        <p><strong>Capitán:</strong> {e.capitan?.nombre || 'Sin capitán'}</p>
        <p>
          <strong>Miembros:</strong>{' '}
          {(e.jugadores?.length ?? 0) + (e.capitan ? 1 : 0)}
        </p>
        <p><strong>Descripción:</strong> {e.descripcion || 'Sin descripción'}</p>
      </div>

      <div className="botones-tarjeta">
        <button
          type="button"
          className="btnVerMiembros"
          onClick={() => handleToggleMiembros(e.id)}
        >
          Ver miembros
        </button>

        {usuario?.id === e.capitan?.id && (
          <>
            <button
              type="button"
              className="btnActualizar"
              onClick={() => handleActualizarEquipo(e.id)}
            >
              Actualizar
            </button>
            <button
              type="button"
              className="btnEliminar"
              onClick={() => handleEliminarEquipo(e)}
            >
              Eliminar
            </button>
          </>
        )}
      </div>
    </div>

    {/* DORSO (INTEGRANTES) */}
    <div className="cara-tarjeta cara-dorso">
      <div className="cabecera-integrantes">
        <h3>{e.nombre}</h3>
        <button
          type="button"
          className="btn-ocultar"
          onClick={() => handleToggleMiembros(e.id)}
        >
          Ocultar
        </button>
      </div>

      <h4 className="subtitulo-integrantes">Integrantes</h4>

      <ul className="lista-integrantes-tarjeta">
        {e.capitan && (
          <li>
            👑 <strong>{e.capitan.nombre}</strong> (Capitán)
          </li>
        )}
        {e.jugadores && e.jugadores.length > 0 ? (
          e.jugadores.map((jugador) => (
            <li key={jugador.id}>👤 {jugador.nombre}</li>
          ))
        ) : (
          !e.capitan && (
            <li className="sin-jugadores">No hay miembros en el equipo</li>
          )
        )}
      </ul>
    </div>
  </div>
</div>
            );
          })
        ) : (
          <p className="mensaje-vacio">
            {equipos.length === 0
              ? 'No hay equipos disponibles.'
              : 'No se encontraron equipos con esos filtros.'}
          </p>
        )}

        {usuario && (
          <div className="tarjeta-equipo-agregar" onClick={handleCrearEquipo}>
            <button type="button" className="btnAgregarTarjeta">
              <span className="icono-agregar">+</span>
              <span className="texto-agregar">Agregar Equipo</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}