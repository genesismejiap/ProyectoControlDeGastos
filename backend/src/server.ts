
/**
 * Punto de entrada del backend.
 *
 * - Configura Express (JSON, archivos estáticos del frontend y documentación Swagger).
 * - Registra las rutas de la API bajo el prefijo `/api`.
 * - Conecta con MySQL mediante Sequelize, sincroniza las tablas y levanta el servidor.
 */

import express from "express";
import type { ErrorRequestHandler } from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { DataTypes } from "sequelize";
import { db } from "./configuraciones/db.js";
import { especificacionSwagger } from "./configuraciones/swagger.js";
import proyectoRutas from "./rutas/proyectoRutas.js";

import { Presupuesto } from "./modelos/presupuestoModelo.js";
import DetallePresupuesto from "./modelos/detallePresupuestoModelo.js";
import "./modelos/relaciones.js";

import categoriaRutas from "./rutas/categoriaRutas.js";

import presupuestoRutas from "./rutas/presupuestoRutas.js";

import detallePresupuestoRutas from "./rutas/detallePresupuestoRutas.js";

import gastosRutas from "./rutas/gastosRutas.js";
import { Usuario } from "./modelos/usuarioModelo.js";
import { ROLES } from "./modelos/usuarioModelo.js";
import { Proyecto } from "./modelos/proyectoModelo.js";
import { Categoria } from "./modelos/categoriaModelo.js";
import { Gasto } from "./modelos/gastoModelo.js";
import { RecuperacionContrasena } from "./modelos/recuperacionModelo.js";

import path from "path";
import { fileURLToPath } from "url";

import usuarioRutas from "./rutas/usuarioRutas.js";

import correoRutas from "./rutas/correoRutas.js";
import imagenRutas from "./rutas/imagenRutas.js";
import documentoRutas from "./rutas/documentoRutas.js";
import archivoRutas from "./rutas/archivoRutas.js";
import { Archivo } from "./modelos/archivoModelo.js";

import reportesRutas from "./rutas/reportesRutas.js";

const app = express();
const PORT = 3000;

// Permitir que el frontend de React (que corre en otro puerto) consuma la API
app.use(cors());

// Permitir recibir datos en formato JSON
app.use(express.json());

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Servir la compilación de producción del frontend
app.use(express.static(path.join(__dirname, "../../frontend/dist")));

// la carpeta uploads no se publica como estática: los archivos se descargan
// por /api/archivos, que verifica que pertenezcan al usuario del token

// Documentación interactiva de la API (Swagger UI)
app.use("/swagger", swaggerUi.serve, swaggerUi.setup(especificacionSwagger));

// Especificación OpenAPI en formato JSON (útil para importarla en Postman)
app.get("/swagger.json", (req, res) => {
    res.json(especificacionSwagger);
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

//rutas de categoria
app.use("/api/categorias", categoriaRutas);

//rutas de gastos
app.use("/api/gastos", gastosRutas);
app.use("/api/usuarios", usuarioRutas);
//Rutas para enviar correo electronicos
app.use("/api/correos", correoRutas);

// Rutas para subir y validar imágenes con Multer
app.use("/api/imagenes", imagenRutas);

// rutas para subir y validar documentos con multer
app.use("/api/documentos", documentoRutas);

// rutas para consultar, descargar y eliminar imágenes y documentos
app.use("/api/archivos", archivoRutas);

// rutas de reportes y estadísticas (totales de gastos, presupuestos y saldos)
app.use("/api/reportes", reportesRutas);

app.use((req, res) => {
    res.status(404).json({
        mensaje: "La ruta solicitada no existe"
    });
});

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

/**
 * Conecta con la base de datos, sincroniza las tablas necesarias
 * y pone el servidor a escuchar en el puerto configurado.
 */
async function iniciarServidor() {
    try {
        await db.authenticate();

        console.log("Conexión con MySQL mediante Sequelize exitosa");

        // Crear la tabla usuarios si no existe
        await Usuario.sync();

        // si la tabla usuarios ya existía de antes, agregarle la columna `rol`
        // (sync() solo crea tablas nuevas, no modifica las existentes)
        const columnasUsuarios = await db.getQueryInterface().describeTable("usuarios");

        if (!columnasUsuarios.rol) {
            await db.getQueryInterface().addColumn("usuarios", "rol", {
                type: DataTypes.ENUM(...ROLES),
                allowNull: false,
                defaultValue: "usuario"
            });

            console.log("Columna 'rol' agregada a la tabla usuarios");
        }

        // crear la tabla archivos si no existe (después de usuarios por la fk)
        await Archivo.sync();
        await Proyecto.sync();
        await Categoria.sync();
        await Presupuesto.sync();
        await DetallePresupuesto.sync();
        await Gasto.sync();
        await RecuperacionContrasena.sync();

        // Crear la tabla usuarios si no existe
        await Usuario.sync();

        // crear la tabla archivos si no existe (después de usuarios por la fk)
        await Archivo.sync();

        // agregar la relación con proyectos a instalaciones que ya tenían archivos
        const columnasArchivo = await db.getQueryInterface().describeTable("archivos");

        if (!("proyecto_id" in columnasArchivo)) {
            await db.getQueryInterface().addColumn("archivos", "proyecto_id", {
                type: DataTypes.INTEGER,
                allowNull: true,
                references: {
                    model: "proyectos",
                    key: "id"
                },
                onUpdate: "CASCADE",
                onDelete: "SET NULL"
            });
        }

        console.log("Tablas de presupuestos sincronizadas correctamente");

        app.listen(PORT, () => {
            console.log(`Servidor en http://localhost:${PORT}`);
            console.log(`Swagger en http://localhost:${PORT}/swagger`);
        });

    } catch (error) {
        console.error("Error al conectar o sincronizar MySQL:", error);
    }
}

iniciarServidor();
