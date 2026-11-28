import api from './api';

const base = '/tipoDeTorneo';

export async function obtenerTipoTorneos() {
  try {
    const res = await api.get(`${base}/`);
    return res.data.data;
  } catch (error) {
    console.error('Error obteniendo tipos de torneo:', error);
    throw error;
  }
}

export async function obtenerUnTipoTorneo(id) {
  try {
    const res = await api.get(`${base}/${id}`);
    return res.data.data;
  } catch (error) {
    console.error(`Error obteniendo tipo torneo ${id}:`, error);
    throw error;
  }
}

export async function crearTipoTorneo(tipoTorneo) {
  try {
    const res = await api.post(`${base}/`, tipoTorneo, {
      headers: { 'Content-Type': 'application/json' },
    });
    return res.data.data;
  } catch (error) {
    console.error('Error creando tipo torneo:', error);
    throw error;
  }
}

export async function eliminarTipoTorneo(id) {
  try {
    await api.delete(`${base}/${id}`);
    return true;
  } catch (error) {
    console.error(`Error eliminando tipo torneo ${id}:`, error);
    throw error;
  }
}