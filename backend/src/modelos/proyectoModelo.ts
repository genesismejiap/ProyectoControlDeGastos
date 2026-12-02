import { DataTypes } from "sequelize";
import { db } from "../configuraciones/db.js";

/**
 * Modelo de la tabla proyectos.
 * Incluye la información administrativa y los campos
 * necesarios para el catálogo público.
 */
export const Proyecto = db.define("Proyecto", {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },

    nombre: {
        type: DataTypes.STRING(150),
        allowNull: false,
        validate: {
            notEmpty: true
        }
    },

    descripcion: {
        type: DataTypes.TEXT,
        allowNull: true
    },

    ubicacion: {
        type: DataTypes.STRING(150),
        allowNull: true
    },

    presupuesto: {
        type: DataTypes.DECIMAL(12, 2),
        allowNull: false,
        validate: {
            min: 0
        }
    },

    fecha_inicio: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    fecha_fin: {
        type: DataTypes.DATEONLY,
        allowNull: true
    },

    imagen_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
            model: "archivos",
            key: "id"
        },
        onDelete: "SET NULL",
        onUpdate: "CASCADE"
    },

    publicado: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
    }

}, {
    tableName: "proyectos",
    timestamps: false
});