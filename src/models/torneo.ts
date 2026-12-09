export interface TorneoDTO {
    id: number;
    nombre: string;
    descripcionReglas: string;
    cantJugadoresEquipo?: number;
    cantEquipos?: number;
    cantJugadores: number;
    fechaInicio: string;
    fechaFin: string;
    fechaInicioIns: string;
    fechaFinIns: string;
    resultado?: string;
    region: string;
    estado: string;
    juego?: { id: number; nombre: string };
}

export class Torneo implements TorneoDTO {
    id!: number;
    nombre!: string;
    descripcionReglas!: string;
    cantJugadoresEquipo?: number;
    cantEquipos?: number;
    cantJugadores!: number;
    fechaInicio!: string;
    fechaFin!: string;
    fechaInicioIns!: string;
    fechaFinIns!: string;
    resultado?: string;
    region!: string;
    estado!: string;
    juego?: { id: number; nombre: string };

    constructor(datos: TorneoDTO) {
        Object.assign(this, datos);
    }

    static fromApi(datos: TorneoDTO): Torneo {
        return new Torneo(datos);
    }

    get esPorEquipos(): boolean {
        return (this.cantJugadoresEquipo ?? 0) > 1;
    }
}