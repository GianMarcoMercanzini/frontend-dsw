import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../context/useAuth.js';
import { obtenerUsuario, actualizarUsuario } from '../../services/authService.js';
import { PAISES } from '../../constants/paises.js';
import './actualizarPerfil.css';

const campos = ['nombre', 'apellido', 'email', 'nombreUsuario', 'pais'];
const emailFormato = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const minContra = 8;

function validar(f, pedirActual) {
	const e = {};
	if (f.nombre.trim().length < 3) e.nombre = 'El nombre debe tener al menos 3 caracteres.';
	if (f.apellido.trim().length < 4) e.apellido = 'El apellido debe tener al menos 4 caracteres.';
	if (!emailFormato.test(f.email.trim())) e.email = 'El formato del email es inválido.';
	if (f.nombreUsuario.trim().length < 6) {
		e.nombreUsuario = 'El nombre de usuario debe tener al menos 6 caracteres.';
	}
	if (f.pais.trim().length < 4) e.pais = 'Seleccioná un país.';
	if (f.contrasenia || f.confirmar) {
		if (pedirActual && !f.contraseniaActual) {
			e.contraseniaActual = 'Ingresá tu contraseña actual.';
		}
		if (f.contrasenia.length < minContra) {
			e.contrasenia = `La contraseña debe tener al menos ${minContra} caracteres.`;
		}
		if (f.contrasenia !== f.confirmar) e.confirmar = 'Las contraseñas no coinciden.';
	}
	return e;
}

// Solo se envía lo que cambió (el backend exige al menos un campo)
function calcularCambios(form, original) {
	const cambios = {};
	for (const campo of campos) {
		if (form[campo].trim() !== original[campo]) cambios[campo] = form[campo].trim();
	}
	if (form.contrasenia) cambios.contrasenia = form.contrasenia;
	return cambios;
}

function extraerDatos(origen) {
	const datos = {};
	for (const campo of campos) {
		if (typeof origen?.[campo] === 'string') datos[campo] = origen[campo];
	}
	return datos;
}

function armarError(err) {
	const sesionVencida = err?.response?.status === 401;
	return {
		sesionVencida,
		mensaje: sesionVencida
			? 'Tu sesión venció. Iniciá sesión nuevamente para continuar.'
			: err?.response?.data?.message || err?.message || 'Ocurrió un error inesperado.',
		errores: Array.isArray(err?.errores) ? err.errores : [],
	};
}

// Según el mensaje del backend, se marca el campo correspondiente
function campoDelError(mensaje) {
	if (/contrase(ñ|n)a actual/i.test(mensaje)) {
		return { contraseniaActual: 'Revisá que sea tu contraseña actual.' };
	}
	if (/email/i.test(mensaje)) return { email: 'Probá con otro email.' };
	if (/nombre de usuario/i.test(mensaje)) {
		return { nombreUsuario: 'Probá con otro nombre de usuario.' };
	}
	return {};
}

function Campo({ nombre, etiqueta, error, ayuda, opciones, tipo = 'text', className = '', ...resto }) {
	const id = `perfil-${nombre}`;
	const describedBy = error ? `${id}-error` : ayuda ? `${id}-ayuda` : undefined;
	const props = {
		id,
		name: nombre,
		'aria-invalid': error ? 'true' : undefined,
		'aria-describedby': describedBy,
		...resto,
	};

	return (
		<div className={`perfil-campo ${className}`.trim()}>
			<label htmlFor={id}>{etiqueta}</label>
			{opciones ? (
				<select {...props}>
					<option value="">Seleccioná un país</option>
					{opciones.map((opcion) => (
						<option key={opcion} value={opcion}>
							{opcion}
						</option>
					))}
				</select>
			) : (
				<input type={tipo} {...props} />
			)}
			{error ? (
				<small id={`${id}-error`} className="perfil-campo-error">
					{error}
				</small>
			) : (
				ayuda && (
					<small id={`${id}-ayuda`} className="perfil-campo-ayuda">
						{ayuda}
					</small>
				)
			)}
		</div>
	);
}

