import React, { useEffect, useState } from 'react';
import { FolderKanban, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import axios from 'axios';
import api from '../../servicios/api';


// Definición de la interfaz para un proyecto
interface Proyecto {
  id: number;
  nombre: string;
  descripcion: string | null;
  ubicacion: string | null;
  presupuesto: number | string;
  fecha_inicio: string | null;
  fecha_fin: string | null;
  imagen_id: number | null;
  publicado: boolean;
}

interface ImagenProyecto {
  id: number;
  nombre_original: string;
}

interface FormularioProyecto {
  nombre: string;
  descripcion: string;
  ubicacion: string;
  presupuesto: string;
  fecha_inicio: string;
  fecha_fin: string;
  imagen_id: string;
  publicado: boolean;
}

const formularioVacio: FormularioProyecto = {
  nombre: '',
  descripcion: '',
  ubicacion: '',
  presupuesto: '0',
  fecha_inicio: '',
  fecha_fin: '',
  imagen_id: '',
  publicado: false
};

// Función para obtener un mensaje de error a partir de un mensaje
const obtenerError = (error: unknown, predeterminado: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.errores?.[0]?.msg ||
      error.response?.data?.mensaje ||
      predeterminado;
  }

  return predeterminado;
};

const AdministrarProyectos: React.FC = () => {
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [recarga, setRecarga] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [busquedaAplicada, setBusquedaAplicada] = useState('');
  const [proyectoEditar, setProyectoEditar] = useState<Proyecto | null>(null);
  const [proyectoEliminar, setProyectoEliminar] = useState<Proyecto | null>(null);
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [formulario, setFormulario] = useState<FormularioProyecto>(formularioVacio);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [imagenes, setImagenes] = useState<ImagenProyecto[]>([]);
  const [cargandoImagenes, setCargandoImagenes] = useState(false);
  const [errorImagenes, setErrorImagenes] = useState('');

  useEffect(() => {
    if (!formularioAbierto) return;
    let activo = true;
    setImagenes([]);
    setCargandoImagenes(true);
    setErrorImagenes('');
    const consultarImagenes = async () => {
      try {
        const respuesta = await api.get('/imagenes');
        if (activo) setImagenes(respuesta.data.imagenes);
      } catch (error) {
        if (activo) setErrorImagenes(obtenerError(error, 'No se pudieron consultar las imágenes'));
      } finally {
        if (activo) setCargandoImagenes(false);
      }
    };
    void consultarImagenes();
    return () => { activo = false; };
  }, [formularioAbierto]);

  useEffect(() => {
    let activo = true;

    // Función para consultar los proyectos desde la API

    const consultar = async () => {
      setCargando(true);
      setError('');

      try {
        const respuesta = busquedaAplicada
          ? await api.get('/proyectos/buscar', { params: { nombre: busquedaAplicada } })
          : await api.get('/proyectos');

        if (activo) {
          setProyectos(busquedaAplicada ? respuesta.data : respuesta.data.proyectos);
        }
      } catch (error) {
        if (!activo) return;

        if (axios.isAxiosError(error) && error.response?.status === 404 && busquedaAplicada) {
          setProyectos([]);
          return;
        }

        setError(obtenerError(error, 'No se pudieron consultar los proyectos'));
      } finally {
        if (activo) setCargando(false);
      }
    };

    void consultar();
    return () => {
      activo = false;
    };
  }, [busquedaAplicada, recarga]);

  // Función para abrir el formulario de registro o edición de proyecto
  const abrirFormulario = (proyecto?: Proyecto) => {
    setProyectoEditar(proyecto ?? null);
    setFormularioAbierto(true);
    setFormulario(proyecto ? {
      nombre: proyecto.nombre,
      descripcion: proyecto.descripcion ?? '',
      ubicacion: proyecto.ubicacion ?? '',
      presupuesto: String(proyecto.presupuesto),
      fecha_inicio: proyecto.fecha_inicio ?? '',
      fecha_fin: proyecto.fecha_fin ?? '',
      imagen_id: proyecto.imagen_id == null ? '' : String(proyecto.imagen_id),
      publicado: Boolean(proyecto.publicado)
    } : formularioVacio);
    setError('');
    setMensaje('');
  };

  const guardarProyecto = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setGuardando(true);
    setError('');

    const datos = {
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim() || null,
      ubicacion: formulario.ubicacion.trim() || null,
      presupuesto: Number(formulario.presupuesto),
      fecha_inicio: formulario.fecha_inicio || null,
      fecha_fin: formulario.fecha_fin || null,
      imagen_id: formulario.imagen_id ? Number(formulario.imagen_id) : null,
      publicado: formulario.publicado
    };

    try {
      const respuesta = proyectoEditar
        ? await api.put(`/proyectos/${proyectoEditar.id}`, datos)
        : await api.post('/proyectos', datos);

      setMensaje(respuesta.data.mensaje || 'Proyecto guardado correctamente');
      setFormularioAbierto(false);
      setProyectoEditar(null);
      setBusqueda('');
      setBusquedaAplicada('');
      setRecarga((valor) => valor + 1);
    } catch (error) {
      setError(obtenerError(error, 'No se pudo guardar el proyecto'));
    } finally {
      setGuardando(false);
    }
  };
  // Función para eliminar un proyecto

  const eliminarProyecto = async () => {
    if (!proyectoEliminar) return;

    setGuardando(true);
    setError('');
    try {
      const respuesta = await api.delete(`/proyectos/${proyectoEliminar.id}`);
      setMensaje(respuesta.data.mensaje || 'Proyecto eliminado correctamente');
      setProyectoEliminar(null);
      setBusqueda('');
      setBusquedaAplicada('');
      setRecarga((valor) => valor + 1);
    } catch (error) {
      setError(obtenerError(error, 'No se pudo eliminar el proyecto'));
    } finally {
      setGuardando(false);
    }
  };
