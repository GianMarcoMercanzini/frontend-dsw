import api from './api';

const base = '/torneos';

// Obtener todos los torneos
export async function obtenerTorneos() {
  const res = await api.get(`${base}/`);
  return res.data.data; // devuelve el array de torneos
}

// Obtener un torneo por ID
export async function obtenerUnTorneo(id) {
  const res = await api.get(`${base}/${id}`);
  return res.data.data;
}

// Crear un torneo (solo admins)
export async function crearTorneo(torneo) {
  const res = await api.post(`${base}/`, torneo, {
    headers: { 'Content-Type': 'application/json' },
  });
  return res.data.data;
}

export async function actualizarTorneo(id, torneo) {
  const res = await api.put(`${base}/${id}`, torneo, {
    headers: { 'Content-Type': 'application/json' },
  });
  return res.data.data;
}

// Eliminar un torneo por ID (solo admins)
export async function eliminarTorneo(id) {
  await api.delete(`${base}/${id}`);
  return true;
}