function Aviso({ tipo, aviso, onIniciarSesion }) {
	return (
		<div
			className={`perfil-aviso perfil-aviso-${tipo}`}
			role={tipo === 'error' ? 'alert' : 'status'}
		>
			<p>{aviso.mensaje}</p>
			{aviso.errores?.length > 0 && (
				<ul>
					{aviso.errores.map((item) => (
						<li key={item}>{item}</li>
					))}
				</ul>
			)}
			{aviso.sesionVencida && (
				<button type="button" className="perfil-btn perfil-btn-secundario" onClick={onIniciarSesion}>
					Ir a iniciar sesión
				</button>
			)}
		</div>
	);
}

const FORM_VACIO = {
	nombre: '',
	apellido: '',
	email: '',
	nombreUsuario: '',
	pais: '',
	contraseniaActual: '',
	contrasenia: '',
	confirmar: '',
};

// Se usa en dos rutas:
//  - /perfil                        -> cada usuario edita su propio perfil
//  - /admin/usuarios/actualizar/:id -> un admin edita a cualquier usuario
export default function ActualizarPerfil() {
	const { id: idParam } = useParams();
	const { usuario, setUsuario } = useAuth();
	const navigate = useNavigate();

	const modoAdmin = Boolean(idParam);
	const idObjetivo = modoAdmin ? idParam : usuario?.id;
	const idValido = !modoAdmin || /^\d+$/.test(idParam);
	const esPerfilPropio = Number(idObjetivo) === usuario?.id;

	const [original, setOriginal] = useState(null);
	const [form, setForm] = useState(FORM_VACIO);
	const [erroresCampo, setErroresCampo] = useState({});
	const [cargando, setCargando] = useState(true);
	const [guardando, setGuardando] = useState(false);
	const [errorCarga, setErrorCarga] = useState(null);
	const [errorGuardado, setErrorGuardado] = useState(null);
	const [exito, setExito] = useState('');
	const [verContrasenias, setVerContrasenias] = useState(false);
	const [confirmarDescarte, setConfirmarDescarte] = useState(false);
	const avisoRef = useRef(null);

	const destinoSalida = modoAdmin ? '/admin/usuarios' : '/admin';
	const mensajeDescartar = modoAdmin
		? '¿deseas descartar los cambios realizados y volver a la pantalla de usuarios?'
		: '¿deseas descartar los cambios realizados y volver?';

	useEffect(() => {
		if (!usuario) return;
		if (modoAdmin && !esPerfilPropio && usuario.rol !== 'admin') {
			navigate('/perfil', { replace: true });
		}
	}, [usuario, modoAdmin, esPerfilPropio, navigate]);

	// Los datos se piden siempre al backend: el usuario del contexto, si viene del login,
	// no trae apellido ni país
	useEffect(() => {
		if (!idObjetivo) return;
		let cancelado = false;

		(async () => {
			setCargando(true);
			setErrorCarga(null);
			if (!idValido) {
				setErrorCarga({ mensaje: 'El identificador de usuario no es válido.', errores: [] });
				setCargando(false);
				return;
			}
			try {
				const datos = await obtenerUsuario(idObjetivo);
				if (cancelado) return;
				const base = {
					nombre: datos.nombre ?? '',
					apellido: datos.apellido ?? '',
					email: datos.email ?? '',
					nombreUsuario: datos.nombreUsuario ?? '',
					pais: datos.pais ?? '',
				};
				setOriginal(base);
				setForm({ ...FORM_VACIO, ...base });
			} catch (err) {
				if (!cancelado) setErrorCarga(armarError(err));
			} finally {
				if (!cancelado) setCargando(false);
			}
		})();

		return () => {
			cancelado = true;
		};
	}, [idObjetivo, idValido]);

	useEffect(() => {
		if (confirmarDescarte || exito || errorGuardado) {
			window.scrollTo({ top: 0, behavior: 'smooth' });
			avisoRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
		}
	}, [confirmarDescarte, exito, errorGuardado]);

	const cambios = useMemo(() => (original ? calcularCambios(form, original) : {}), [form, original]);
	const hayCambios = Object.keys(cambios).length > 0;

	const paises = useMemo(() => {
		// Si el país guardado no está en la lista, se agrega para no perderlo
		if (original?.pais && !PAISES.includes(original.pais)) return [original.pais, ...PAISES];
		return PAISES;
	}, [original]);

	const handleChange = (e) => {
		const { name, value } = e.target;
		setForm((prev) => ({ ...prev, [name]: value }));
		setExito('');
		setErrorGuardado(null);
		setErroresCampo((prev) => {
			if (!prev[name]) return prev;
			const { [name]: _quitado, ...resto } = prev;
			return resto;
		});
	};

	const handleDescartar = () => {
		setErrorGuardado(null);
		setExito('');
		setConfirmarDescarte(true);
	};

	const confirmarDescartarCambios = () => {
		setConfirmarDescarte(false);
		if (original) {
			setForm({ ...FORM_VACIO, ...original });
		}
		setErroresCampo({});
		navigate(destinoSalida);
	};

	const handleIniciarSesion = () => {
		setUsuario(null);
		navigate('/login', { replace: true });
	};

	const enfocarCampo = (nombre) => document.getElementById(`perfil-${nombre}`)?.focus();

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (guardando || !hayCambios) return;

		setExito('');
		setErrorGuardado(null);
		setConfirmarDescarte(false);

		const errores = validar(form, esPerfilPropio);
		setErroresCampo(errores);
		const primerError = Object.keys(errores)[0];
		if (primerError) {
			enfocarCampo(primerError);
			return;
		}

		setGuardando(true);
		try {
			// La contraseña actual solo se envía (y se exige) al cambiar la propia contraseña
			const payload = { ...cambios };
			if (cambios.contrasenia && esPerfilPropio) payload.contraseniaActual = form.contraseniaActual;

			const actualizado = await actualizarUsuario(idObjetivo, payload);

			const { contrasenia, ...cambiosSinContrasenia } = cambios;
			const nuevos = { ...original, ...cambiosSinContrasenia, ...extraerDatos(actualizado) };
			setOriginal(nuevos);
			setForm({ ...FORM_VACIO, ...nuevos });
			setVerContrasenias(false);

			// Si se editó el propio usuario, se actualiza el contexto (navbar, etc.) sin recargar
			if (esPerfilPropio) {
				setUsuario((prev) => (prev ? { ...prev, ...nuevos } : prev));
			}

			setExito(
				contrasenia
					? 'Cambios guardados. La contraseña también fue actualizada.'
					: 'Cambios guardados correctamente.'
			);

			setTimeout(() => {
				navigate(destinoSalida);
			}, 1500);
		} catch (err) {
			const aviso = armarError(err);
			setErrorGuardado(aviso);
			const delError = campoDelError(aviso.mensaje);
			setErroresCampo(delError);
			const campo = Object.keys(delError)[0];
			if (campo) enfocarCampo(campo);
		} finally {
			setGuardando(false);
		}
	};

	if (!idObjetivo) return null;

	const titulo = modoAdmin && !esPerfilPropio ? 'Editar usuario' : 'Actualizar perfil';

	return (
		<section className="perfil-pagina">
			<h1 className="perfil-titulo">{titulo}</h1>
			<p className="perfil-subtitulo">
				{original && modoAdmin && !esPerfilPropio
					? `Estás editando a ${original.nombre} ${original.apellido} (@${original.nombreUsuario}).`
					: 'Modificá tus datos y guardá los cambios.'}
			</p>

			<div ref={avisoRef}>
				{confirmarDescarte && (
					<div className="perfil-advertencia-confirmacion">
						<p>{mensajeDescartar}</p>
						<div className="perfil-advertencia-acciones">
							<button
								type="button"
								className="perfil-btn-confirmar"
								onClick={confirmarDescartarCambios}
							>
								Aceptar
							</button>
							<button
								type="button"
								className="perfil-btn-cancelar"
								onClick={() => setConfirmarDescarte(false)}
							>
								Cancelar
							</button>
						</div>
					</div>
				)}
				{errorGuardado && (
					<Aviso tipo="error" aviso={errorGuardado} onIniciarSesion={handleIniciarSesion} />
				)}
				{exito && <Aviso tipo="exito" aviso={{ mensaje: exito }} />}
			</div>

			{cargando && <p className="perfil-cargando">Cargando datos...</p>}

			{!cargando && errorCarga && (
				<Aviso tipo="error" aviso={errorCarga} onIniciarSesion={handleIniciarSesion} />
			)}

			{!cargando && original && (
				<form className="perfil-form" onSubmit={handleSubmit} noValidate>
					<div className="perfil-grid">
						<Campo
							nombre="nombre"
							etiqueta="Nombre"
							value={form.nombre}
							onChange={handleChange}
							error={erroresCampo.nombre}
							autoComplete="given-name"
						/>
						<Campo
							nombre="apellido"
							etiqueta="Apellido"
							value={form.apellido}
							onChange={handleChange}
							error={erroresCampo.apellido}
							autoComplete="family-name"
						/>
						<Campo
							nombre="email"
							etiqueta="Correo electrónico"
							tipo="email"
							value={form.email}
							onChange={handleChange}
							error={erroresCampo.email}
							autoComplete={modoAdmin ? 'off' : 'email'}
						/>
						<Campo
							nombre="nombreUsuario"
							etiqueta="Nombre de usuario"
							value={form.nombreUsuario}
							onChange={handleChange}
							error={erroresCampo.nombreUsuario}
							ayuda="Mínimo 6 caracteres."
							autoComplete={modoAdmin ? 'off' : 'username'}
						/>
						<Campo
							nombre="pais"
							etiqueta="País"
							opciones={paises}
							value={form.pais}
							onChange={handleChange}
							error={erroresCampo.pais}
							autoComplete="country-name"
						/>
					</div>

					{esPerfilPropio && (
						<fieldset className="perfil-password">
							<legend>Cambiar contraseña (opcional)</legend>
							<p className="perfil-campo-ayuda">
								Para cambiarla necesitás tu contraseña actual. Dejá estos campos vacíos si no querés cambiarla.
							</p>
							<div className="perfil-grid">
								<Campo
									nombre="contraseniaActual"
									etiqueta="Contraseña actual"
									tipo={verContrasenias ? 'text' : 'password'}
									value={form.contraseniaActual}
									onChange={handleChange}
									error={erroresCampo.contraseniaActual}
									autoComplete="current-password"
									className="perfil-campo-ancho"
								/>
								<Campo
									nombre="contrasenia"
									etiqueta="Nueva contraseña"
									tipo={verContrasenias ? 'text' : 'password'}
									value={form.contrasenia}
									onChange={handleChange}
									error={erroresCampo.contrasenia}
									ayuda={`Mínimo ${minContra} caracteres.`}
									autoComplete="new-password"
								/>
								<Campo
									nombre="confirmar"
									etiqueta="Confirmar contraseña"
									tipo={verContrasenias ? 'text' : 'password'}
									value={form.confirmar}
									onChange={handleChange}
									error={erroresCampo.confirmar}
									autoComplete="new-password"
								/>
							</div>
							<label className="perfil-check">
								<input
									type="checkbox"
									checked={verContrasenias}
									onChange={(e) => setVerContrasenias(e.target.checked)}
								/>
								Mostrar contraseñas
							</label>
						</fieldset>
					)}

					<div className="perfil-acciones">
						<button
							type="submit"
							className="perfil-btn perfil-btn-primario"
							disabled={guardando || !hayCambios}
						>
							{guardando ? 'Guardando...' : 'Guardar cambios'}
						</button>
						<button
							type="button"
							className="perfil-btn perfil-btn-secundario"
							onClick={handleDescartar}
							disabled={guardando}
						>
							Descartar cambios
						</button>
					</div>
				</form>
			)}
		</section>
	);
}