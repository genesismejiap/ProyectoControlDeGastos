import React from 'react';
import { FolderKanban, PiggyBank, Receipt, Wallet } from 'lucide-react';
import TarjetaResumen from './TarjetaResumen';
import type { ResumenDashboard } from '../../servicios/reportes';
import { formatearMoneda, formatearPorcentaje } from '../../utilidades/formato';

interface TarjetasResumenProps {
  resumen: ResumenDashboard | null;
  cargando: boolean;
}

const TarjetasResumen: React.FC<TarjetasResumenProps> = ({ resumen, cargando }) => {
  if (cargando || !resumen) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((indice) => (
          <div key={indice} className="h-36 animate-pulse rounded-xl bg-white shadow-sm" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <TarjetaResumen
        titulo="Proyectos"
        valor={String(resumen.total_proyectos)}
        detalle="Proyectos incluidos en el análisis"
        icono={FolderKanban}
      />
      <TarjetaResumen
        titulo="Presupuesto estimado"
        valor={formatearMoneda(resumen.presupuesto_estimado)}
        detalle={`Aprobado: ${formatearMoneda(resumen.presupuesto_aprobado)}`}
        icono={Wallet}
      />
      <TarjetaResumen
        titulo="Total gastado"
        valor={formatearMoneda(resumen.total_gastado)}
        detalle={`${resumen.cantidad_gastos} ${resumen.cantidad_gastos === 1 ? 'gasto registrado' : 'gastos registrados'}`}
        icono={Receipt}
      />
      <TarjetaResumen
        titulo="Saldo disponible"
        valor={formatearMoneda(resumen.saldo_estimado)}
        detalle={`${formatearPorcentaje(resumen.porcentaje_utilizado)} del presupuesto utilizado`}
        icono={PiggyBank}
        alerta={resumen.saldo_estimado < 0}
        progreso={resumen.porcentaje_utilizado}
      />
    </div>
  );
};

export default TarjetasResumen;
