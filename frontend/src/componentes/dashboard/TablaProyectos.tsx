import React from 'react';
import type { ResumenProyecto } from '../../servicios/reportes';
import { formatearMoneda, formatearPorcentaje } from '../../utilidades/formato';

interface TablaProyectosProps {
  proyectos: ResumenProyecto[];
  cargando: boolean;
}

const colorBarra = (porcentaje: number | null) => {
  if (porcentaje === null) return 'bg-gray-300';
  if (porcentaje > 100) return 'bg-red-500';
  if (porcentaje >= 80) return 'bg-amber-500';
  return 'bg-teal';
};

const TablaProyectos: React.FC<TablaProyectosProps> = ({ proyectos, cargando }) => {
  return (
    <div className="overflow-hidden rounded-xl bg-white shadow-sm">
      <div className="border-b border-gray-200 p-5">
        <h2 className="text-xl font-semibold text-navy">Presupuesto y gastos por proyecto</h2>
        <p className="mt-1 text-sm text-text-muted">Comparativo entre lo presupuestado y lo gastado en cada proyecto.</p>
      </div>

      {cargando ? (
        <p className="p-8 text-center text-text-muted">Cargando proyectos...</p>
      ) : proyectos.length === 0 ? (
        <p className="p-8 text-center text-text-muted">No hay proyectos para mostrar.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-navy text-white">
              <tr>
                <th className="px-5 py-4">Proyecto</th>
                <th className="px-5 py-4 text-right">Estimado</th>
                <th className="px-5 py-4 text-right">Aprobado</th>
                <th className="px-5 py-4 text-right">Gastado</th>
                <th className="px-5 py-4 text-right">Saldo</th>
                <th className="min-w-48 px-5 py-4">Utilizado</th>
              </tr>
            </thead>
            <tbody>
              {proyectos.map((proyecto) => {
                const porcentaje = Math.min(Math.max(proyecto.porcentaje_utilizado ?? 0, 0), 100);

                return (
                  <tr key={proyecto.proyecto_id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-navy">{proyecto.nombre}</p>
                      <p className="text-sm text-text-muted">
                        {proyecto.cantidad_gastos} {proyecto.cantidad_gastos === 1 ? 'gasto' : 'gastos'}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-muted">{formatearMoneda(proyecto.presupuesto_estimado)}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right text-text-muted">{formatearMoneda(proyecto.presupuesto_aprobado)}</td>
                    <td className="whitespace-nowrap px-5 py-4 text-right font-medium text-navy">{formatearMoneda(proyecto.total_gastado)}</td>
                    <td className={`whitespace-nowrap px-5 py-4 text-right font-medium ${proyecto.saldo_estimado < 0 ? 'text-red-600' : 'text-green-700'}`}>
                      {formatearMoneda(proyecto.saldo_estimado)}
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div
                          role="progressbar"
                          aria-valuenow={porcentaje}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-label={`Presupuesto utilizado de ${proyecto.nombre}`}
                          className="h-2 flex-1 overflow-hidden rounded-full bg-gray-100"
                        >
                          <div
                            className={`h-full rounded-full ${colorBarra(proyecto.porcentaje_utilizado)}`}
                            style={{ width: `${porcentaje}%` }}
                          />
                        </div>
                        <span className="w-14 text-right text-sm text-text-muted">
                          {formatearPorcentaje(proyecto.porcentaje_utilizado)}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TablaProyectos;
