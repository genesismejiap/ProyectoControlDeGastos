import React from 'react';
import type { GastoMensual } from '../../servicios/reportes';
import { formatearMes, formatearMoneda, formatearMonedaCorta } from '../../utilidades/formato';

interface GraficoMensualProps {
  meses: GastoMensual[];
  cargando: boolean;
}

const ANCHO = 600;
const ALTO = 260;
const MARGEN = { arriba: 16, derecha: 16, abajo: 32, izquierda: 64 };
const LINEAS = 4;

const calcularMaximo = (valor: number) => {
  if (valor <= 0) return 1;

  const potencia = Math.pow(10, Math.floor(Math.log10(valor)));
  const normalizado = valor / potencia;
  const escala = [1, 2, 2.5, 5, 10].find((paso) => normalizado <= paso) ?? 10;

  return escala * potencia;
};

const GraficoMensual: React.FC<GraficoMensualProps> = ({ meses, cargando }) => {
  const maximo = calcularMaximo(Math.max(0, ...meses.map((mes) => mes.total)));
  const anchoUtil = ANCHO - MARGEN.izquierda - MARGEN.derecha;
  const altoUtil = ALTO - MARGEN.arriba - MARGEN.abajo;
  const ancho = anchoUtil / Math.max(meses.length, 1);
  const anchoBarra = Math.min(ancho * 0.6, 48);
  const salto = Math.ceil(meses.length / 8);

  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="text-xl font-semibold text-navy">Gastos por mes</h2>
      <p className="mt-1 text-sm text-text-muted">Evolución mensual del gasto registrado.</p>

      {cargando ? (
        <div className="mt-6 h-56 animate-pulse rounded-xl bg-gray-100" />
      ) : meses.length === 0 ? (
        <p className="py-16 text-center text-text-muted">No hay gastos registrados para mostrar.</p>
      ) : (
        <svg
          viewBox={`0 0 ${ANCHO} ${ALTO}`}
          role="img"
          aria-label="Gráfico de barras con los gastos de cada mes"
          className="mt-6 h-auto w-full"
        >
          {Array.from({ length: LINEAS + 1 }, (_, indice) => {
            const valor = (maximo / LINEAS) * indice;
            const y = MARGEN.arriba + altoUtil - (valor / maximo) * altoUtil;

            return (
              <g key={indice}>
                <line x1={MARGEN.izquierda} x2={ANCHO - MARGEN.derecha} y1={y} y2={y} stroke="#e5e7eb" />
                <text x={MARGEN.izquierda - 8} y={y + 4} textAnchor="end" fontSize="11" fill="#4a5668">
                  {formatearMonedaCorta(valor)}
                </text>
              </g>
            );
          })}

          {meses.map((mes, indice) => {
            const altura = (mes.total / maximo) * altoUtil;
            const x = MARGEN.izquierda + ancho * indice + (ancho - anchoBarra) / 2;
            const y = MARGEN.arriba + altoUtil - altura;

            return (
              <g key={mes.etiqueta}>
                <rect x={x} y={y} width={anchoBarra} height={altura} rx="3" fill="#2d8b8b">
                  <title>{`${formatearMes(mes.etiqueta)}: ${formatearMoneda(mes.total)} (${mes.cantidad_gastos} ${mes.cantidad_gastos === 1 ? 'gasto' : 'gastos'})`}</title>
                </rect>
                {indice % salto === 0 && (
                  <text
                    x={x + anchoBarra / 2}
                    y={ALTO - MARGEN.abajo + 18}
                    textAnchor="middle"
                    fontSize="11"
                    fill="#4a5668"
                  >
                    {formatearMes(mes.etiqueta)}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
};

export default GraficoMensual;
