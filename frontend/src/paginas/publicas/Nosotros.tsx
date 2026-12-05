import React from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  Eye,
  Lightbulb,
  Handshake,
  ShieldCheck,
  Users,
  ArrowRight
} from 'lucide-react';

const valores = [
  {
    nombre: 'Creatividad',
    descripcion: 'Buscamos soluciones innovadoras que respondan a las necesidades de cada proyecto.',
    icono: Lightbulb
  },
  {
    nombre: 'Compromiso',
    descripcion: 'Trabajamos con responsabilidad y dedicación durante cada etapa del proyecto.',
    icono: Handshake
  },
  {
    nombre: 'Calidad',
    descripcion: 'Cuidamos los detalles para lograr espacios funcionales y bien diseñados.',
    icono: ShieldCheck
  },
  {
    nombre: 'Trabajo en equipo',
    descripcion: 'Promovemos la comunicación y colaboración para alcanzar objetivos comunes.',
    icono: Users
  }
];

export const Nosotros: React.FC = () => {
  return (
    <div className="bg-cream text-navy">

      {/* Encabezado */}
      <section className="bg-navy text-white pt-40 pb-16 px-6 text-center">

        <p className="text-seafoam uppercase tracking-widest mb-3">
          Conocé nuestra empresa
        </p>

        <h1 className="text-4xl md:text-5xl font-bold mb-4">
          Sobre nosotros
        </h1>

        <p className="text-gray-300 max-w-2xl mx-auto">
          Diseñamos espacios pensando en las personas,
          sus necesidades y el entorno que las rodea.
        </p>

      </section>

      {/* Presentación de la empresa */}
      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">

          <img
            src="/img/proyecto-1.jpg"
            alt="Diseño arquitectónico"
            className="w-full h-80 md:h-96 object-cover rounded-xl shadow-lg"
          />

          <div>

            <p className="text-teal font-semibold uppercase tracking-wider mb-3">
              Quiénes somos
            </p>

            <h2 className="text-3xl md:text-4xl font-bold mb-5">
              Taruma Arquitectos
            </h2>

            <p className="text-text-muted leading-relaxed mb-4">
              Somos una empresa orientada al diseño,
              planificación y desarrollo de proyectos
              arquitectónicos, enfocada en crear espacios
              funcionales y adaptados a las necesidades
              de nuestros clientes.
            </p>

            <p className="text-text-muted leading-relaxed">
              Nuestro enfoque combina creatividad,
              conocimientos técnicos y planificación
              para transformar ideas en propuestas
              arquitectónicas que aporten valor a cada
              proyecto.
            </p>

          </div>

        </div>

      </section>

      {/* Misión y visión */}
      <section className="bg-white py-20 px-6">

        <div className="max-w-7xl mx-auto">

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

            {/* Misión */}
            <div className="bg-cream rounded-xl p-8 shadow-sm">

              <Target size={45} className="text-teal mb-5" />

              <h2 className="text-2xl font-bold mb-4">
                Nuestra misión
              </h2>

              <p className="text-text-muted leading-relaxed">
                Brindar soluciones arquitectónicas que
                integren funcionalidad, creatividad y
                calidad, atendiendo las necesidades de
                nuestros clientes mediante una adecuada
                planificación y desarrollo de proyectos.
              </p>

            </div>

            {/* Visión */}
            <div className="bg-cream rounded-xl p-8 shadow-sm">

              <Eye size={45} className="text-teal mb-5" />

              <h2 className="text-2xl font-bold mb-4">
                Nuestra visión
              </h2>

              <p className="text-text-muted leading-relaxed">
                Ser una empresa reconocida por la calidad
                de sus propuestas arquitectónicas, la
                innovación en sus diseños y el compromiso
                con el desarrollo de espacios funcionales
                y sostenibles.
              </p>

            </div>

          </div>

        </div>

      </section>

      {/* Valores */}
      <section className="max-w-7xl mx-auto px-6 py-20">

        <div className="text-center mb-12">

          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Nuestros valores
          </h2>

          <p className="text-text-muted">
            Principios que orientan nuestra manera de trabajar.
          </p>

        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">

          {valores.map(({ nombre, descripcion, icono: Icono }) => (

            <div
              key={nombre}
              className="bg-white rounded-xl p-6 text-center
                shadow-sm hover:shadow-lg transition-shadow"
            >

              <div className="bg-cream w-16 h-16 rounded-full
                flex items-center justify-center mx-auto mb-5">

                <Icono size={32} className="text-teal" />

              </div>

              <h3 className="text-xl font-bold mb-3">
                {nombre}
              </h3>

              <p className="text-text-muted">
                {descripcion}
              </p>

            </div>

          ))}

        </div>

      </section>

      {/* Contacto */}
      <section className="bg-navy text-white py-16 px-6 text-center">

        <h2 className="text-3xl md:text-4xl font-bold mb-4">
          Trabajemos juntos
        </h2>

        <p className="text-gray-300 mb-8 max-w-2xl mx-auto">
          Conocé nuestros servicios y descubrí cómo podemos
          ayudarte a desarrollar tu próximo proyecto.
        </p>

        <div className="flex flex-wrap justify-center gap-4">

          <Link
            to="/servicios"
            className="border border-white text-white
              hover:bg-white hover:text-navy px-6 py-3
              rounded-lg transition-colors"
          >
            Nuestros servicios
          </Link>

          <Link
            to="/contacto"
            className="inline-flex items-center gap-2 bg-teal
              hover:bg-teal-dark text-white px-6 py-3
              rounded-lg transition-colors"
          >
            Contactanos
            <ArrowRight size={20} />
          </Link>

        </div>

      </section>

    </div>
  );
};

export default Nosotros;