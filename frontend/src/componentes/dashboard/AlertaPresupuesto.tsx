import React from 'react';
import { TriangleAlert } from 'lucide-react';
import type { ResumenProyecto } from '../../servicios/reportes';
import { formatearPorcentaje } from '../../utilidades/formato';

interface AlertaPresupuestoProps {
  proyectos: ResumenProyecto[];
}

const AlertaPresupuesto: React.FC<AlertaPresupuestoProps> = ({ proyectos }) => {
  const excedidos = proyectos.filter((proyecto) => (proyecto.porcentaje_utilizado ?? 0) > 100);
  const enRiesgo = proyectos.filter((proyecto) => {
    const porcentaje = proyecto.porcentaje_utilizado ?? 0;
    return porcentaje >= 80 && porcentaje <= 100;
  });

  if (excedidos.length === 0 && enRiesgo.length === 0) return null;

  return (
    <div role="status" className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-4 text-amber-800">
      <TriangleAlert size={22} className="mt-0.5 shrink-0" />
      <div className="space-y-1 text-sm">
        {excedidos.length > 0 && (
          <p>
            <span className="font-semibold">Presupuesto superado: </span>
            {excedidos.map((proyecto) => `${proyecto.nombre} (${formatearPorcentaje(proyecto.porcentaje_utilizado)})`).join(', ')}
          </p>
        )}
        {enRiesgo.length > 0 && (
          <p>
            <span className="font-semibold">Cerca del límite: </span>
            {enRiesgo.map((proyecto) => `${proyecto.nombre} (${formatearPorcentaje(proyecto.porcentaje_utilizado)})`).join(', ')}
          </p>
        )}
      </div>
    </div>
  );
};

export default AlertaPresupuesto;
