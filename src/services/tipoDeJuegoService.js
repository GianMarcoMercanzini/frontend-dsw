import api from './api';

const base = '/tipoDeJuego';

export async function obtenerTiposDeJuego() {
  try {
    const res = await api.get(`${base}/`);
    return res.data.data;
  } catch (error) {
    console.error('Error obteniendo tipos de juego:', error);
    throw error;
  }
}