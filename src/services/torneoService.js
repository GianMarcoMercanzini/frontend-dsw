import api from './api';
import { Torneo } from '../models/torneo';

const base = '/torneos';

// Obtener todos los torneos
export const obtenerTorneos = async () => {
  try {
    const res = await api.get(`${base}/`);
    return res.data.data.map((t) => Torneo.fromApi(t));
  } catch (err) {
    console.error('Error al obtener torneos:', err.message);
    throw err;
  }
};

// Obtener un torneo por ID
export const obtenerUnTorneo = async (id) => {
  try {
    const res = await api.get(`${base}/${id}`);
    return Torneo.fromApi(res.data.data);
  } catch (err) {
    console.error(`Error al obtener el torneo ${id}:`, err.message);
    throw err;
  }
};

// Crear un torneo (solo admins)
export const crearTorneo = async (torneo) => {
  try {
    const res = await api.post(`${base}/`, torneo, {
      headers: { 'Content-Type': 'application/json' },
    });
    return Torneo.fromApi(res.data.data);
  } catch (err) {
    console.error('Error al crear torneo:', err.message);
    throw err;
  }
};

// Actualizar un torneo
export const actualizarTorneo = async (id, torneo) => {
  try {
    const res = await api.put(`${base}/${id}`, torneo, {
      headers: { 'Content-Type': 'application/json' },
    });
    return Torneo.fromApi(res.data.data);
  } catch (err) {
    console.error(`Error al actualizar el torneo ${id}:`, err.message);
    throw err;
  }
};

// Eliminar un torneo por ID (solo admins)
export const eliminarTorneo = async (id) => {
  try {
    await api.delete(`${base}/${id}`);
    return true;
  } catch (err) {
    console.error(`Error al eliminar el torneo ${id}:`, err.message);
    throw err;
  }
};