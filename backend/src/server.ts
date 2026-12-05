
/**
 * Punto de entrada para desarrollo local.
 *
 * La aplicación de Express se arma en `app.ts` y las tablas se crean en
 * `configuraciones/sincronizar.ts`. Este archivo solo junta las dos cosas y
 * abre el puerto, que es justo lo que Vercel no necesita: allá el punto de
 * entrada es la propia app que exporta `app.ts`.
 */

import app from "./app.js";
import { sincronizarBaseDeDatos } from "./configuraciones/sincronizar.js";

const PORT = Number(process.env.PORT || 3000);

async function iniciarServidor() {
    try {
        await sincronizarBaseDeDatos();

        app.listen(PORT, () => {
            console.log(`Servidor en http://localhost:${PORT}`);
            console.log(`Swagger en http://localhost:${PORT}/swagger`);
        });

    } catch (error) {
        console.error("Error al conectar o sincronizar MySQL:", error);
    }
}

iniciarServidor();
