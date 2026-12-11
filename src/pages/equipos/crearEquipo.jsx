import { useEffect, useState } from 'react';
import { crearEquipo } from '../../services/equipoService.js';
import { obtenerUsuariosSinEquipo } from '../../services/authService.js';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';
import './crearEquipo.css';

export default function CrearEquipo() {
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [jugadores, setJugadores] = useState([]);
  const [usuariosDisponibles, setUsuariosDisponibles] = useState([]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [confirmarCancelacion, setConfirmarCancelacion] = useState(false);

  const navigate = useNavigate();
  const { usuario } = useAuth();

  useEffect(() => {
    const fetchUsuarios = async () => {
      try {
        const res = await obtenerUsuariosSinEquipo();
        const filtrados = res.filter(u => u.id !== usuario?.id);
        setUsuariosDisponibles(filtrados);
      } catch (err) {
        setError(err.message);
      }
    };
    fetchUsuarios();
  }, [usuario?.id]);

  useEffect(() => {
    if (error || success || confirmarCancelacion) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [error, success, confirmarCancelacion]);

  const handleSeleccionarMiembro = (id) => {
    setJugadores((prev) =>
      prev.includes(id) ? prev.filter((m) => m !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setConfirmarCancelacion(false);
    setSubmitting(true);

    try {
      await crearEquipo({
        nombre,
        capitan: usuario.id,
        descripcion,
        jugadores,
      });
      setSuccess('Equipo creado exitosamente');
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
    <div className="contenedor-equipos">
      <h1>Crear nuevo equipo</h1>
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
          placeholder="Nombre del equipo"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          required
        />

        <input
          type="text"
          placeholder="Descripción"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
          required
        />

        <h3>Seleccionar miembros disponibles</h3>
        <div className="miembros-lista">
          {usuariosDisponibles.length > 0 ? (
            usuariosDisponibles.map((u) => (
              <label key={u.id} className="miembro-item">
                <input
                  type="checkbox"
                  checked={jugadores.includes(u.id)}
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
            {submitting ? 'Creando...' : 'Crear equipo'}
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