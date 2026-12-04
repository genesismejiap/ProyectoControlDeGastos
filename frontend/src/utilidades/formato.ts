const meses = [
  'ene', 'feb', 'mar', 'abr', 'may', 'jun',
  'jul', 'ago', 'sep', 'oct', 'nov', 'dic'
];

export const formatearMoneda = (valor: number) =>
  valor.toLocaleString('es-HN', { style: 'currency', currency: 'HNL' });

export const formatearMonedaCorta = (valor: number) =>
  `L ${valor.toLocaleString('es-HN', {
    notation: 'compact',
    maximumFractionDigits: 1
  })}`;

export const formatearPorcentaje = (valor: number | null) =>
  valor === null
    ? '—'
    : `${valor.toLocaleString('es-HN', { maximumFractionDigits: 1 })}%`;

export const formatearMes = (etiqueta: string) => {
  const [anio, mes] = etiqueta.split('-');
  const nombre = meses[Number(mes) - 1];

  return nombre ? `${nombre} ${anio}` : etiqueta;
};

export const formatearFechaISO = (fecha: Date) => {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
};
