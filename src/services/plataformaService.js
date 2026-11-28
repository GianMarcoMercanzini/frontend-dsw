import api from './api';

const base = '/plataforma';

export async function obtenerPlataformas() {
  try {
    const res = await api.get(`${base}/`);
    return res.data.data;
  } catch (error) {
    console.error('Error obteniendo plataformas:', error);
    throw error;
  }
}

export async function obtenerUnaPlataforma(id) {
  try {
    const res = await api.get(`${base}/${id}`);
    return res.data.data;
  } catch (error) {
    console.error(`Error obteniendo plataforma ${id}:`, error);
    throw error;
  }
}

export async function crearPlataforma(plataforma) {
  try {
    const res = await api.post(`${base}/`, plataforma, {
      headers: { 'Content-Type': 'application/json' },
    });
    return res.data.data;
  } catch (error) {
    console.error('Error creando plataforma:', error);
    throw error;
  }
}

export async function eliminarPlataforma(id) {
  try {
    await api.delete(`${base}/${id}`);
    return true;
  } catch (error) {
    console.error(`Error eliminando plataforma ${id}:`, error);
    throw error;
  }
}