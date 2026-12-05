import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { formatearPorcentaje } from '../../utilidades/formato';

interface TarjetaResumenProps {
  titulo: string;
  valor: string;
  detalle: string;
  icono: LucideIcon;
  alerta?: boolean;
  progreso?: number | null;
}

const TarjetaResumen: React.FC<TarjetaResumenProps> = ({
  titulo,
  valor,
  detalle,
  icono: Icono,
  alerta = false,
  progreso
}) => {
  const porcentaje = Math.min(Math.max(progreso ?? 0, 0), 100);

  return (
    <article className="rounded-xl bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm text-text-muted">{titulo}</p>
        <div className={`rounded-xl p-2.5 ${alerta ? 'bg-red-50 text-red-600' : 'bg-teal/10 text-teal'}`}>
          <Icono size={22} />
        </div>
      </div>

      <p className={`mt-2 break-words text-xl font-bold 2xl:text-2xl ${alerta ? 'text-red-600' : 'text-navy'}`}>
        {valor}
      </p>

      {progreso !== undefined && (
        <div className="mt-4">
          <div
            role="progressbar"
            aria-valuenow={porcentaje}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${titulo}: ${formatearPorcentaje(progreso)}`}
            className="h-2 overflow-hidden rounded-full bg-gray-100"
          >
            <div
              className={`h-full rounded-full ${alerta ? 'bg-red-500' : 'bg-teal'}`}
              style={{ width: `${porcentaje}%` }}
            />
          </div>
        </div>
      )}

      <p className="mt-3 text-sm text-text-muted">{detalle}</p>
    </article>
  );
};

export default TarjetaResumen;
