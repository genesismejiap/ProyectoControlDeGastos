import React, { useState, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../contextos/AuthContext';

export const Encabezado: React.FC = () => {

  const [scrolled, setScrolled] = useState(false);
  const [menuAbierto, setMenuAbierto] = useState(false);

  const { usuario, cerrarSesion, cargando } = useAuth();

  const navigate = useNavigate();
  const location = useLocation();

  const salir = () => {
    cerrarSesion();
    setMenuAbierto(false);
    navigate('/login', { replace: true });
  };

  // Cambiar el fondo al desplazarse
  useEffect(() => {

    const manejarScroll = () => {
      setScrolled(window.scrollY > 60);
    };

    manejarScroll();

    window.addEventListener('scroll', manejarScroll);

    return () => {
      window.removeEventListener('scroll', manejarScroll);
    };

  }, []);

  // Cerrar el menú al cambiar de página
  useEffect(() => {
    setMenuAbierto(false);
  }, [location.pathname]);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50
        text-cream transition-all duration-300
        ${scrolled || menuAbierto
          ? 'bg-navy/95 backdrop-blur-md py-3 shadow-md'
          : 'bg-gradient-to-b from-navy/90 to-transparent py-5'
        }`}
    >

      <div className="mx-auto flex w-[92%] max-w-[1600px]
        items-center justify-between gap-4">

        {/* Logo y nombre de la empresa */}
        <Link
          to="/"
          onClick={() => setMenuAbierto(false)}
          className="flex shrink-0 items-center gap-2"
        >

          <div className="relative h-12 w-11 overflow-hidden">

            <img
              src="/img/logo.png"
              alt="Logo de Taruma Arquitectos"
              className="absolute left-1/2 top-1/2
                h-[88px] w-[88px] max-w-none
                -translate-x-1/2 -translate-y-1/2"
            />

          </div>

          <span className="text-xs font-bold uppercase
            tracking-[0.15em] sm:text-sm">

            Taruma{' '}

            <span className="font-normal text-seafoam">
              Arquitectos
            </span>

          </span>

        </Link>

        {/* Menú para computadoras */}
        <nav
          aria-label="Navegación principal"
          className="hidden xl:block"
        >

          <ul className="flex flex-nowrap items-center
            gap-4 whitespace-nowrap text-xs font-bold
            uppercase tracking-wide 2xl:gap-6">

            <li>
              <NavLink to="/" end>
                Inicio
              </NavLink>
            </li>

            <li>
              <NavLink to="/servicios">
                Servicios
              </NavLink>
            </li>

            <li>
              <NavLink to="/proyectos">
                Proyectos
              </NavLink>
            </li>

            <li>
              <NavLink to="/nosotros">
                Nosotros
              </NavLink>
            </li>

            <li>
              <NavLink to="/contacto">
                Contacto
              </NavLink>
            </li>

            {!cargando && (
              usuario ? (

                <>

                  <li
                    title={usuario.nombre}
                    className="max-w-[130px] truncate
                      normal-case tracking-normal text-seafoam"
                  >
                    Hola, {usuario.nombre}
                  </li>

                  {usuario.rol === 'administrador' && (
                    <li>
                      <Link
                        to="/admin"
                        className="hover:text-seafoam"
                      >
                        Administración
                      </Link>
                    </li>
                  )}

                  <li>
                    <button
                      type="button"
                      onClick={salir}
                      className="cursor-pointer bg-teal
                        px-4 py-3 uppercase text-white
                        transition-colors hover:bg-teal-dark"
                    >
                      Cerrar sesión
                    </button>
                  </li>

                </>

              ) : (

                <li>
                  <Link
                    to="/login"
                    className="inline-block bg-teal px-4 py-3
                      text-white transition-colors hover:bg-teal-dark"
                  >
                    Iniciar sesión
                  </Link>
                </li>

              )
            )}

          </ul>

        </nav>

        {/* Botón del menú móvil */}
        <button
          type="button"
          onClick={() => setMenuAbierto(!menuAbierto)}
          aria-label={menuAbierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={menuAbierto}
          aria-controls="menu-movil"
          className="shrink-0 cursor-pointer rounded-md
            p-2 text-cream transition-colors
            hover:bg-navy-soft xl:hidden"
        >

          {menuAbierto
            ? <X size={28} />
            : <Menu size={28} />
          }

        </button>

      </div>

      {/* Menú para celulares y tablets */}
      {menuAbierto && (

        <nav
          id="menu-movil"
          aria-label="Navegación móvil"
          className="mt-3 max-h-[75dvh] overflow-y-auto
            border-t border-white/10 bg-navy px-6
            py-5 xl:hidden"
        >

          <ul className="flex flex-col gap-5
            text-sm font-semibold uppercase tracking-wide">

            <li>
              <NavLink
                to="/"
                end
                onClick={() => setMenuAbierto(false)}
              >
                Inicio
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/servicios"
                onClick={() => setMenuAbierto(false)}
              >
                Servicios
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/proyectos"
                onClick={() => setMenuAbierto(false)}
              >
                Proyectos
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/nosotros"
                onClick={() => setMenuAbierto(false)}
              >
                Nosotros
              </NavLink>
            </li>

            <li>
              <NavLink
                to="/contacto"
                onClick={() => setMenuAbierto(false)}
              >
                Contacto
              </NavLink>
            </li>

            {!cargando && (
              usuario ? (

                <>

                  <li className="break-words border-t
                    border-white/10 pt-4 normal-case text-seafoam">

                    Hola, {usuario.nombre}

                  </li>

                  {usuario.rol === 'administrador' && (
                    <li>
                      <Link
                        to="/admin"
                        onClick={() => setMenuAbierto(false)}
                      >
                        Administración
                      </Link>
                    </li>
                  )}

                  <li>
                    <button
                      type="button"
                      onClick={salir}
                      className="w-full cursor-pointer bg-teal
                        px-5 py-3 uppercase text-white
                        transition-colors hover:bg-teal-dark"
                    >
                      Cerrar sesión
                    </button>
                  </li>

                </>

              ) : (

                <li className="border-t border-white/10 pt-4">

                  <Link
                    to="/login"
                    onClick={() => setMenuAbierto(false)}
                    className="block w-full bg-teal px-5 py-3
                      text-center text-white transition-colors
                      hover:bg-teal-dark"
                  >
                    Iniciar sesión
                  </Link>

                </li>

              )
            )}

          </ul>

        </nav>

      )}

    </header>
  );
};

export default Encabezado;