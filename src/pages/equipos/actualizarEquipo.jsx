import { useEffect, useState } from 'react';
import { obtenerUnEquipo, actualizarEquipo } from '../../services/equipoService.js';
import { obtenerUsuariosSinEquipo } from '../../services/authService.js';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';
import './actualizarEquipo.css';

export default function ActualizarEquipo() {
  const { id } = useParams();
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [miembros, setMiembros] = useState([]);
  const [usuariosDisponibles, setUsuariosDisponibles] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmarCancelacion, setConfirmarCancelacion] = useState(false);

  const navigate = useNavigate();
  const { usuario } = useAuth();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const equipo = await obtenerUnEquipo(id);
        const disponibles = await obtenerUsuariosSinEquipo();
        const filtrados = disponibles.filter(u => u.id !== usuario?.id);
        setNombre(equipo.nombre || '');
        setDescripcion(equipo.descripcion || '');
        setMiembros(equipo.jugadores?.map((j) => j.id) || []);
        setUsuariosDisponibles(filtrados);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchData();
  }, [id, usuario]);

  useEffect(() => {
    if (error || success || confirmarCancelacion) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [error, success, confirmarCancelacion]);

  const handleSeleccionarMiembro = (userId) => {
    setMiembros((prev) =>
      prev.includes(userId)
        ? prev.filter((m) => m !== userId)
        : [...prev, userId]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setConfirmarCancelacion(false);
    setSubmitting(true);

    try {
      await actualizarEquipo(id, { nombre, descripcion, jugadores: miembros });
      setSuccess('Equipo actualizado exitosamente');
      setTimeout(() => {
        navigate('/equipos');
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    setError('');
    setSuccess('');
    setConfirmarCancelacion(true);
  };

  const confirmarSalir = () => {
    setConfirmarCancelacion(false);
    navigate('/equipos');
  };

  return (
    <div className="contenedor-torneos">
      <h1>Actualizar equipo</h1>
      {error && <p className="error">{error}</p>}
      {success && <p className="success">{success}</p>}

      {confirmarCancelacion && (
        <div className="aviso-cancelar-equipo">
          <div>¿Estás seguro de que quieres cancelar? Los datos no guardados se perderán.</div>
          <div className="aviso-cancelar-acciones">
            <button
              type="button"
              className="btn-aviso-aceptar"
              onClick={confirmarSalir}
            >
              Aceptar
            </button>
            <button
              type="button"
              className="btn-aviso-cancelar"
              onClick={() => setConfirmarCancelacion(false)}
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-equipo">
        <input
          type="text"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Nombre del equipo"
          required
        />

        <textarea
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          placeholder="Descripción del equipo (opcional)"
          rows={4}
        />

        <h3>Actualizar miembros</h3>
        <div className="miembros-lista">
          {usuariosDisponibles.length > 0 ? (
            usuariosDisponibles.map((u) => (
              <label key={u.id} className="miembro-item">
                <input
                  type="checkbox"
                  checked={miembros.includes(u.id)}
                  onChange={() => handleSeleccionarMiembro(u.id)}
                />
                {u.nombre}
              </label>
            ))
          ) : (
            <p>No hay usuarios disponibles.</p>
          )}
        </div>

        <div className="botones-form">
          <button className="btnCrud" type="submit" disabled={submitting}>
            {submitting ? 'Guardando...' : 'Guardar cambios'}
          </button>
          <button
            className="btnCancelar"
            type="button"
            onClick={handleCancel}
            disabled={submitting}
          >
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}