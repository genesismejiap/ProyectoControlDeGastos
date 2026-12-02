import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  PencilRuler,
  HardHat
} from 'lucide-react';

export const Inicio: React.FC = () => {
  return (
    <div className="bg-cream">

      {/* Portada principal */}
      <section
        className="relative min-h-screen flex items-center bg-cover bg-center"
        style={{
          backgroundImage: "url('/img/proyecto-1.jpg')"
        }}
      >
        <div className="absolute inset-0 bg-navy/75"></div>

        <div className="relative max-w-7xl mx-auto w-full px-6 py-32">

          <div className="max-w-3xl">

            <p className="text-seafoam uppercase tracking-widest mb-4">
              Taruma Arquitectos
            </p>

            <h1 className="text-3xl sm:text-4xl md:text-6xl font-bold text-white leading-tight mb-6">
              Diseñamos espacios,
              construimos ideas
            </h1>

            <p className="text-gray-200 text-lg md:text-xl mb-8">
              Transformamos ideas en espacios funcionales,
              innovadores y adaptados a las necesidades
              de nuestros clientes.
            </p>

            <div className="flex flex-col sm:flex-row gap-4">

              <Link
                to="/proyectos"
                className="bg-teal hover:bg-teal-dark text-white px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
              >
                Ver proyectos
                <ArrowRight size={20} />
              </Link>

              <Link
                to="/servicios"
                className="border border-white text-white hover:bg-white hover:text-navy px-6 py-3 rounded-lg transition-colors"
              >
                Nuestros servicios
              </Link>

            </div>
          </div>
        </div>
      </section>

      {/* Sobre nosotros */}
      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

          <img
            src="/img/proyecto-2.jpg"
            alt="Proyecto arquitectónico"
            className="w-full h-56 sm:h-72 md:h-80 object-cover rounded-xl shadow-lg"
          />

          <div>

            <p className="text-teal font-semibold uppercase tracking-wider mb-3">
              Sobre nosotros
            </p>

            <h2 className="text-3xl md:text-4xl font-bold text-navy mb-5">
              Arquitectura con propósito
            </h2>

            <p className="text-text-muted mb-6">
              En Taruma Arquitectos buscamos desarrollar
              propuestas arquitectónicas que combinen
              creatividad, funcionalidad y calidad,
              brindando soluciones adaptadas a cada proyecto.
            </p>

            <Link
              to="/nosotros"
              className="inline-flex items-center gap-2 text-teal font-semibold hover:underline"
            >
              Conocé más sobre nosotros
              <ArrowRight size={20} />
            </Link>

          </div>
        </div>
      </section>

      {/* Servicios */}
      <section className="bg-white py-20 px-6">

        <div className="max-w-7xl mx-auto">

          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-navy mb-4">
              Nuestros servicios
            </h2>

            <p className="text-text-muted">
              Soluciones para cada etapa de tu proyecto.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

            <div className="bg-cream rounded-xl p-8 shadow-sm">
              <PencilRuler
                size={40}
                className="text-teal mb-5"
              />

              <h3 className="text-xl font-bold text-navy mb-3">
                Diseño arquitectónico
              </h3>

              <p className="text-text-muted">
                Diseño de espacios funcionales y propuestas
                adaptadas a las necesidades del cliente.
              </p>
            </div>

            <div className="bg-cream rounded-xl p-8 shadow-sm">
              <Building2
                size={40}
                className="text-teal mb-5"
              />

              <h3 className="text-xl font-bold text-navy mb-3">
                Planificación de proyectos
              </h3>

              <p className="text-text-muted">
                Organización y planificación de proyectos
                arquitectónicos.
              </p>
            </div>

            <div className="bg-cream rounded-xl p-8 shadow-sm">
              <HardHat
                size={40}
                className="text-teal mb-5"
              />

              <h3 className="text-xl font-bold text-navy mb-3">
                Supervisión de obras
              </h3>

              <p className="text-text-muted">
                Seguimiento de proyectos durante
                su proceso de ejecución.
              </p>
            </div>

          </div>

          <div className="text-center mt-10">

            <Link
              to="/servicios"
              className="inline-block bg-teal hover:bg-teal-dark text-white px-6 py-3 rounded-lg transition-colors"
            >
              Ver todos los servicios
            </Link>

          </div>
        </div>
      </section>

      {/* Proyectos destacados */}
      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="text-center mb-12">

          <h2 className="text-3xl md:text-4xl font-bold text-navy mb-4">
            Proyectos destacados
          </h2>

          <p className="text-text-muted">
            Conocé nuestras propuestas arquitectónicas.
          </p>

        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

          <div className="bg-white rounded-xl overflow-hidden shadow-md">

            <img
              src="/img/complejo-habitacional-lipidario.png"
              alt="Complejo habitacional"
              className="w-full h-64 object-cover"
            />

            <div className="p-6">
              <h3 className="text-xl font-bold text-navy">
                Complejo habitacional
              </h3>
            </div>

          </div>

          <div className="bg-white rounded-xl overflow-hidden shadow-md">

            <img
              src="/img/complejo-turistico-colonial.png"
              alt="Complejo turístico colonial"
              className="w-full h-64 object-cover"
            />

            <div className="p-6">
              <h3 className="text-xl font-bold text-navy">
                Complejo turístico colonial
              </h3>
            </div>

          </div>

        </div>

        <div className="text-center mt-10">

          <Link
            to="/proyectos"
            className="inline-flex items-center gap-2 text-teal font-semibold hover:underline"
          >
            Explorar proyectos
            <ArrowRight size={20} />
          </Link>

        </div>
      </section>

      {/* Contacto */}
      <section className="bg-navy text-white py-16 px-6 text-center">

        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          ¿Tenés un proyecto en mente?
        </h2>

        <p className="text-gray-300 mb-8">
          Contactanos y conversemos sobre tus ideas.
        </p>

        <Link
          to="/contacto"
          className="inline-block bg-teal hover:bg-teal-dark text-white px-8 py-3 rounded-lg transition-colors"
        >
          Contactanos
        </Link>

      </section>

    </div>
  );
};

export default Inicio;