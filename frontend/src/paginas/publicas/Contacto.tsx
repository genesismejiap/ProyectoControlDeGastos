
import React, { useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Phone, Mail, Send } from "lucide-react";
import { toast, ToastContainer } from "react-toastify";
import api from "../../servicios/api";

export const Contacto: React.FC = () => {

  const [formulario, setFormulario] = useState({
    nombre: "",
    correo: "",
    telefono: "",
    servicio: "",
    mensaje: ""
  });

  const [enviando, setEnviando] = useState(false);

  const manejarCambio = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormulario({
      ...formulario,
      [e.target.name]: e.target.value
    });
  };

  const enviarMensaje = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (enviando) return;

    if (
      !formulario.nombre.trim() ||
      !formulario.correo.trim() ||
      !formulario.mensaje.trim()
    ) {
      toast.warning("Complete los campos obligatorios");
      return;
    }

    try {
      setEnviando(true);

      const respuesta = await api.post("/correos/contacto", formulario);

      toast.success(respuesta.data.mensaje);

      setFormulario({
        nombre: "",
        correo: "",
        telefono: "",
        servicio: "",
        mensaje: ""
      });

    } catch (error: any) {
      toast.error(
        error.response?.data?.mensaje ||
        "No se pudo enviar el mensaje. Intente nuevamente."
      );

    } finally {
      setEnviando(false);
    }
  };

  const estiloCampo =
    "w-full border border-gray-300 rounded-md px-4 py-3 bg-white outline-none focus:border-teal focus:ring-1 focus:ring-teal transition";

  return (
    <section className="bg-cream min-h-screen pt-32 pb-20">

      <ToastContainer position="top-right" autoClose={4000} />

      <div className="max-w-6xl mx-auto px-6">

        {/* Encabezado de la página */}
        <div className="mb-12">

          <h1 className="text-4xl md:text-5xl font-bold text-navy mb-4">
            Contacto
          </h1>

          <p className="text-text-muted max-w-2xl">
            Para consultas, cotizaciones o información sobre nuestros
            servicios, comunícate con nosotros.
          </p>

          <div className="w-16 h-1 bg-teal mt-5"></div>

        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">

          {/* Información de contacto */}
          <div>

            <h2 className="text-2xl font-semibold text-navy mb-6">
              Información de contacto
            </h2>

            <div className="divide-y divide-gray-300">

              {/* Ubicación */}
              <div className="flex items-start gap-4 py-5">

                <MapPin className="text-teal shrink-0" size={25} />

                <div>
                  <h3 className="font-semibold text-navy">
                    Ubicación
                  </h3>

                  <p className="text-text-muted">
                    Tegucigalpa, Honduras
                  </p>
                </div>

              </div>

              {/* Teléfono */}
              <div className="flex items-start gap-4 py-5">

                <Phone className="text-teal shrink-0" size={24} />

                <div>
                  <h3 className="font-semibold text-navy">
                    Teléfono
                  </h3>

                  <a
                    href="tel:+50432981900"
                    className="text-text-muted hover:text-teal"
                  >
                    +504 3298-1900
                  </a>
                </div>

              </div>

              {/* Correo electrónico */}
              <div className="flex items-start gap-4 py-5">

                <Mail className="text-teal shrink-0" size={25} />

                <div className="min-w-0">
                  <h3 className="font-semibold text-navy">
                    Correo electrónico
                  </h3>

                  <a
                    href="mailto:tarumadmn@gmail.com"
                    className="text-text-muted hover:text-teal break-all"
                  >
                    tarumadmn@gmail.com
                  </a>
                </div>

              </div>

            </div>

            {/* Imagen */}
            <img
              src="/img/proyecto-1.jpg"
              alt="Proyecto arquitectónico de Taruma Arquitectos"
              className="w-full h-64 md:h-80 object-cover rounded-md mt-6"
            />

          </div>

          {/* Formulario de contacto */}
          <div className="bg-white border border-gray-200 rounded-md p-6 md:p-8">

            <h2 className="text-2xl font-semibold text-navy mb-6">
              Enviar una consulta
            </h2>

            <form onSubmit={enviarMensaje} className="space-y-5">

              {/* Nombre */}
              <div>

                <label htmlFor="nombre" className="block font-medium mb-2">
                  Nombre completo *
                </label>

                <input
                  id="nombre"
                  type="text"
                  name="nombre"
                  placeholder="Nombre y apellido"
                  value={formulario.nombre}
                  onChange={manejarCambio}
                  maxLength={100}
                  required
                  className={estiloCampo}
                />

              </div>

              {/* Correo */}
              <div>

                <label htmlFor="correo" className="block font-medium mb-2">
                  Correo electrónico *
                </label>

                <input
                  id="correo"
                  type="email"
                  name="correo"
                  placeholder="correo@ejemplo.com"
                  value={formulario.correo}
                  onChange={manejarCambio}
                  maxLength={150}
                  required
                  className={estiloCampo}
                />

              </div>

              {/* Teléfono */}
              <div>

                <label htmlFor="telefono" className="block font-medium mb-2">
                  Teléfono
                </label>

                <input
                  id="telefono"
                  type="tel"
                  name="telefono"
                  placeholder="+504"
                  value={formulario.telefono}
                  onChange={manejarCambio}
                  maxLength={25}
                  className={estiloCampo}
                />

              </div>

              {/* Servicio */}
              <div>

                <label htmlFor="servicio" className="block font-medium mb-2">
                  Servicio de interés
                </label>

                <select
                  id="servicio"
                  name="servicio"
                  value={formulario.servicio}
                  onChange={manejarCambio}
                  className={estiloCampo}
                >

                  <option value="">Seleccione un servicio</option>

                  <option value="Diseño arquitectónico">
                    Diseño arquitectónico
                  </option>

                  <option value="Planeación y urbanismo">
                    Planeación y urbanismo
                  </option>

                  <option value="Interiorismo y remodelación">
                    Interiorismo y remodelación
                  </option>

                  <option value="Construcción y ejecución">
                    Construcción y ejecución
                  </option>

                  <option value="Gestión de proyectos">
                    Gestión de proyectos
                  </option>

                  <option value="Consultorías y asesorías">
                    Consultorías y asesorías
                  </option>

                </select>

              </div>

              {/* Mensaje */}
              <div>

                <label htmlFor="mensaje" className="block font-medium mb-2">
                  Mensaje *
                </label>

                <textarea
                  id="mensaje"
                  name="mensaje"
                  rows={5}
                  placeholder="Escribe tu consulta..."
                  value={formulario.mensaje}
                  onChange={manejarCambio}
                  maxLength={2000}
                  required
                  className={`${estiloCampo} resize-y`}
                />

              </div>

              <p className="text-sm text-text-muted">
                * Campos obligatorios
              </p>

              {/* Botón de envío */}
              <button
                type="submit"
                disabled={enviando}
                className="w-full flex items-center justify-center gap-2 bg-teal hover:bg-teal-dark text-white font-medium py-3 rounded-md transition disabled:opacity-60 disabled:cursor-not-allowed"
              >

                <Send size={18} />

                {enviando ? "Enviando mensaje..." : "Enviar mensaje"}

              </button>

            </form>

          </div>

        </div>

      </div>

    </section>
  );
};

export default Contacto;
