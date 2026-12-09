export type Rol = 'admin' | 'user';

export interface UsuarioDTO {
    id: number;
    nombre: string;
    apellido: string;
    email: string;
    nombreUsuario: string;
    pais: string;
    rol: Rol | string;
}

export class Usuario implements UsuarioDTO {
    id!: number;
    nombre!: string;
    apellido!: string;
    email!: string;
    nombreUsuario!: string;
    pais!: string;
    rol!: Rol | string;

    constructor(datos: UsuarioDTO) {
        Object.assign(this, datos);
    }

    static fromApi(datos: UsuarioDTO): Usuario {
        return new Usuario(datos);
    }

    get nombreCompleto(): string {
        return `${this.nombre} ${this.apellido}`;
    }

    get esAdmin(): boolean {
        return this.rol === 'admin';
    }
}