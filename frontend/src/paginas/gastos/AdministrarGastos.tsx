import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Search, Trash2, Wallet, X } from 'lucide-react';
import axios from 'axios';
import api from '../../servicios/api';

interface Proyecto { id: number; nombre: string }
interface Categoria { id: number; nombre: string }
interface Gasto {
  id: number;
  proyecto_id: number;
  categoria_id: number;
  descripcion: string;
  monto: number | string;
  fecha: string;
  Proyecto?: Proyecto;
  Categoria?: Categoria;
}
interface FormularioGasto {
  proyecto_id: string;
  categoria_id: string;
  descripcion: string;
  monto: string;
  fecha: string;
}

const formularioVacio: FormularioGasto = {
  proyecto_id: '',
  categoria_id: '',
  descripcion: '',
  monto: '',
  fecha: ''
};

const obtenerError = (error: unknown, predeterminado: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.errores?.[0]?.msg ||
      error.response?.data?.mensaje ||
      predeterminado;
  }
  return predeterminado;
};

const formatearMonto = (monto: number | string) =>
  new Intl.NumberFormat('es-HN', {
    style: 'currency',
    currency: 'HNL'
  }).format(Number(monto));

const AdministrarGastos: React.FC = () => {
  const [gastos, setGastos] = useState<Gasto[]>([]);
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [recarga, setRecarga] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [busquedaAplicada, setBusquedaAplicada] = useState('');
  const [proyectoFiltro, setProyectoFiltro] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [fechaDesde, setFechaDesde] = useState('');
  const [fechaHasta, setFechaHasta] = useState('');
  const [gastoEditar, setGastoEditar] = useState<Gasto | null>(null);
  const [gastoEliminar, setGastoEliminar] = useState<Gasto | null>(null);
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [formulario, setFormulario] = useState<FormularioGasto>(formularioVacio);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    let activo = true;
    const consultarOpciones = async () => {
      try {
        const [respuestaProyectos, respuestaCategorias] = await Promise.all([
          api.get('/proyectos'),
          api.get('/categorias')
        ]);
        if (activo) {
          setProyectos(respuestaProyectos.data.proyectos);
          setCategorias(respuestaCategorias.data.categorias);
        }
      } catch (error) {
        if (activo) setError(obtenerError(error, 'No se pudieron cargar los proyectos y categorías'));
      }
    };
    void consultarOpciones();
    return () => { activo = false; };
  }, []);

  useEffect(() => {
    let activo = true;
    const consultar = async () => {
      setCargando(true);
      setError('');
      try {
        const respuesta = await api.get('/gastos', {
          params: {
            busqueda: busquedaAplicada || undefined,
            proyecto_id: proyectoFiltro || undefined,
            categoria_id: categoriaFiltro || undefined,
            fecha_desde: fechaDesde || undefined,
            fecha_hasta: fechaHasta || undefined
          }
        });
        if (activo) setGastos(respuesta.data.gastos);
      } catch (error) {
        if (activo) setError(obtenerError(error, 'No se pudieron consultar los gastos'));
      } finally {
        if (activo) setCargando(false);
      }
    };
    void consultar();
    return () => { activo = false; };
  }, [busquedaAplicada, proyectoFiltro, categoriaFiltro, fechaDesde, fechaHasta, recarga]);

  const abrirFormulario = (gasto?: Gasto) => {
    setGastoEditar(gasto ?? null);
    setFormulario(gasto ? {
      proyecto_id: String(gasto.proyecto_id),
      categoria_id: String(gasto.categoria_id),
      descripcion: gasto.descripcion,
      monto: String(gasto.monto),
      fecha: gasto.fecha
    } : formularioVacio);
    setFormularioAbierto(true);
    setError('');
    setMensaje('');
  };

  const cerrarFormulario = () => {
    setFormularioAbierto(false);
    setGastoEditar(null);
    setFormulario(formularioVacio);
    setError('');
  };

  const buscar = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setBusquedaAplicada(busqueda.trim());
  };

  const limpiarFiltros = () => {
    setBusqueda('');
    setBusquedaAplicada('');
    setProyectoFiltro('');
    setCategoriaFiltro('');
    setFechaDesde('');
    setFechaHasta('');
  };

  const guardarGasto = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setGuardando(true);
    setError('');
    const datos = {
      proyecto_id: Number(formulario.proyecto_id),
      categoria_id: Number(formulario.categoria_id),
      descripcion: formulario.descripcion.trim(),
      monto: Number(formulario.monto),
      fecha: formulario.fecha
    };
    try {
      const respuesta = gastoEditar
        ? await api.put(`/gastos/actualizar/${gastoEditar.id}`, datos)
        : await api.post('/gastos/guardar', datos);
      setMensaje(respuesta.data.mensaje || 'Gasto guardado correctamente');
      cerrarFormulario();
      setRecarga((valor) => valor + 1);
    } catch (error) {
      setError(obtenerError(error, 'No se pudo guardar el gasto'));
    } finally {
      setGuardando(false);
    }
  };

  const eliminarGasto = async () => {
    if (!gastoEliminar) return;
    setGuardando(true);
    setError('');
    try {
      const respuesta = await api.delete(`/gastos/eliminar/${gastoEliminar.id}`);
      setMensaje(respuesta.data.mensaje || 'Gasto eliminado correctamente');
      setGastoEliminar(null);
      setRecarga((valor) => valor + 1);
    } catch (error) {
      setError(obtenerError(error, 'No se pudo eliminar el gasto'));
    } finally {
      setGuardando(false);
    }
  };

  const totalGastos = gastos.reduce((total, gasto) => total + Number(gasto.monto), 0);

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy">Gestión de gastos</h1>
          <p className="mt-1 text-text-muted">Registra y administra los gastos por proyecto y categoría.</p>
        </div>
        <button type="button" onClick={() => abrirFormulario()} className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal px-4 py-3 font-semibold text-white hover:bg-teal-dark">
          <Plus size={19} /> Nuevo gasto
        </button>
      </header>

      {error && !formularioAbierto && !gastoEliminar && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
      )}
      {mensaje && (
        <div role="status" className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
          {mensaje}
          <button type="button" aria-label="Cerrar mensaje" onClick={() => setMensaje('')}><X size={18} /></button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-teal/10 p-4 text-teal"><Wallet size={28} /></div>
          <div><p className="text-sm text-text-muted">Gastos registrados</p><p className="text-3xl font-bold text-navy">{gastos.length}</p></div>
        </div>
        <div className="flex items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
          <div className="rounded-xl bg-navy/10 p-4 text-navy"><Wallet size={28} /></div>
          <div><p className="text-sm text-text-muted">Total del listado</p><p className="text-2xl font-bold text-navy">{formatearMonto(totalGastos)}</p></div>
        </div>
      </div>

      <div className="grid gap-3 rounded-xl bg-white p-5 shadow-sm lg:grid-cols-5">
        <form onSubmit={buscar} className="flex lg:col-span-2">
          <label htmlFor="buscar-gasto" className="sr-only">Buscar gasto</label>
          <input id="buscar-gasto" value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar por descripción" className="w-full rounded-l-lg border border-gray-300 px-3 py-2 outline-none focus:border-teal" />
          <button type="submit" className="rounded-r-lg bg-teal px-4 text-white" aria-label="Buscar"><Search size={18} /></button>
        </form>
        <select aria-label="Filtrar por proyecto" value={proyectoFiltro} onChange={(e) => setProyectoFiltro(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2">
          <option value="">Todos los proyectos</option>
          {proyectos.map((proyecto) => <option key={proyecto.id} value={proyecto.id}>{proyecto.nombre}</option>)}
        </select>
        <select aria-label="Filtrar por categoría" value={categoriaFiltro} onChange={(e) => setCategoriaFiltro(e.target.value)} className="rounded-lg border border-gray-300 px-3 py-2">
          <option value="">Todas las categorías</option>
          {categorias.map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>)}
        </select>
        <button type="button" onClick={limpiarFiltros} className="rounded-lg border border-gray-300 px-3 py-2 text-navy hover:bg-gray-50">Limpiar filtros</button>
        <label className="text-sm text-text-muted">Desde
          <input type="date" value={fechaDesde} onChange={(e) => setFechaDesde(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-navy" />
        </label>
        <label className="text-sm text-text-muted">Hasta
          <input type="date" value={fechaHasta} min={fechaDesde || undefined} onChange={(e) => setFechaHasta(e.target.value)} className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-navy" />
        </label>
      </div>

      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-gray-200 p-5"><h2 className="text-xl font-semibold text-navy">Listado de gastos</h2></div>
        {cargando ? (
          <p className="p-8 text-center text-text-muted">Cargando gastos...</p>
        ) : gastos.length === 0 ? (
          <p className="p-8 text-center text-text-muted">No se encontraron gastos.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-navy text-white">
                <tr>
                  <th className="px-5 py-4">Descripción</th>
                  <th className="px-5 py-4">Proyecto</th>
                  <th className="px-5 py-4">Categoría</th>
                  <th className="px-5 py-4">Monto</th>
                  <th className="px-5 py-4">Fecha</th>
                  <th className="px-5 py-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {gastos.map((gasto) => (
                  <tr key={gasto.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-navy">{gasto.descripcion}</td>
                    <td className="px-5 py-4 text-text-muted">{gasto.Proyecto?.nombre || '—'}</td>
                    <td className="px-5 py-4 text-text-muted">{gasto.Categoria?.nombre || '—'}</td>
                    <td className="px-5 py-4 font-semibold text-navy">{formatearMonto(gasto.monto)}</td>
                    <td className="px-5 py-4 text-text-muted">{gasto.fecha}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-3">
                        <button type="button" title="Editar gasto" aria-label={`Editar gasto ${gasto.descripcion}`} onClick={() => abrirFormulario(gasto)} className="rounded-lg bg-teal/10 p-2 text-teal hover:bg-teal hover:text-white"><Pencil size={18} /></button>
                        <button type="button" title="Eliminar gasto" aria-label={`Eliminar gasto ${gasto.descripcion}`} onClick={() => { setGastoEliminar(gasto); setError(''); setMensaje(''); }} className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-600 hover:text-white"><Trash2 size={18} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {formularioAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-label={gastoEditar ? 'Editar gasto' : 'Registrar gasto'} className="w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-navy">{gastoEditar ? 'Editar gasto' : 'Nuevo gasto'}</h2>
              <button type="button" aria-label="Cerrar formulario" onClick={cerrarFormulario} className="rounded-lg p-2 text-text-muted hover:bg-gray-100"><X size={20} /></button>
            </div>
            {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <form onSubmit={guardarGasto} className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-navy">Proyecto
                <select required value={formulario.proyecto_id} onChange={(e) => setFormulario({ ...formulario, proyecto_id: e.target.value })} className="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal">
                  <option value="">Seleccione un proyecto</option>
                  {proyectos.map((proyecto) => <option key={proyecto.id} value={proyecto.id}>{proyecto.nombre}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium text-navy">Categoría
                <select required value={formulario.categoria_id} onChange={(e) => setFormulario({ ...formulario, categoria_id: e.target.value })} className="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal">
                  <option value="">Seleccione una categoría</option>
                  {categorias.map((categoria) => <option key={categoria.id} value={categoria.id}>{categoria.nombre}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium text-navy sm:col-span-2">Descripción
                <input required maxLength={255} value={formulario.descripcion} onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })} className="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </label>
              <label className="text-sm font-medium text-navy">Monto
                <input required type="number" min="0" max="9999999999.99" step="0.01" value={formulario.monto} onChange={(e) => setFormulario({ ...formulario, monto: e.target.value })} className="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </label>
              <label className="text-sm font-medium text-navy">Fecha
                <input required type="date" value={formulario.fecha} onChange={(e) => setFormulario({ ...formulario, fecha: e.target.value })} className="mt-2 w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </label>
              <div className="flex justify-end gap-3 pt-3 sm:col-span-2">
                <button type="button" disabled={guardando} onClick={cerrarFormulario} className="rounded-lg border border-gray-300 px-4 py-3 text-navy disabled:opacity-50">Cancelar</button>
                <button type="submit" disabled={guardando} className="rounded-lg bg-teal px-5 py-3 font-semibold text-white hover:bg-teal-dark disabled:opacity-50">
                  {guardando ? 'Guardando...' : gastoEditar ? 'Guardar cambios' : 'Registrar gasto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {gastoEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-label="Confirmar eliminación de gasto" className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-navy">Eliminar gasto</h2>
            <p className="mt-3 text-text-muted">¿Seguro que deseas eliminar “{gastoEliminar.descripcion}”? Esta acción no se puede deshacer.</p>
            {error && <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" disabled={guardando} onClick={() => { setGastoEliminar(null); setError(''); }} className="rounded-lg border border-gray-300 px-4 py-2 text-navy">Cancelar</button>
              <button type="button" disabled={guardando} onClick={eliminarGasto} className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50">{guardando ? 'Eliminando...' : 'Eliminar'}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AdministrarGastos;
