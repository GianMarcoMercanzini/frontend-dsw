import api from './api';

const base = '/equipos';

// Obtener todos los equipos
export const obtenerEquipos = async () => {
  try {
    const res = await api.get(`${base}/`);
    return res.data.data;
  } catch (err) {
    console.error('Error al obtener equipos:', err.message);
    throw err;
  }
};

// Obtener un solo equipo por ID
export const obtenerUnEquipo = async (id) => {
  try {
    const res = await api.get(`${base}/${id}`);
    return res.data.data;
  } catch (err) {
    console.error(`Error al obtener el equipo ${id}:`, err.message);
    throw err;
  }
};

// Crear equipo
export const crearEquipo = async (equipo) => {
  try {
    const res = await api.post(`${base}/`, equipo);
    return res.data.data;
  } catch (err) {
    console.error('Error al crear equipo:', err.message);
    throw err;
  }
};

// Actualizar equipo
export const actualizarEquipo = async (id, equipo) => {
  try {
    const res = await api.put(`${base}/${id}`, equipo);
    return res.data.data;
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


