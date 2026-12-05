
/**
 * Asociaciones entre los modelos de Sequelize.
 *
 * Proyecto 1 ── N Presupuesto 1 ── N DetallePresupuesto N ── 1 Categoria
 * Usuario 1 ── N Archivo N ── 1 Proyecto
 *
 * Se importa una sola vez desde server.ts para registrar las relaciones.
 */

import { Proyecto } from "./proyectoModelo.js";
import { Presupuesto } from "./presupuestoModelo.js";
import DetallePresupuesto from "./detallePresupuestoModelo.js";
import Categoria from "./categoriaModelo.js";
import { Usuario } from "./usuarioModelo.js";
import { Archivo } from "./archivoModelo.js";
import { Gasto } from "./gastoModelo.js";

// Relación entre proyectos y presupuestos
Proyecto.hasMany(Presupuesto, {
    foreignKey: "proyecto_id"
});

Presupuesto.belongsTo(Proyecto, {
    foreignKey: "proyecto_id"
});

// Relación entre presupuestos y detalles
Presupuesto.hasMany(DetallePresupuesto, {
    foreignKey: "presupuesto_id"
});

DetallePresupuesto.belongsTo(Presupuesto, {
    foreignKey: "presupuesto_id"
});

// Relación entre categorías y detalles
Categoria.hasMany(DetallePresupuesto, {
    foreignKey: "categoria_id"
});

DetallePresupuesto.belongsTo(Categoria, {
    foreignKey: "categoria_id"
});

// relación entre usuarios y sus archivos subidos
Usuario.hasMany(Archivo, {
    foreignKey: "usuario_id"
});

Archivo.belongsTo(Usuario, {
    foreignKey: "usuario_id"
});

// Relación de los documentos e imágenes con el proyecto al que pertenecen
Proyecto.hasMany(Archivo, {
    foreignKey: "proyecto_id",
    onDelete: "SET NULL"
});

Archivo.belongsTo(Proyecto, {
    foreignKey: "proyecto_id",
    onDelete: "SET NULL"
});

// Relación entre proyectos, categorías y gastos
Proyecto.hasMany(Gasto, {
    foreignKey: "proyecto_id"
});

Gasto.belongsTo(Proyecto, {
    foreignKey: "proyecto_id"
});

Categoria.hasMany(Gasto, {
    foreignKey: "categoria_id"
});

Gasto.belongsTo(Categoria, {
    foreignKey: "categoria_id"
});
