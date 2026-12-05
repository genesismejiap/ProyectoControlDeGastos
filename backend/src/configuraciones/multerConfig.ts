
/**
 * configuración de multer para recibir y validar archivos.
 *
 * - imágenes (jpg, jpeg, png, máx. 5 mb).
 * - documentos (pdf, word, excel, máx. 10 mb).
 *
 * los archivos se reciben EN MEMORIA y después los guarda
 * `configuraciones/almacenamiento.ts`, que decide entre Vercel Blob y el
 * disco local. Antes multer escribía directo en `uploads/`, pero en Vercel el
 * sistema de archivos es de solo lectura y eso rompía toda subida.
 *
 * las validaciones de tipo mime, extensión y tamaño no cambiaron.
 */

import multer, { FileFilterCallback } from "multer";
import path from "path";
import { Request, Response, NextFunction, RequestHandler } from "express";

// se re-exportan para no romper los módulos que ya los importaban de acá
export type { TipoArchivo } from "./almacenamiento.js";
export { rutaArchivo, carpetaUploads } from "./almacenamiento.js";

/**
 * crea un filtro que solo acepta los tipos mime y extensiones indicados.
 *
 * @param tiposPermitidos - tipos mime aceptados
 * @param extensionesPermitidas - extensiones aceptadas (con punto)
 * @param mensajeError - mensaje cuando el archivo no cumple
 */
const crearFiltro = (
    tiposPermitidos: string[],
    extensionesPermitidas: string[],
    mensajeError: string
) => (
    req: Request,
    file: Express.Multer.File,
    cb: FileFilterCallback
) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
        tiposPermitidos.includes(file.mimetype) &&
        extensionesPermitidas.includes(extension)
    ) {
        cb(null, true);
    } else {
        cb(new Error(mensajeError));
    }
};

// instancia de multer para imágenes jpg, jpeg y png (límite de 5 mb)
export const uploadImagen = multer({
    storage: multer.memoryStorage(),
    fileFilter: crearFiltro(
        ["image/jpeg", "image/jpg", "image/png"],
        [".jpg", ".jpeg", ".png"],
        "Solo se permiten imágenes en formato JPG, JPEG o PNG"
    ),
    limits: {
        fileSize: 5 * 1024 * 1024 // 5 MB
    }
});

// instancia de multer para documentos pdf, word y excel (límite de 10 mb)
export const uploadDocumento = multer({
    storage: multer.memoryStorage(),
    fileFilter: crearFiltro(
        [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            "application/vnd.ms-excel",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        ],
        [".pdf", ".doc", ".docx", ".xls", ".xlsx"],
        "Solo se permiten documentos en formato PDF, DOC, DOCX, XLS o XLSX"
    ),
    limits: {
        fileSize: 10 * 1024 * 1024 // 10 MB
    }
});

/**
 * crea un middleware que recibe un archivo con multer y responde 400
 * con un mensaje claro si no cumple el formato o supera el tamaño.
 *
 * @param subida - middleware de multer, por ejemplo `uploadImagen.single("imagen")`
 * @param mensajeTamano - mensaje cuando el archivo supera el tamaño máximo
 */
export const manejarSubida = (
    subida: RequestHandler,
    mensajeTamano: string
) => (
    req: Request,
    res: Response,
    next: NextFunction
): void => {
    subida(req, res, (err: unknown) => {
        if (err instanceof multer.MulterError) {
            if (err.code === "LIMIT_FILE_SIZE") {
                res.status(400).json({
                    mensaje: mensajeTamano
                });
                return;
            }
            res.status(400).json({
                mensaje: `Error al subir el archivo: ${err.message}`
            });
            return;
        } else if (err instanceof Error) {
            res.status(400).json({
                mensaje: err.message
            });
            return;
        }

        next();
    });
};
