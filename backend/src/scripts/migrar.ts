
/**
 * Crea las tablas en la base de datos configurada en el .env y termina.
 *
 * Se usa una sola vez contra la base de la nube, porque en Vercel el backend
 * es una función y no tiene un arranque donde sincronizar:
 *
 *     npm run migrar
 *
 * Lee las mismas variables que la API (DB_HOST, DB_PORT, DB_NAME, DB_USER,
 * DB_PASSWORD y DB_SSL), así que apunta a donde apunte el .env.
 */

import { db } from "../configuraciones/db.js";
import { sincronizarBaseDeDatos } from "../configuraciones/sincronizar.js";

const ejecutar = async (): Promise<void> => {
    console.log(
        `Sincronizando '${process.env.DB_NAME}' en ${process.env.DB_HOST}:${process.env.DB_PORT || 3306}` +
        ` (SSL: ${process.env.DB_SSL === "true" ? "sí" : "no"})`
    );

    try {
        await sincronizarBaseDeDatos();

        const [tablas] = await db.query("SHOW TABLES");

        console.log(
            "\nTablas en la base:",
            (tablas as Record<string, string>[])
                .map((fila) => Object.values(fila)[0])
                .join(", ")
        );

        console.log("\nListo.");

    } catch (error) {
        console.error("\nFalló la sincronización:", error);
        process.exitCode = 1;

    } finally {
        await db.close();
    }
};

ejecutar();
