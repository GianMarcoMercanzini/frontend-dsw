import api from './api';

const base = '/juego';


export async function obtenerJuegos() {
  try {
    const res = await api.get(`${base}/`);
    return res.data.data;
  } catch (error) {
    console.error('Error obteniendo juegos:', error);
    throw error;
  }
}


export async function obtenerJuegoPorId(id) {
  try {
    const res = await api.get(`${base}/${id}`);
    return res.data.data;
  } catch (error) {
    console.error('Error obteniendo juego:', error);
    throw error;
  }
}


export async function crearJuego(juego) {
  try {
    const res = await api.post(`${base}/`, juego, {
      headers: { 'Content-Type': 'application/json' },
    });
    return res.data.data;
  } catch (error) {
    console.error('Error creando juego:', error);
    throw error;
  }
}


export async function eliminarJuego(id) {
  try {
    await api.delete(`${base}/${id}`);
    return true;
  } catch (error) {
    console.error(`Error eliminando juego ${id}:`, error);
    throw error;
  }
}


// Maneja la actualización completa de un juego y tambien parcial
export async function actualizarJuegoCompleto(id, juego) {
  try {
    console.log('Enviando actualización:', { id, juego });
    
    const datosParaEnviar = {
      nombre: juego.nombre,
      descripcion: juego.descripcion,
      tipoDeJuego: juego.tipoDeJuego,
      plataformas: juego.plataformas
    };
    
    console.log('Datos estructurados:', datosParaEnviar);
    
    const res = await api.put(`${base}/${id}`, datosParaEnviar, {
      headers: { 'Content-Type': 'application/json' },
    });
    
    console.log('Juego actualizado:', res.data);
    return res.data.data;
  } catch (error) {
    console.error('Error actualizando juego:', error);
    
    if (error.response) {
      console.error('Respuesta del error:', error.response.data);
      console.error('Status del error:', error.response.status);
    }
    
    throw error;
  }
}


export async function obtenerJuegoConTorneos(id) {
  try {
    const res = await api.get(`${base}/${id}/torneos`);
    return res.data.data;
  } catch (error) {
    console.error('Error obteniendo juego con torneos:', error);
    throw error;
  }
}


export async function obtenerTorneosActivosPorJuego(juegoId) {
  try {
    const res = await api.get(`${base}/${juegoId}/torneos/activos`);
    return res.data.data;
  } catch (error) {
    console.error('Error obteniendo torneos activos:', error);
    throw error;
  }
}


export async function obtenerTorneosFinalizadosPorJuego(juegoId) {
  try {
    const res = await api.get(`${base}/${juegoId}/torneos/finalizados`);
    return res.data.data;
  } catch (error) {
    console.error('Error obteniendo torneos finalizados:', error);
    throw error;
  }
}