// Función para buscar proyectos por nombre
  const buscarProyectos = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setMensaje('');
    setBusquedaAplicada(busqueda.trim());
  };

  const limpiarBusqueda = () => {
    setBusqueda('');
    setBusquedaAplicada('');
    setError('');
  };

  const proyectoEnEdicion = proyectoEditar !== null;
  const mostrarFormulario = formularioAbierto;

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy">Gestión de proyectos</h1>
          <p className="mt-1 text-text-muted">Registra, consulta y administra los proyectos.</p>
        </div>
        <button
          type="button"
          onClick={() => abrirFormulario()}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal px-4 py-3 font-semibold text-white hover:bg-teal-dark"
        >
          <Plus size={19} /> Nuevo proyecto
        </button>
      </header>

      {error && !mostrarFormulario && !proyectoEliminar && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
      )}
      {mensaje && (
        <div role="status" className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
          {mensaje}
          <button type="button" aria-label="Cerrar mensaje" onClick={() => setMensaje('')}><X size={18} /></button>
        </div>
      )}

      <div className="flex max-w-sm items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
        <div className="rounded-xl bg-teal/10 p-4 text-teal"><FolderKanban size={28} /></div>
        <div>
          <p className="text-sm text-text-muted">Proyectos encontrados</p>
          <p className="text-3xl font-bold text-navy">{proyectos.length}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-gray-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-xl font-semibold text-navy">Listado de proyectos</h2>
          <form onSubmit={buscarProyectos} className="flex gap-2">
            <label className="sr-only" htmlFor="buscar-proyecto">Buscar proyecto por nombre</label>
            <input
              id="buscar-proyecto"
              type="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre"
              className="min-w-0 rounded-lg border border-gray-300 px-3 py-2 outline-none focus:border-teal"
            />
            <button type="submit" aria-label="Buscar proyectos" className="rounded-lg bg-navy px-3 text-white hover:bg-navy-soft">
              <Search size={19} />
            </button>
            {busquedaAplicada && (
              <button type="button" onClick={limpiarBusqueda} className="rounded-lg border border-gray-300 px-3 text-sm text-navy">
                Limpiar
              </button>
            )}
          </form>
        </div>

        {cargando ? (
          <p className="p-8 text-center text-text-muted">Cargando proyectos...</p>
        ) : proyectos.length === 0 ? (
          <p className="p-8 text-center text-text-muted">
            {busquedaAplicada ? 'No se encontraron proyectos con ese nombre.' : 'Aún no hay proyectos registrados.'}
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-navy text-white">
                <tr>
                  <th className="px-5 py-4">Proyecto</th>
                  <th className="px-5 py-4">Ubicación</th>
                  <th className="px-5 py-4">Presupuesto</th>
                  <th className="px-5 py-4">Fechas</th>
                  <th className="px-5 py-4">Estado</th>
                  <th className="px-5 py-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {proyectos.map((proyecto) => (
                  <tr key={proyecto.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-5 py-4">
                      <p className="font-medium text-navy">{proyecto.nombre}</p>
                      {proyecto.descripcion && <p className="mt-1 max-w-xs text-sm text-text-muted">{proyecto.descripcion}</p>}
                    </td>
                    <td className="px-5 py-4 text-text-muted">{proyecto.ubicacion || '—'}</td>
                    <td className="px-5 py-4 text-text-muted">
                      {Number(proyecto.presupuesto).toLocaleString('es-HN', { style: 'currency', currency: 'HNL' })}
                    </td>
                    <td className="px-5 py-4 text-sm text-text-muted">
                      {proyecto.fecha_inicio || '—'}{proyecto.fecha_fin ? ` – ${proyecto.fecha_fin}` : ''}
                    </td>
                    <td className="px-5 py-4">
                      <span className={proyecto.publicado ? "rounded-full bg-green-50 px-3 py-1 text-sm text-green-700" : "rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-600"}>
                        {proyecto.publicado ? "Publicado" : "Privado"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-3">
                        <button type="button" title="Editar proyecto" aria-label={`Editar ${proyecto.nombre}`} onClick={() => abrirFormulario(proyecto)} className="rounded-lg bg-teal/10 p-2 text-teal hover:bg-teal hover:text-white">
                          <Pencil size={18} />
                        </button>
                        <button
                          type="button"
                          title="Eliminar proyecto"
                          aria-label={`Eliminar ${proyecto.nombre}`}
                          onClick={() => { setProyectoEliminar(proyecto); setError(''); setMensaje(''); }}
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-600 hover:text-white"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {mostrarFormulario && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-label={proyectoEnEdicion ? 'Editar proyecto' : 'Registrar proyecto'} className="my-auto w-full max-w-2xl rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-navy">{proyectoEnEdicion ? 'Editar proyecto' : 'Registrar proyecto'}</h2>
              <button type="button" aria-label="Cerrar" disabled={guardando} onClick={() => { setFormularioAbierto(false); setProyectoEditar(null); setFormulario(formularioVacio); setError(''); }} className="text-gray-500 disabled:opacity-50">
                <X size={22} />
              </button>
            </div>
            {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <form onSubmit={guardarProyecto} className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="proyecto-nombre" className="mb-2 block font-medium text-navy">Nombre</label>
                <input id="proyecto-nombre" value={formulario.nombre} onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })} maxLength={150} required className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="proyecto-descripcion" className="mb-2 block font-medium text-navy">Descripción</label>
                <textarea id="proyecto-descripcion" value={formulario.descripcion} onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })} rows={3} className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </div>
              <div>
                <label htmlFor="proyecto-ubicacion" className="mb-2 block font-medium text-navy">Ubicación</label>
                <input id="proyecto-ubicacion" value={formulario.ubicacion} onChange={(e) => setFormulario({ ...formulario, ubicacion: e.target.value })} maxLength={150} className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </div>
              <div>
                <label htmlFor="proyecto-presupuesto" className="mb-2 block font-medium text-navy">Presupuesto (HNL)</label>
                <input id="proyecto-presupuesto" type="number" min="0" step="0.01" value={formulario.presupuesto} onChange={(e) => setFormulario({ ...formulario, presupuesto: e.target.value })} required className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </div>
              <div>
                <label htmlFor="proyecto-inicio" className="mb-2 block font-medium text-navy">Fecha de inicio</label>
                <input id="proyecto-inicio" type="date" value={formulario.fecha_inicio} onChange={(e) => setFormulario({ ...formulario, fecha_inicio: e.target.value })} className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </div>
              <div>
                <label htmlFor="proyecto-fin" className="mb-2 block font-medium text-navy">Fecha de finalización</label>
                <input id="proyecto-fin" type="date" min={formulario.fecha_inicio || undefined} value={formulario.fecha_fin} onChange={(e) => setFormulario({ ...formulario, fecha_fin: e.target.value })} className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="proyecto-imagen" className="mb-2 block font-medium text-navy">Imagen del proyecto</label>
                <select id="proyecto-imagen" value={formulario.imagen_id} disabled={guardando || cargandoImagenes || !!errorImagenes} onChange={(e) => setFormulario({ ...formulario, imagen_id: e.target.value })} className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal">
                  <option value="">Sin imagen</option>
                  {formulario.imagen_id && !imagenes.some((imagen) => String(imagen.id) === formulario.imagen_id) && (
                    <option value={formulario.imagen_id}>Imagen asociada actualmente (ID {formulario.imagen_id})</option>
                  )}
                  {imagenes.map((imagen) => (
                    <option key={imagen.id} value={String(imagen.id)}>{imagen.nombre_original}</option>
                  ))}
                </select>
                <p className="mt-1 text-sm text-text-muted">{cargandoImagenes ? 'Cargando imágenes...' : 'Selecciona una imagen autorizada para el catálogo. Puedes subir imágenes desde el módulo de archivos.'}</p>
                {errorImagenes && <p role="alert" className="mt-1 text-sm text-red-700">{errorImagenes}</p>}
              </div>
              <div className="sm:col-span-2 rounded-lg border border-gray-200 p-4">
                <label className="flex items-center gap-3 font-medium text-navy">
                  <input type="checkbox" checked={formulario.publicado} disabled={guardando} onChange={(e) => setFormulario({ ...formulario, publicado: e.target.checked })} className="h-4 w-4 accent-teal" />
                  Publicar en el catálogo público
                </label>
                <p className="mt-2 text-sm text-text-muted">Al publicar, el nombre, descripción, ubicación e imagen autorizada podrán ser visibles para los visitantes. Revisa que no contengan información privada.</p>
              </div>
              <div className="flex justify-end gap-3 pt-3 sm:col-span-2">
                <button type="button" disabled={guardando} onClick={() => { setFormularioAbierto(false); setProyectoEditar(null); setFormulario(formularioVacio); setError(''); }} className="rounded-lg border border-gray-300 px-4 py-3 text-navy disabled:opacity-50">Cancelar</button>
                <button type="submit" disabled={guardando} className="rounded-lg bg-teal px-5 py-3 font-semibold text-white hover:bg-teal-dark disabled:opacity-50">
                  {guardando ? 'Guardando...' : proyectoEnEdicion ? 'Guardar cambios' : 'Registrar proyecto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {proyectoEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-label="Confirmar eliminación de proyecto" className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-navy">Eliminar proyecto</h2>
            <p className="mt-3 text-text-muted">¿Seguro que deseas eliminar “{proyectoEliminar.nombre}”? Esta acción no se puede deshacer.</p>
            {error && <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" disabled={guardando} onClick={() => { setProyectoEliminar(null); setError(''); }} className="rounded-lg border border-gray-300 px-4 py-2 text-navy">Cancelar</button>
              <button type="button" disabled={guardando} onClick={eliminarProyecto} className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50">{guardando ? 'Eliminando...' : 'Eliminar'}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

//exportacion del componente de admin de los proyectos
export default AdministrarProyectos;
