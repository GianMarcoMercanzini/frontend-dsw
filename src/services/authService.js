import api from './api';

// Funciones de autenticación
export const loginReq = async (identifier, contrasenia) => {
  try {
    const res = await api.post('/usuarios/login', { identifier, contrasenia });
    return res.data; // solo devolvemos los datos
  } catch (err) {
    throw new Error(err.message || 'Error al iniciar sesión');
  }
};

export const registerReq = async (payload) => {
  try {
    const res = await api.post('/usuarios/register', payload);
    return res.data;
  } catch (err) {
    throw new Error(err.message || 'Error al registrar usuario');
  }
};

export const logoutReq = async () => {
  try {
    const res = await api.post('/usuarios/logout', {}, { withCredentials: true });
    return res.data;
  } catch (err) {
    console.error('Error logout:', err);
    throw new Error(err.message || 'Error al cerrar sesión');
  }
};


export const meReq = async () => {
  try {
    const res = await api.get('/usuarios/ruta/protegida');
    return res.data.data || null;
  } catch {
    return null; // si no hay sesión activa
  }
};

export const obtenerUsuariosSinEquipo = async () => {
  try {
    const res = await api.get('/usuarios/sin-equipo');
    return res.data.data;
  } catch (err) {
    console.error('Error obteniendo usuarios sin equipo:', err);
    throw err;
  }
};

export const obtenerUsuariosAdmin = async () => {
  try {
    const res = await api.get('/usuarios/admin/listado');
    return res.data.data;
  } catch (error) {
    console.error('Error obteniendo listado de usuarios (admin):', error);
    throw error;
  }
};

// Eliminar usuario (solo admin)
export async function eliminarUsuario(id) {
  try {
    const res = await api.delete(`/usuarios/admin/${id}`);
    return res.data;
  } catch (error) {
    console.error('Error eliminando usuario:', error);
    throw error;
  }
}

// Obtener un usuario por id
export async function obtenerUsuario(id) {
  const res = await api.get(`/usuarios/${id}`);
  return res.data.data;
}

// Actualizar un usuario (Solo los campos que se envían)
export async function actualizarUsuario(id, datos) {
  const res = await api.patch(`/usuarios/${id}`, datos);
  return res.data.data;
}

// A FUTURO
// Implementar refresh tokens.

export default api;
