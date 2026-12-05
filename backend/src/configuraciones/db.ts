
/**
 * Conexión a la base de datos MySQL mediante Sequelize.
 *
 * Variables de entorno (.env): DB_NAME, DB_USER, DB_PASSWORD, DB_HOST (por defecto localhost)
 * y DB_PORT (por defecto 3306).
 *
 * DB_SSL=true activa la conexión cifrada que exigen las bases en la nube
 * (TiDB Cloud, Railway, PlanetScale). En local se deja sin definir.
 *
 * El pool es chico a propósito: en Vercel cada invocación de la función puede
 * abrir su propia conexión, así que un pool grande agota el límite de la base.
 */

import { Sequelize } from "sequelize";
import dotenv from "dotenv";
import mysql2 from "mysql2";

dotenv.config();

/** true cuando el código corre dentro de una función de Vercel */
const enServerless = Boolean(process.env.VERCEL);

/** true cuando la base exige TLS (todas las bases en la nube lo piden) */
const usarSSL = process.env.DB_SSL === "true";

/** Instancia compartida de Sequelize usada por todos los modelos. */
export const db = new Sequelize(
    process.env.DB_NAME || "",
    process.env.DB_USER || "",
    process.env.DB_PASSWORD || "",
    {
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT || 3306),
        dialect: "mysql",

        // Sequelize normalmente carga el driver con un require() dinámico, que
        // el empaquetador de Vercel no detecta: la función se desplegaba sin
        // mysql2 y fallaba con "Please install mysql2 package manually".
        // Pasándolo explícitamente, el driver viaja en el paquete.
        dialectModule: mysql2,

        logging: false,

        // conexión cifrada para las bases hospedadas en la nube
        dialectOptions: usarSSL
            ? {
                ssl: {
                    minVersion: "TLSv1.2",
                    rejectUnauthorized: true
                }
            }
            : {},

        pool: enServerless
            ? {
                // en serverless conviene un pool mínimo y que libere rápido
                max: 2,
                min: 0,
                idle: 5000,
                acquire: 30000,
                evict: 5000
            }
            : {
                max: 10,
                min: 0,
                idle: 10000,
                acquire: 30000
            }
    }
);
