
/**
 * Almacenamiento de los archivos subidos (imágenes y documentos).
 *
 * Hay dos destinos posibles y el resto del código no necesita saber cuál se usa:
 *
 *  - Vercel Blob, cuando existe BLOB_READ_WRITE_TOKEN (producción). En Vercel
 *    el sistema de archivos es de solo lectura, así que no se puede guardar
 *    nada en `uploads/`.
 *  - Disco local en `uploads/`, cuando no hay token (desarrollo).
 *
 * Cada archivo guardado devuelve una `clave`: en Blob es la URL pública y en
 * local el nombre del archivo. Esa clave se guarda en la columna `nombre` de
 * la tabla `archivos`, así que el esquema de la base no cambia.
 *
 * Importante: aunque las URL de Blob son públicas e imposibles de adivinar,
 * la API nunca las entrega. La descarga pasa por /api/archivos/:id/descargar,
 * que verifica el token y la propiedad y recién entonces reenvía los bytes.
 */

import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";
import { put, del } from "@vercel/blob";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/** tipos de archivo que maneja la api */
export type TipoArchivo = "imagen" | "documento";

/** true cuando hay que guardar en Vercel Blob en lugar del disco */
export const usaBlob = Boolean(process.env.BLOB_READ_WRITE_TOKEN);

// carpeta raíz donde se guardan los archivos subidos en desarrollo
export const carpetaUploads = path.join(__dirname, "../../uploads");

// subcarpeta de cada tipo de archivo
const carpetas: Record<TipoArchivo, string> = {
    imagen: path.join(carpetaUploads, "imagenes"),
    documento: path.join(carpetaUploads, "documentos")
};

// crear las carpetas solo cuando se guarda en disco: en Vercel fallaría
if (!usaBlob) {
    for (const carpeta of Object.values(carpetas)) {
        if (!fs.existsSync(carpeta)) {
            fs.mkdirSync(carpeta, { recursive: true });
        }
    }
}

/** true cuando la clave apunta a Vercel Blob y no a un archivo local */
const esClaveRemota = (clave: string): boolean => /^https?:\/\//.test(clave);

/**
 * devuelve la ruta física de un archivo guardado en disco.
 *
 * @param tipo - tipo del archivo (imagen o documento)
 * @param clave - nombre con el que se guardó el archivo
 */
export const rutaArchivo = (tipo: TipoArchivo, clave: string): string =>
    path.join(carpetas[tipo], path.basename(clave));

/**
 * genera un nombre único para que una subida no sobrescriba otra.
 */
const nombreUnico = (nombreOriginal: string): string => {
    const extension = path.extname(nombreOriginal).toLowerCase();

    return `${Date.now()}-${Math.round(Math.random() * 1e9)}${extension}`;
};

/**
 * guarda el archivo recibido y devuelve la clave con la que se podrá
 * recuperar más adelante.
 *
 * @param tipo - tipo del archivo
 * @param archivo - archivo que Multer dejó en memoria
 */
export const guardarArchivo = async (
    tipo: TipoArchivo,
    archivo: Express.Multer.File
): Promise<string> => {
    const nombre = nombreUnico(archivo.originalname);

    if (usaBlob) {
        const carpeta = tipo === "imagen" ? "imagenes" : "documentos";

        const subido = await put(`${carpeta}/${nombre}`, archivo.buffer, {
            access: "public",
            contentType: archivo.mimetype
        });

        return subido.url;
    }

    await fs.promises.writeFile(rutaArchivo(tipo, nombre), archivo.buffer);

    return nombre;
};

/**
 * lee el contenido de un archivo guardado.
 * devuelve null cuando ya no existe (se borró a mano o expiró).
 *
 * @param tipo - tipo del archivo
 * @param clave - clave devuelta por guardarArchivo
 */
export const leerArchivo = async (
    tipo: TipoArchivo,
    clave: string
): Promise<Buffer | null> => {
    if (esClaveRemota(clave)) {
        const respuesta = await fetch(clave);

        if (!respuesta.ok) {
            return null;
        }

        return Buffer.from(await respuesta.arrayBuffer());
    }

    try {
        return await fs.promises.readFile(rutaArchivo(tipo, clave));

    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") {
            return null;
        }

        throw error;
    }
};

/**
 * elimina un archivo guardado sin fallar si ya no existe.
 *
 * @param tipo - tipo del archivo
 * @param clave - clave devuelta por guardarArchivo
 */
export const borrarArchivo = async (
    tipo: TipoArchivo,
    clave: string
): Promise<void> => {
    if (esClaveRemota(clave)) {
        try {
            await del(clave);

        } catch (error) {
            // si ya no está en Blob, no hay nada que borrar
            console.warn("No se pudo borrar el archivo de Blob:", error);
        }

        return;
    }

    try {
        await fs.promises.unlink(rutaArchivo(tipo, clave));

    } catch (error) {
        if ((error as NodeJS.ErrnoException).code !== "ENOENT") {
            throw error;
        }
    }
};
