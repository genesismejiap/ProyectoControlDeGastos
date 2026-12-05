import React, { useEffect, useState } from 'react';
import { Pencil, Plus, Tags, Trash2, X } from 'lucide-react';
import axios from 'axios';
import api from '../../servicios/api';

interface Categoria {
  id: number;
  nombre: string;
  descripcion: string | null;
}

interface FormularioCategoria {
  nombre: string;
  descripcion: string;
}

//esto es para inicializar el formulario con valores vacíos

const formularioVacio: FormularioCategoria = { nombre: '', descripcion: '' };

// Función para obtener un mensaje de error a partir de unmensaje predeterminado
const obtenerError = (error: unknown, predeterminado: string) => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.errores?.[0]?.msg ||
      error.response?.data?.mensaje ||
      predeterminado;
  }

  return predeterminado;
};

// Componente principal para administrar categorías
const AdministrarCategorias: React.FC = () => {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [recarga, setRecarga] = useState(0);
  const [categoriaEditar, setCategoriaEditar] = useState<Categoria | null>(null);
  const [categoriaEliminar, setCategoriaEliminar] = useState<Categoria | null>(null);
  const [formulario, setFormulario] = useState<FormularioCategoria>(formularioVacio);
  const [formularioAbierto, setFormularioAbierto] = useState(false);
  const [error, setError] = useState('');
  const [mensaje, setMensaje] = useState('');

  useEffect(() => {
    let activo = true;

    const consultar = async () => {
      setCargando(true);
      setError('');
      try {
        const respuesta = await api.get('/categorias');
        if (activo) setCategorias(respuesta.data.categorias);
      } catch (error) {
        if (activo) setError(obtenerError(error, 'No se pudieron consultar las categorías'));
      } finally {
        if (activo) setCargando(false);
      }
    };

    void consultar();
    return () => {
      activo = false;
    };
  }, [recarga]);

  const abrirFormulario = (categoria?: Categoria) => {
    setCategoriaEditar(categoria ?? null);
    setFormulario(categoria
      ? { nombre: categoria.nombre, descripcion: categoria.descripcion ?? '' }
      : formularioVacio);
    setFormularioAbierto(true);
    setError('');
    setMensaje('');
  };

  //funcion para cerrar el form
  const cerrarFormulario = () => {
    setFormularioAbierto(false);
    setCategoriaEditar(null);
    setFormulario(formularioVacio);
    setError('');
  };


  //funcion paara guardar la categoria, ya sea nueva o editada
  const guardarCategoria = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setGuardando(true);
    setError('');

    const datos = {
      nombre: formulario.nombre.trim(),
      descripcion: formulario.descripcion.trim() || null
    };

    try {
      const respuesta = categoriaEditar
        ? await api.put(`/categorias/actualizar/${categoriaEditar.id}`, datos)
        : await api.post('/categorias/guardar', datos);
      setMensaje(respuesta.data.mensaje || 'Categoría guardada correctamente');
      cerrarFormulario();
      setRecarga((valor) => valor + 1);
    } catch (error) {
      setError(obtenerError(error, 'No se pudo guardar la categoría'));
    } finally {
      setGuardando(false);
    }
  };

  const eliminarCategoria = async () => {
    if (!categoriaEliminar) return;
    setGuardando(true);
    setError('');

    try {
      const respuesta = await api.delete(`/categorias/eliminar/${categoriaEliminar.id}`);
      setMensaje(respuesta.data.mensaje || 'Categoría eliminada correctamente');
      setCategoriaEliminar(null);
      setRecarga((valor) => valor + 1);
    } catch (error) {
      setError(obtenerError(error, 'No se pudo eliminar la categoría'));
    } finally {
      setGuardando(false);
    }
  };

  return (
    <section className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-navy">Gestión de categorías</h1>
          <p className="mt-1 text-text-muted">Administra las categorías disponibles en el sistema.</p>
        </div>
        <button type="button" onClick={() => abrirFormulario()} className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal px-4 py-3 font-semibold text-white hover:bg-teal-dark">
          <Plus size={19} /> Nueva categoría
        </button>
      </header>

      {error && !formularioAbierto && !categoriaEliminar && (
        <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">{error}</div>
      )}
      {mensaje && (
        <div role="status" className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-4 text-green-700">
          {mensaje}
          <button type="button" aria-label="Cerrar mensaje" onClick={() => setMensaje('')}><X size={18} /></button>
        </div>
      )}

      <div className="flex max-w-sm items-center gap-4 rounded-xl bg-white p-5 shadow-sm">
        <div className="rounded-xl bg-teal/10 p-4 text-teal"><Tags size={28} /></div>
        <div>
          <p className="text-sm text-text-muted">Categorías registradas</p>
          <p className="text-3xl font-bold text-navy">{categorias.length}</p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl bg-white shadow-sm">
        <div className="border-b border-gray-200 p-5">
          <h2 className="text-xl font-semibold text-navy">Listado de categorías</h2>
        </div>
        {cargando ? (
          <p className="p-8 text-center text-text-muted">Cargando categorías...</p>
        ) : categorias.length === 0 ? (
          <p className="p-8 text-center text-text-muted">Aún no hay categorías registradas.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-navy text-white">
                <tr>
                  <th className="px-5 py-4">Nombre</th>
                  <th className="px-5 py-4">Descripción</th>
                  <th className="px-5 py-4 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {categorias.map((categoria) => (
                  <tr key={categoria.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="px-5 py-4 font-medium text-navy">{categoria.nombre}</td>
                    <td className="px-5 py-4 text-text-muted">{categoria.descripcion || '—'}</td>
                    <td className="px-5 py-4">
                      <div className="flex justify-center gap-3">
                        <button type="button" title="Editar categoría" aria-label={`Editar ${categoria.nombre}`} onClick={() => abrirFormulario(categoria)} className="rounded-lg bg-teal/10 p-2 text-teal hover:bg-teal hover:text-white">
                          <Pencil size={18} />
                        </button>
                        <button
                          type="button"
                          title="Eliminar categoría"
                          aria-label={`Eliminar ${categoria.nombre}`}
                          onClick={() => { setCategoriaEliminar(categoria); setError(''); setMensaje(''); }}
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

      {formularioAbierto && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-label={categoriaEditar ? 'Editar categoría' : 'Registrar categoría'} className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-bold text-navy">{categoriaEditar ? 'Editar categoría' : 'Registrar categoría'}</h2>
              <button type="button" aria-label="Cerrar" disabled={guardando} onClick={cerrarFormulario} className="text-gray-500 disabled:opacity-50"><X size={22} /></button>
            </div>
            {error && <div role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <form onSubmit={guardarCategoria} className="space-y-4">
              <div>
                <label htmlFor="categoria-nombre" className="mb-2 block font-medium text-navy">Nombre</label>
                <input id="categoria-nombre" value={formulario.nombre} onChange={(e) => setFormulario({ ...formulario, nombre: e.target.value })} maxLength={100} required className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </div>
              <div>
                <label htmlFor="categoria-descripcion" className="mb-2 block font-medium text-navy">Descripción</label>
                <textarea id="categoria-descripcion" value={formulario.descripcion} onChange={(e) => setFormulario({ ...formulario, descripcion: e.target.value })} rows={3} className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-teal" />
              </div>
              <div className="flex justify-end gap-3 pt-3">
                <button type="button" disabled={guardando} onClick={cerrarFormulario} className="rounded-lg border border-gray-300 px-4 py-3 text-navy disabled:opacity-50">Cancelar</button>
                <button type="submit" disabled={guardando} className="rounded-lg bg-teal px-5 py-3 font-semibold text-white hover:bg-teal-dark disabled:opacity-50">
                  {guardando ? 'Guardando...' : categoriaEditar ? 'Guardar cambios' : 'Registrar categoría'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {categoriaEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div role="dialog" aria-modal="true" aria-label="Confirmar eliminación de categoría" className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h2 className="text-xl font-bold text-navy">Eliminar categoría</h2>
            <p className="mt-3 text-text-muted">¿Seguro que deseas eliminar “{categoriaEliminar.nombre}”? Esta acción no se puede deshacer.</p>
            {error && <div role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</div>}
            <div className="mt-6 flex justify-end gap-3">
              <button type="button" disabled={guardando} onClick={() => { setCategoriaEliminar(null); setError(''); }} className="rounded-lg border border-gray-300 px-4 py-2 text-navy">Cancelar</button>
              <button type="button" disabled={guardando} onClick={eliminarCategoria} className="rounded-lg bg-red-600 px-4 py-2 font-semibold text-white disabled:opacity-50">{guardando ? 'Eliminando...' : 'Eliminar'}</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default AdministrarCategorias;
