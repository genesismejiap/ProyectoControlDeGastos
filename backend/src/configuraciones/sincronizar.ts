
/**
 * Creación y actualización de las tablas de la base de datos.
 *
 * Antes esto vivía dentro de server.ts y corría en cada arranque. Se separó
 * porque en Vercel el backend es una función sin arranque propio: sincronizar
 * en cada invocación sería lento y dispararía ALTER TABLE en paralelo.
 *
 * - En local lo llama server.ts al levantar.
 * - Para la base en la nube se ejecuta una sola vez con `npm run migrar`.
 */

import { DataTypes } from "sequelize";

import { db } from "./db.js";
import { Usuario, ROLES } from "../modelos/usuarioModelo.js";
import { Archivo } from "../modelos/archivoModelo.js";
import { Proyecto } from "../modelos/proyectoModelo.js";
import { Categoria } from "../modelos/categoriaModelo.js";
import { Presupuesto } from "../modelos/presupuestoModelo.js";
import DetallePresupuesto from "../modelos/detallePresupuestoModelo.js";
import { Gasto } from "../modelos/gastoModelo.js";
import { RecuperacionContrasena } from "../modelos/recuperacionModelo.js";
import "../modelos/relaciones.js";

/**
 * Crea las tablas que falten y aplica los ajustes de columnas necesarios.
 * El orden importa: `usuarios` va primero porque las demás la referencian.
 */
export const sincronizarBaseDeDatos = async (): Promise<void> => {
    await db.authenticate();

    console.log("Conexión con MySQL mediante Sequelize exitosa");

    // usuarios primero: archivos y recuperacion_contrasenas apuntan a ella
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

    await Proyecto.sync();
    await Archivo.sync();
    await Categoria.sync();
    await Presupuesto.sync();
    await DetallePresupuesto.sync();
    await Gasto.sync();
    await RecuperacionContrasena.sync();

    // si la tabla archivos ya existía, agregarle la relación con proyectos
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

        console.log("Columna 'proyecto_id' agregada a la tabla archivos");
    }

    console.log("Tablas sincronizadas correctamente");
};
