
/**
 * Construcción de la aplicación Express.
 *
 * Este módulo solo arma la app y la exporta: no abre puertos ni toca la base
 * de datos. Así la pueden usar los dos entornos:
 *
 *  - `server.ts`  -> desarrollo local, le agrega listen() y sincroniza tablas.
 *  - `api/index.ts` -> función serverless de Vercel, que solo necesita la app.
 */

import express from "express";
import type { ErrorRequestHandler } from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";

import { especificacionSwagger } from "./configuraciones/swagger.js";

import proyectoRutas from "./rutas/proyectoRutas.js";
import presupuestoRutas from "./rutas/presupuestoRutas.js";
import detallePresupuestoRutas from "./rutas/detallePresupuestoRutas.js";
import categoriaRutas from "./rutas/categoriaRutas.js";
import gastosRutas from "./rutas/gastosRutas.js";
import usuarioRutas from "./rutas/usuarioRutas.js";
import correoRutas from "./rutas/correoRutas.js";
import imagenRutas from "./rutas/imagenRutas.js";
import documentoRutas from "./rutas/documentoRutas.js";
import archivoRutas from "./rutas/archivoRutas.js";
import reportesRutas from "./rutas/reportesRutas.js";

import "./modelos/relaciones.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * En Vercel el frontend se publica como proyecto aparte, así que la API no
 * sirve archivos estáticos. En local sí, para poder abrir todo en un puerto.
 */
const servirFrontend = !process.env.VERCEL;

export const app = express();

// Permitir que el frontend (en otro dominio o puerto) consuma la API
app.use(cors());

// Permitir recibir datos en formato JSON
app.use(express.json());

// Vercel corre detrás de un proxy: sin esto express-rate-limit ve una sola IP
if (process.env.VERCEL) {
    app.set("trust proxy", 1);
}

if (servirFrontend) {
    // Servir la compilación de producción del frontend
    app.use(express.static(path.join(__dirname, "../../frontend/dist")));
}

// la carpeta uploads no se publica como estática: los archivos se descargan
// por /api/archivos, que verifica que pertenezcan al usuario del token

// Especificación OpenAPI en formato JSON (útil para importarla en Postman)
app.get("/swagger.json", (req, res) => {
    res.json(especificacionSwagger);
});

/**
 * Documentación interactiva (Swagger UI).
 *
 * Se arma con el Swagger UI de un CDN en lugar de swagger-ui-express porque
 * ese paquete sirve sus archivos desde node_modules, y en una función
 * serverless esos archivos no viajan en el paquete: la página quedaría sin
 * estilos. Esta versión funciona igual en local y en Vercel, y además deja
 * el token guardado al recargar (persistAuthorization).
 */
app.get("/swagger", (req, res) => {
    res.type("html").send(`<!doctype html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>API de Control de Gastos</title>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css">
</head>
<body>
    <div id="swagger"></div>
    <script src="https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js"></script>
    <script>
        window.ui = SwaggerUIBundle({
            url: "/swagger.json",
            dom_id: "#swagger",
            deepLinking: true,
            persistAuthorization: true
        });
    </script>
</body>
</html>`);
});

/**
 * @swagger
 * /api:
 *   get:
 *     summary: Verificar que la API está funcionando
 *     tags: [General]
 *     responses:
 *       200:
 *         description: La API responde correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mensaje'
 *             example:
 *               mensaje: API de Control de Gastos funcionando
 */
app.get("/api", (req, res) => {
    res.json({
        mensaje: "API de Control de Gastos funcionando"
    });
});

// Rutas de proyectos
app.use("/api/proyectos", proyectoRutas);

// Rutas de presupuestos
app.use("/api/presupuestos", presupuestoRutas);
app.use("/api/detalle-presupuestos", detallePresupuestoRutas);

// rutas de categoria
app.use("/api/categorias", categoriaRutas);

// rutas de gastos
app.use("/api/gastos", gastosRutas);
app.use("/api/usuarios", usuarioRutas);

// Rutas para enviar correos electrónicos
app.use("/api/correos", correoRutas);

// Rutas para subir y validar imágenes con Multer
app.use("/api/imagenes", imagenRutas);

// rutas para subir y validar documentos con multer
app.use("/api/documentos", documentoRutas);

// rutas para consultar, descargar y eliminar imágenes y documentos
app.use("/api/archivos", archivoRutas);

// rutas de reportes y estadísticas (totales de gastos, presupuestos y saldos)
app.use("/api/reportes", reportesRutas);

if (servirFrontend) {
    // Permitir navegación interna de React Router al recargar rutas del frontend.
    // Solo en local: en Vercel el frontend es un proyecto aparte.
    app.use((req, res, next) => {
        if (req.method === "GET" && !req.path.startsWith("/api")) {
            res.sendFile(path.join(__dirname, "../../frontend/dist/index.html"));
            return;
        }

        next();
    });
}

// Cualquier ruta que no exista responde JSON, no HTML
app.use((req, res) => {
    res.status(404).json({
        mensaje: "La ruta solicitada no existe"
    });
});

/**
 * Manejador de errores: convierte cualquier excepción no atrapada en una
 * respuesta JSON, para que el cliente nunca reciba el HTML de error de Express.
 */
const manejarErrores: ErrorRequestHandler = (error, req, res, next) => {
    if (res.headersSent) {
        next(error);
        return;
    }

    if (error instanceof SyntaxError && "body" in error) {
        res.status(400).json({
            mensaje: "El cuerpo de la solicitud contiene JSON inválido"
        });
        return;
    }

    console.error(`Error inesperado en ${req.method} ${req.originalUrl}:`, error);

    res.status(500).json({
        mensaje: "Error interno del servidor"
    });
};

app.use(manejarErrores);

export default app;
