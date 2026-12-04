import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import AlertaPresupuesto from '../../componentes/dashboard/AlertaPresupuesto';
import FiltrosDashboard from '../../componentes/dashboard/FiltrosDashboard';
import TarjetasResumen from '../../componentes/dashboard/TarjetasResumen';
import TablaProyectos from '../../componentes/dashboard/TablaProyectos';
import GraficoDistribucion, {
  type VistaDistribucion
} from '../../componentes/dashboard/GraficoDistribucion';
import GraficoMensual from '../../componentes/dashboard/GraficoMensual';
import {
  consultarGastosMensuales,
  consultarOpcionesProyectos,
  consultarResumen,
  consultarTotalesCategorias,
  consultarTotalesProyectos,
  type FiltrosReporte,
  type GastoMensual,
  type OpcionProyecto,
  type ResumenCategoria,
  type ResumenDashboard,
  type ResumenProyecto
} from '../../servicios/reportes';
import { obtenerError } from '../../utilidades/errores';

const PanelPrincipal: React.FC = () => {
  const [resumen, setResumen] = useState<ResumenDashboard | null>(null);
  const [proyectos, setProyectos] = useState<ResumenProyecto[]>([]);
  const [categorias, setCategorias] = useState<ResumenCategoria[]>([]);
  const [meses, setMeses] = useState<GastoMensual[]>([]);
  const [filtros, setFiltros] = useState<FiltrosReporte>({});
  const [opcionesProyectos, setOpcionesProyectos] = useState<OpcionProyecto[]>([]);
  const [vista, setVista] = useState<VistaDistribucion>('categoria');
  const [cargando, setCargando] = useState(true);
  const [recarga, setRecarga] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;

    const consultarOpciones = async () => {
      try {
        const datos = await consultarOpcionesProyectos();
        if (activo) setOpcionesProyectos(datos);
      } catch (error) {
        if (activo) setError(obtenerError(error, 'No se pudieron consultar los proyectos'));
      }
    };

    void consultarOpciones();
    return () => {
      activo = false;
    };
  }, []);

  useEffect(() => {
    let activo = true;

    const consultar = async () => {
      setCargando(true);
      setError('');

      try {
        const [datosResumen, datosProyectos, datosCategorias, datosMeses] = await Promise.all([
          consultarResumen(filtros),
          consultarTotalesProyectos(filtros),
          consultarTotalesCategorias(filtros),
          consultarGastosMensuales(filtros)
        ]);

        if (activo) {
          setResumen(datosResumen);
          setProyectos(datosProyectos);
          setCategorias(datosCategorias);
          setMeses(datosMeses);
        }
      } catch (error) {
        if (activo) setError(obtenerError(error, 'No se pudo consultar la información del panel'));
      } finally {
        if (activo) setCargando(false);
      }
    };

    void consultar();
    return () => {
      activo = false;
    };
  }, [filtros, recarga]);

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy">Panel principal</h1>
          <p className="mt-1 text-text-muted">Resumen de presupuestos y gastos de los proyectos.</p>
        </div>
        <button
          type="button"
          onClick={() => setRecarga((valor) => valor + 1)}
          disabled={cargando}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-3 font-semibold text-navy hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={18} className={cargando ? 'animate-spin' : ''} /> Actualizar
        </button>
      </header>

      {error && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
      )}

      <FiltrosDashboard
        filtros={filtros}
        proyectos={opcionesProyectos}
        onCambiar={setFiltros}
      />

      {!cargando && <AlertaPresupuesto proyectos={proyectos} />}

      <TarjetasResumen resumen={resumen} cargando={cargando} />

      <div className="grid gap-6 xl:grid-cols-2">
        <GraficoDistribucion
          categorias={categorias}
          proyectos={proyectos}
          cargando={cargando}
          vista={vista}
          onCambiarVista={setVista}
        />
        <GraficoMensual meses={meses} cargando={cargando} />
      </div>

      <TablaProyectos proyectos={proyectos} cargando={cargando} />
    </section>
  );
};

export default PanelPrincipal;
