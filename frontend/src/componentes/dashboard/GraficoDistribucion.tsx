import React from 'react';
import type { ResumenCategoria, ResumenProyecto } from '../../servicios/reportes';
import { formatearMoneda, formatearPorcentaje } from '../../utilidades/formato';

export type VistaDistribucion = 'categoria' | 'proyecto';

interface GraficoDistribucionProps {
  categorias: ResumenCategoria[];
  proyectos: ResumenProyecto[];
  cargando: boolean;
  vista: VistaDistribucion;
  onCambiarVista: (vista: VistaDistribucion) => void;
}

interface Segmento {
  nombre: string;
  valor: number;
}

const colores = [
  '#2d8b8b',
  '#1a2332',
  '#e9a23b',
  '#a8dadc',
  '#c8553d',
  '#6b7fa3',
  '#7a9e7e',
  '#8d6a9f'
];

const MAXIMO_SEGMENTOS = 6;
const RADIO = 48;
const GROSOR = 22;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;

const agruparSegmentos = (segmentos: Segmento[]) => {
  const ordenados = [...segmentos]
    .filter((segmento) => segmento.valor > 0)
    .sort((a, b) => b.valor - a.valor);

  if (ordenados.length <= MAXIMO_SEGMENTOS) return ordenados;

  const principales = ordenados.slice(0, MAXIMO_SEGMENTOS);
  const otros = ordenados
    .slice(MAXIMO_SEGMENTOS)
    .reduce((suma, segmento) => suma + segmento.valor, 0);

  return [...principales, { nombre: 'Otros', valor: otros }];
};

const opciones: { valor: VistaDistribucion; texto: string }[] = [
  { valor: 'categoria', texto: 'Por categoría' },
  { valor: 'proyecto', texto: 'Por proyecto' }
];

const GraficoDistribucion: React.FC<GraficoDistribucionProps> = ({
  categorias,
  proyectos,
  cargando,
  vista,
  onCambiarVista
}) => {
  const segmentos = agruparSegmentos(
    vista === 'categoria'
      ? categorias.map((categoria) => ({ nombre: categoria.nombre, valor: categoria.gastado }))
      : proyectos.map((proyecto) => ({ nombre: proyecto.nombre, valor: proyecto.total_gastado }))
  );

  const total = segmentos.reduce((suma, segmento) => suma + segmento.valor, 0);

  const desplazamientos = segmentos.map((_, indice) =>
    segmentos
      .slice(0, indice)
      .reduce((suma, anterior) => suma + (anterior.valor / total) * CIRCUNFERENCIA, 0)
  );

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-navy">Distribución de gastos</h2>
          <p className="mt-1 text-sm text-text-muted">
            {vista === 'categoria' ? 'Gasto acumulado por categoría.' : 'Gasto acumulado por proyecto.'}
          </p>
        </div>

        <div role="group" aria-label="Vista del gráfico" className="inline-flex rounded-lg border border-gray-300 p-1">
          {opciones.map((opcion) => (
            <button
              key={opcion.valor}
              type="button"
              aria-pressed={vista === opcion.valor}
              onClick={() => onCambiarVista(opcion.valor)}
              className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ${
                vista === opcion.valor ? 'bg-teal text-white' : 'text-navy hover:bg-gray-50'
              }`}
            >
              {opcion.texto}
            </button>
          ))}
        </div>
      </div>

      {cargando ? (
        <div className="mt-6 h-56 animate-pulse rounded-xl bg-gray-100" />
      ) : segmentos.length === 0 ? (
        <p className="py-16 text-center text-text-muted">No hay gastos registrados para mostrar.</p>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-6 md:flex-row">
          <svg
            viewBox="0 0 120 120"
            role="img"
            aria-label={`Distribución de gastos ${vista === 'categoria' ? 'por categoría' : 'por proyecto'}`}
            className="h-44 w-44 shrink-0"
          >
            <g transform="rotate(-90 60 60)">
              <circle cx="60" cy="60" r={RADIO} fill="none" stroke="#f3f4f6" strokeWidth={GROSOR} />
              {segmentos.map((segmento, indice) => {
                const largo = (segmento.valor / total) * CIRCUNFERENCIA;

                return (
                  <circle
                    key={segmento.nombre}
                    cx="60"
                    cy="60"
                    r={RADIO}
                    fill="none"
                    stroke={colores[indice % colores.length]}
                    strokeWidth={GROSOR}
                    strokeDasharray={`${largo} ${CIRCUNFERENCIA - largo}`}
                    strokeDashoffset={-desplazamientos[indice]}
                  >
                    <title>{`${segmento.nombre}: ${formatearMoneda(segmento.valor)}`}</title>
                  </circle>
                );
              })}
            </g>
            <text x="60" y="56" textAnchor="middle" fontSize="7" fill="#4a5668">Total</text>
            <text x="60" y="68" textAnchor="middle" fontSize="8" fontWeight="700" fill="#1a2332">
              {total.toLocaleString('es-HN', { notation: 'compact', maximumFractionDigits: 1 })}
            </text>
          </svg>

          <ul className="w-full min-w-0 flex-1 space-y-3">
            {segmentos.map((segmento, indice) => (
              <li key={segmento.nombre} className="flex items-start gap-3">
                <span
                  className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                  style={{ backgroundColor: colores[indice % colores.length] }}
                />
                <span className="min-w-0 flex-1 break-words text-sm text-navy">{segmento.nombre}</span>
                <div className="text-right text-sm">
                  <p className="whitespace-nowrap font-medium text-navy">{formatearMoneda(segmento.valor)}</p>
                  <p className="text-text-muted">{formatearPorcentaje((segmento.valor / total) * 100)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default GraficoDistribucion;
