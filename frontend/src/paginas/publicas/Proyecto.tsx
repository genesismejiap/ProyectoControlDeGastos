
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, MapPin, Building2, ArrowRight } from 'lucide-react';
import api from '../../servicios/api';

// Interfaz de los proyectos públicos
interface ProyectoPublico {
    id: number;
    nombre: string;
    descripcion: string | null;
    ubicacion: string | null;
    imagen_id: number | null;
}

export const Proyecto: React.FC = () => {

    const [proyectos, setProyectos] = useState<ProyectoPublico[]>([]);
    const [busqueda, setBusqueda] = useState('');
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState('');

    // Consultar los proyectos publicados
    useEffect(() => {

        const consultarProyectos = async () => {
            try {
                const respuesta = await api.get('/proyectos/publicos');

                setProyectos(respuesta.data.proyectos);

            } catch {
                setError('No se pudieron cargar los proyectos.');
            } finally {
                setCargando(false);
            }
        };

        void consultarProyectos();

    }, []);

    // Filtrar proyectos por nombre
    const proyectosFiltrados = proyectos.filter((proyecto) =>
        proyecto.nombre.toLowerCase().includes(
            busqueda.trim().toLowerCase()
        )
    );

    return (
        <div className="min-h-screen bg-cream">

            {/* Encabezado de la página */}
            <section className="mx-auto max-w-7xl px-6 pt-32 pb-10">

                <h1 className="text-4xl font-bold text-navy md:text-5xl">
                    Nuestros proyectos
                </h1>

                <p className="mt-4 max-w-2xl text-text-muted">
                    Conoce nuestros trabajos de diseño,
                    planificación y arquitectura, desarrollados
                    para responder a las necesidades de cada proyecto.
                </p>

                <div className="mt-5 h-1 w-16 bg-teal" />

            </section>

            {/* Catálogo de proyectos */}
            <section className="mx-auto max-w-7xl px-6 pb-20">

                {/* Buscador */}
                <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">

                    <div className="relative w-full sm:max-w-md">

                        <Search
                            size={20}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted"
                        />

                        <input
                            type="search"
                            aria-label="Buscar proyectos por nombre"
                            placeholder="Buscar proyecto por nombre..."
                            value={busqueda}
                            onChange={(e) => setBusqueda(e.target.value)}
                            className="w-full rounded-md border border-gray-300 bg-white py-3 pl-12 pr-4 outline-none focus:border-teal"
                        />

                    </div>

                    {!cargando && !error && (
                        <p className="text-sm text-text-muted">
                            {proyectosFiltrados.length} proyectos encontrados
                        </p>
                    )}

                </div>

                {/* Estado de carga */}
                {cargando && (
                    <div className="py-20 text-center text-text-muted">
                        Cargando proyectos...
                    </div>
                )}

                {/* Mensaje de error */}
                {error && (
                    <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-5 text-red-700">
                        {error}
                    </div>
                )}

                {/* Cuando no hay proyectos */}
                {!cargando && !error && proyectosFiltrados.length === 0 && (
                    <div className="rounded-lg border border-gray-200 bg-white px-6 py-16 text-center">

                        <Building2
                            size={48}
                            className="mx-auto mb-4 text-teal"
                        />

                        <h2 className="text-xl font-semibold text-navy">
                            {busqueda
                                ? 'No se encontraron proyectos'
                                : 'Próximamente nuevos proyectos'}
                        </h2>

                        <p className="mt-2 text-text-muted">
                            {busqueda
                                ? 'Intenta realizar una búsqueda diferente.'
                                : 'Estamos preparando nuestro catálogo de proyectos.'}
                        </p>

                        {busqueda && (
                            <button
                                type="button"
                                onClick={() => setBusqueda('')}
                                className="mt-5 font-semibold text-teal hover:text-teal-dark"
                            >
                                Limpiar búsqueda
                            </button>
                        )}

                    </div>
                )}

                {/* Tarjetas de proyectos */}
                {!cargando && !error && (
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">

                        {proyectosFiltrados.map((proyecto) => (

                            <article
                                key={proyecto.id}
                                className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm transition-shadow hover:shadow-lg"
                            >

                                {/* Espacio provisional para la imagen */}
                                {/* Imagen del proyecto */}
                                <div className="relative h-60 overflow-hidden bg-navy-soft">

                                    {/* Imagen provisional */}
                                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-seafoam">

                                        <Building2 size={48} />

                                        <span className="text-sm">
                                            Imagen del proyecto
                                        </span>

                                    </div>

                                    {/* Imagen registrada en la base de datos */}
                                    {proyecto.imagen_id && (
                                        <img
                                            src={`${import.meta.env.VITE_API_URL}/proyectos/publicos/${proyecto.id}/imagen`}
                                            alt={proyecto.nombre}
                                            className="relative h-full w-full object-cover"
                                            loading="lazy"
                                            onError={(e) => {
                                                e.currentTarget.style.display = 'none';
                                            }}
                                        />
                                    )}

                                </div>

                                {/* Información del proyecto */}
                                <div className="p-6">

                                    <h2 className="text-xl font-bold text-navy">
                                        {proyecto.nombre}
                                    </h2>

                                    {proyecto.ubicacion && (
                                        <div className="mt-3 flex items-center gap-2 text-sm text-teal">

                                            <MapPin size={17} />

                                            <span>
                                                {proyecto.ubicacion}
                                            </span>

                                        </div>
                                    )}

                                    <p className="mt-4 leading-relaxed text-text-muted">
                                        {proyecto.descripcion ||
                                            'Proyecto de Taruma Arquitectos.'}
                                    </p>

                                </div>

                            </article>

                        ))}

                    </div>
                )}

            </section>

            {/* Sección de contacto */}
            <section className="bg-navy px-6 py-16 text-center">

                <h2 className="text-3xl font-bold text-white">
                    ¿Tenés un proyecto en mente?
                </h2>

                <p className="mx-auto mt-4 max-w-xl text-seafoam">
                    Comunícate con nosotros para conocer nuestros
                    servicios y conversar sobre tu próximo proyecto.
                </p>

                <Link
                    to="/contacto"
                    className="mt-7 inline-flex items-center gap-2 rounded-md bg-teal px-6 py-3 font-semibold text-white transition-colors hover:bg-teal-dark"
                >
                    Contáctanos
                    <ArrowRight size={19} />
                </Link>

            </section>

        </div>
    );
};

export default Proyecto;
