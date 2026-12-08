import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from './navBar.jsx';

// Mock de navigate para comprobar hacia qué ruta envía cada acción
const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
    const actual = await vi.importActual('react-router-dom');
    return {
    ...actual,
    useNavigate: () => mockNavigate,
    };
});

// Mock de useAuth para controlar si hay usuario público, 'user' o 'admin'
const mockUseAuth = vi.fn();
vi.mock('../../context/useAuth.js', () => ({
    useAuth: () => mockUseAuth(),
}));

// Mock liviano de IconoUsuario para aislar Navbar de su lógica interna
vi.mock('../usuarioIcono/iconoUsuario.jsx', () => ({
    default: () => <div data-testid="icono-usuario">Usuario conectado</div>,
}));

function renderNavbar() {
    return render(
    <MemoryRouter>
        <Navbar />
    </MemoryRouter>
    );
}

describe('Navbar', () => {
    beforeEach(() => {
    vi.clearAllMocks();
    });

    it('muestra links públicos y botones Iniciar/Registrar cuando no hay usuario', () => {
    mockUseAuth.mockReturnValue({ usuario: null });

    renderNavbar();

    expect(screen.getByText('TORNEOS')).toBeInTheDocument();
    expect(screen.getByText('FAQS')).toBeInTheDocument();
    expect(screen.queryByText('USUARIOS')).not.toBeInTheDocument();
    expect(screen.queryByText('INSCRIPCIONES')).not.toBeInTheDocument();

    expect(screen.getByRole('button', { name: /iniciar/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /registrar/i })).toBeInTheDocument();
    expect(screen.queryByTestId('icono-usuario')).not.toBeInTheDocument();

    fireEvent.click(screen.getByAltText('logo'));
    expect(mockNavigate).toHaveBeenCalledWith('/');
    });

    it('muestra links de usuario autenticado (rol user) y oculta opciones de admin', () => {
    mockUseAuth.mockReturnValue({
        usuario: { nombreUsuario: 'gian', rol: 'user' },
    });

    renderNavbar();

    expect(screen.getByText('TORNEOS')).toBeInTheDocument();
    expect(screen.getByText('JUEGOS')).toBeInTheDocument();
    expect(screen.getByText('EQUIPOS')).toBeInTheDocument();
    expect(screen.getByText('FAQS')).toBeInTheDocument();
    expect(screen.queryByText('USUARIOS')).not.toBeInTheDocument();
    expect(screen.queryByText('INSCRIPCIONES')).not.toBeInTheDocument();

    expect(screen.queryByRole('button', { name: /iniciar/i })).not.toBeInTheDocument();
    expect(screen.getByTestId('icono-usuario')).toBeInTheDocument();

    fireEvent.click(screen.getByAltText('logo'));
    expect(mockNavigate).toHaveBeenCalledWith('/home');
    });

    it('muestra todos los links de administración cuando el rol es admin', () => {
    mockUseAuth.mockReturnValue({
        usuario: { nombreUsuario: 'admin', rol: 'admin' },
    });

    renderNavbar();

    expect(screen.getByText('TORNEOS')).toBeInTheDocument();
    expect(screen.getByText('JUEGOS')).toBeInTheDocument();
    expect(screen.getByText('INSCRIPCIONES')).toBeInTheDocument();
    expect(screen.getByText('EQUIPOS')).toBeInTheDocument();
    expect(screen.getByText('USUARIOS')).toBeInTheDocument();
    expect(screen.getByText('FAQS')).toBeInTheDocument();

    fireEvent.click(screen.getByAltText('logo'));
    expect(mockNavigate).toHaveBeenCalledWith('/admin');
    });

    it('navega a /login al hacer clic en Iniciar', () => {
    mockUseAuth.mockReturnValue({ usuario: null });

    renderNavbar();
    fireEvent.click(screen.getByRole('button', { name: /iniciar/i }));

    expect(mockNavigate).toHaveBeenCalledWith('/login');
    });
});