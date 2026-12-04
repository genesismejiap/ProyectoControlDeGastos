import React from 'react';
import { Filter, X } from 'lucide-react';
import type { FiltrosReporte, OpcionProyecto } from '../../servicios/reportes';
import { formatearFechaISO } from '../../utilidades/formato';

interface FiltrosDashboardProps {
  filtros: FiltrosReporte;
  proyectos: OpcionProyecto[];
  onCambiar: (filtros: FiltrosReporte) => void;
}

interface RangoRapido {
  texto: string;
  obtener: () => { desde: string; hasta: string };
}

const rangosRapidos: RangoRapido[] = [
  {
    texto: 'Este mes',
    obtener: () => {
      const hoy = new Date();
      return {
        desde: formatearFechaISO(new Date(hoy.getFullYear(), hoy.getMonth(), 1)),
        hasta: formatearFechaISO(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0))
      };
    }
  },
  {
    texto: 'Últimos 3 meses',
    obtener: () => {
      const hoy = new Date();
      return {
        desde: formatearFechaISO(new Date(hoy.getFullYear(), hoy.getMonth() - 2, 1)),
        hasta: formatearFechaISO(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 0))
      };
    }
  },
  {
    texto: 'Este año',
    obtener: () => {
      const hoy = new Date();
      return {
        desde: formatearFechaISO(new Date(hoy.getFullYear(), 0, 1)),
        hasta: formatearFechaISO(new Date(hoy.getFullYear(), 11, 31))
      };
    }
  }
];

const FiltrosDashboard: React.FC<FiltrosDashboardProps> = ({ filtros, proyectos, onCambiar }) => {
  const hayFiltros = Boolean(filtros.desde || filtros.hasta || filtros.proyecto_id);

  const cambiarDesde = (desde: string) => {
    const hastaValido = filtros.hasta && desde && filtros.hasta < desde ? '' : filtros.hasta;
    onCambiar({ ...filtros, desde, hasta: hastaValido });
  };

  const cambiarHasta = (hasta: string) => {
    const desdeValido = filtros.desde && hasta && hasta < filtros.desde ? '' : filtros.desde;
    onCambiar({ ...filtros, desde: desdeValido, hasta });
  };

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 text-xl font-semibold text-navy">
          <Filter size={20} className="text-teal" /> Filtros
        </h2>
        {hayFiltros && (
          <button
            type="button"
            onClick={() => onCambiar({})}
            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-navy hover:bg-gray-50"
          >
            <X size={16} /> Limpiar filtros
          </button>
        )}
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div>
          <label htmlFor="filtro-proyecto" className="mb-2 block font-medium text-navy">Proyecto</label>
          <select
            id="filtro-proyecto"
            value={filtros.proyecto_id ?? ''}
            onChange={(e) => onCambiar({ ...filtros, proyecto_id: e.target.value })}
            className="w-full rounded-lg border border-gray-300 bg-white p-3 outline-none focus:border-teal"
          >
            <option value="">Todos los proyectos</option>
            {proyectos.map((proyecto) => (
              <option key={proyecto.id} value={proyecto.id}>{proyecto.nombre}</option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filtro-desde" className="mb-2 block font-medium text-navy">Desde</label>
          <input
            id="filtro-desde"
            type="date"
            value={filtros.desde ?? ''}
            max={filtros.hasta || undefined}
            onChange={(e) => cambiarDesde(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal"
          />
        </div>

        <div>
          <label htmlFor="filtro-hasta" className="mb-2 block font-medium text-navy">Hasta</label>
          <input
            id="filtro-hasta"
            type="date"
            value={filtros.hasta ?? ''}
            min={filtros.desde || undefined}
            onChange={(e) => cambiarHasta(e.target.value)}
            className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-sm text-text-muted">Rangos rápidos:</span>
        {rangosRapidos.map((rango) => {
          const { desde, hasta } = rango.obtener();
          const activo = filtros.desde === desde && filtros.hasta === hasta;

          return (
            <button
              key={rango.texto}
              type="button"
              aria-pressed={activo}
              onClick={() => onCambiar({ ...filtros, desde, hasta })}
              className={`rounded-full border px-3 py-1 text-sm ${
                activo
                  ? 'border-teal bg-teal text-white'
                  : 'border-gray-300 text-navy hover:bg-gray-50'
              }`}
            >
              {rango.texto}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FiltrosDashboard;
