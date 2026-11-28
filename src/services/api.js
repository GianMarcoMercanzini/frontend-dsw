import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';

//se usan cuando el backend no manda un { message }
const mensajesPorEstados = {
    400: 'Los datos enviados no son válidos.',
    401: 'Tu sesión venció o no iniciaste sesión. Iniciá sesión nuevamente.',
    403: 'No tenés permisos para realizar esta acción.',
    404: 'No se encontró lo que buscás.',
    409: 'La operación entra en conflicto con datos que ya existen.',
};

function obtenerMensajeDeError(error) {
    const respuesta = error.response;

    const mensajeBackend = respuesta?.data?.message;
    if (typeof mensajeBackend === 'string' && mensajeBackend.trim()) {
        return mensajeBackend;
    }

    if (!respuesta) {
        return 'No se pudo conectar con el servidor. Verificá tu conexión e intentá de nuevo.';
    }

    if (mensajesPorEstados[respuesta.status]) {
        return mensajesPorEstados[respuesta.status];
    }
    if (respuesta.status >= 500) {
        return 'Error del servidor. Intentá de nuevo en unos minutos.';
    }
    return `Ocurrió un error inesperado (código ${respuesta.status}).`;
}

// Instancia única de axios para toda la app
const api = axios.create({
    baseURL: API_URL,
    withCredentials: true, // Envía las cookies httpOnly automáticamente
});

// Interceptor único: deja el mensaje legible en error.message.
// Se conserva el error original de axios, así error.response sigue disponible.
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (axios.isCancel(error)) return Promise.reject(error);
        error.message = obtenerMensajeDeError(error);
        return Promise.reject(error);
    }
);

export default api;