import api from './api';
import { Equipo } from '../models/equipo';

const base = '/equipos';

// Obtener todos los equipos
export const obtenerEquipos = async () => {
  try {
    const res = await api.get(`${base}/`);
    return res.data.data.map((e) => Equipo.fromApi(e));
  } catch (err) {
    console.error('Error al obtener equipos:', err.message);
    throw err;
  }
};

// Obtener un solo equipo por ID
export const obtenerUnEquipo = async (id) => {
  try {
    const res = await api.get(`${base}/${id}`);
    return Equipo.fromApi(res.data.data);
  } catch (err) {
    console.error(`Error al obtener el equipo ${id}:`, err.message);
    throw err;
  }
};

// Crear equipo
export const crearEquipo = async (equipo) => {
  try {
    const res = await api.post(`${base}/`, equipo);
    return Equipo.fromApi(res.data.data);
  } catch (err) {
    console.error('Error al crear equipo:', err.message);
    throw err;
  }
};

// Actualizar equipo
export const actualizarEquipo = async (id, equipo) => {
  try {
    const res = await api.put(`${base}/${id}`, equipo);
    return Equipo.fromApi(res.data.data);
  } catch (err) {
    console.error(`Error al actualizar el equipo ${id}:`, err.message);
    throw err;
  }
};

// Eliminar equipo
export const eliminarEquipo = async (id) => {
  try {
    await api.delete(`${base}/${id}`);
    return true;
  } catch (err) {
    console.error(`Error al eliminar el equipo ${id}:`, err.message);
    throw err;
  }
};