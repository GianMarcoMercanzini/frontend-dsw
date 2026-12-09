import type { UsuarioDTO } from './usuario';

export interface EquipoDTO {
    id: number;
    nombre: string;
    descripcion?: string;
    capitan: UsuarioDTO;
    jugadores?: UsuarioDTO[];
}

export class Equipo implements EquipoDTO {
    id!: number;
    nombre!: string;
    descripcion?: string;
    capitan!: UsuarioDTO;
    jugadores?: UsuarioDTO[];

    constructor(datos: EquipoDTO) {
        Object.assign(this, datos);
    }

    static fromApi(datos: EquipoDTO): Equipo {
        return new Equipo(datos);
    }

    get cantidadJugadores(): number {
        return this.jugadores?.length ?? 0;
    }

    esCapitan(usuario: UsuarioDTO): boolean {
        return this.capitan?.id === usuario.id;
    }
}