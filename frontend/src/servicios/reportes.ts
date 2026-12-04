import api from './api';

export interface FiltrosReporte {
  desde?: string;
  hasta?: string;
  proyecto_id?: string;
}

export interface ResumenDashboard {
  total_proyectos: number;
  presupuesto_estimado: number;
  presupuesto_aprobado: number;
  total_gastado: number;
  saldo_estimado: number;
  saldo_aprobado: number;
  porcentaje_utilizado: number | null;
  porcentaje_utilizado_aprobado: number | null;
  cantidad_gastos: number;
}

export interface ResumenProyecto {
  proyecto_id: number;
  nombre: string;
  presupuesto_estimado: number;
  presupuesto_aprobado: number;
  total_gastado: number;
  saldo_estimado: number;
  saldo_aprobado: number;
  porcentaje_utilizado: number | null;
  porcentaje_utilizado_aprobado: number | null;
  cantidad_gastos: number;
}

export interface ResumenCategoria {
  categoria_id: number;
  nombre: string;
  presupuestado: number;
  gastado: number;
  diferencia: number;
  porcentaje_utilizado: number | null;
  cantidad_gastos: number;
}

export interface GastoMensual {
  anio: number;
  mes: number;
  etiqueta: string;
  total: number;
  cantidad_gastos: number;
}

export interface OpcionProyecto {
  id: number;
  nombre: string;
}

const armarFechas = (filtros: FiltrosReporte) => {
  const parametros: Record<string, string> = {};

  if (filtros.desde) parametros.desde = filtros.desde;
  if (filtros.hasta) parametros.hasta = filtros.hasta;

  return parametros;
};

const armarParametros = (filtros: FiltrosReporte) => {
  const parametros = armarFechas(filtros);

  if (filtros.proyecto_id) parametros.proyecto_id = filtros.proyecto_id;

  return parametros;
};

export const consultarResumen = async (
  filtros: FiltrosReporte
): Promise<ResumenDashboard> => {
  if (filtros.proyecto_id) {
    const respuesta = await api.get<{ resumen: ResumenProyecto }>(
      `/reportes/proyectos/${filtros.proyecto_id}`,
      { params: armarFechas(filtros) }
    );

    const { resumen } = respuesta.data;

    return {
      total_proyectos: 1,
      presupuesto_estimado: resumen.presupuesto_estimado,
      presupuesto_aprobado: resumen.presupuesto_aprobado,
      total_gastado: resumen.total_gastado,
      saldo_estimado: resumen.saldo_estimado,
      saldo_aprobado: resumen.saldo_aprobado,
      porcentaje_utilizado: resumen.porcentaje_utilizado,
      porcentaje_utilizado_aprobado: resumen.porcentaje_utilizado_aprobado,
      cantidad_gastos: resumen.cantidad_gastos
    };
  }

  const respuesta = await api.get<{ resumen: ResumenDashboard }>(
    '/reportes/resumen',
    { params: armarFechas(filtros) }
  );

  return respuesta.data.resumen;
};

export const consultarTotalesProyectos = async (
  filtros: FiltrosReporte
): Promise<ResumenProyecto[]> => {
  const respuesta = await api.get<{ proyectos: ResumenProyecto[] }>(
    '/reportes/proyectos',
    { params: armarFechas(filtros) }
  );

  const proyectos = respuesta.data.proyectos;

  return filtros.proyecto_id
    ? proyectos.filter((proyecto) => String(proyecto.proyecto_id) === filtros.proyecto_id)
    : proyectos;
};

export const consultarTotalesCategorias = async (
  filtros: FiltrosReporte
): Promise<ResumenCategoria[]> => {
  const respuesta = await api.get<{ categorias: ResumenCategoria[] }>(
    '/reportes/categorias',
    { params: armarParametros(filtros) }
  );

  return respuesta.data.categorias;
};

export const consultarGastosMensuales = async (
  filtros: FiltrosReporte
): Promise<GastoMensual[]> => {
  const respuesta = await api.get<{ meses: GastoMensual[] }>(
    '/reportes/gastos/mensual',
    { params: armarParametros(filtros) }
  );

  return respuesta.data.meses;
};

export const consultarOpcionesProyectos = async (): Promise<OpcionProyecto[]> => {
  const respuesta = await api.get<{ proyectos: OpcionProyecto[] }>('/proyectos');

  return respuesta.data.proyectos.map((proyecto) => ({
    id: proyecto.id,
    nombre: proyecto.nombre
  }));
};
