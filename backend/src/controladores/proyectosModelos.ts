import { Request, Response } from "express";
import { Op } from "sequelize";
import { validationResult } from "express-validator";
import { Proyecto } from "../modelos/proyectoModelo.js";
import { Archivo } from "../modelos/archivoModelo.js";
import { UsuarioToken } from "../seguridad/verificarToken.js";
import fs from "fs";
import { rutaArchivo } from "../configuraciones/multerConfig.js";

/**
 * Verifica que la imagen exista y pertenezca
 * al usuario autenticado.
 */
const validarImagenProyecto = async (
    imagenId: number,
    usuarioId: number
): Promise<boolean> => {

    const imagen = await Archivo.findOne({
        where: {
            id: imagenId,
            usuario_id: usuarioId,
            tipo: "imagen"
        }
    });

    return imagen !== null;
};


/**
 * Consultar todos los proyectos administrativos.
 */
export const consultarProyectos = async (
    req: Request,
    res: Response
) => {
    try {
        const proyectos = await Proyecto.findAll();

        res.status(200).json({ proyectos });

    } catch (error) {
        console.error("Error al consultar proyectos:", error);

        res.status(500).json({
            mensaje: "Error al consultar los proyectos"
        });
    }
};

/**
 * Muestra la imagen asociada a un proyecto publicado.
 */
export const consultarImagenProyectoPublico = async (
    req: Request,
    res: Response
) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "El ID del proyecto es inválido"
            });
        }

        const proyecto = await Proyecto.findOne({
            where: {
                id,
                publicado: true
            },
            attributes: ["id", "imagen_id"]
        });

        if (!proyecto || !proyecto.get("imagen_id")) {
            return res.status(404).json({
                mensaje: "Imagen del proyecto no encontrada"
            });
        }

        const imagen = await Archivo.findOne({
            where: {
                id: Number(proyecto.get("imagen_id")),
                tipo: "imagen",
                mimetype: {
                    [Op.in]: [
                        "image/jpeg",
                        "image/jpg",
                        "image/png"
                    ]
                }
            }
        });

        if (!imagen) {
            return res.status(404).json({
                mensaje: "Imagen no encontrada"
            });
        }

        const ruta = rutaArchivo("imagen", imagen.nombre);

        if (!fs.existsSync(ruta)) {
            return res.status(404).json({
                mensaje: "La imagen no se encuentra en el servidor"
            });
        }

        res.setHeader("X-Content-Type-Options", "nosniff");
        res.setHeader("Cache-Control", "no-store");

        res.type(
            imagen.mimetype === "image/png"
                ? "image/png"
                : "image/jpeg"
        );

        res.sendFile(ruta, (error) => {
            if (error && !res.headersSent) {
                res.status(404).json({
                    mensaje: "No se pudo mostrar la imagen"
                });
            }
        });

    } catch (error) {
        console.error("Error al consultar imagen del proyecto:", error);

        if (!res.headersSent) {
            res.status(500).json({
                mensaje: "Error al consultar la imagen"
            });
        }
    }
};

/**
 * Consultar los proyectos publicados en el catálogo.
 */
export const consultarProyectosPublicos = async (
    req: Request,
    res: Response
) => {
    try {
        const proyectos = await Proyecto.findAll({
            where: {
                publicado: true
            },
            attributes: [
                "id",
                "nombre",
                "descripcion",
                "ubicacion",
                "imagen_id"
            ],
            order: [["id", "DESC"]]
        });

        res.status(200).json({ proyectos });

    } catch (error) {
        console.error("Error al consultar proyectos públicos:", error);

        res.status(500).json({
            mensaje: "Error al consultar los proyectos públicos"
        });
    }
};


/**
 * Buscar proyectos por nombre.
 */
export const buscarProyecto = async (
    req: Request,
    res: Response
) => {
    try {
        const errores = validationResult(req);

        if (!errores.isEmpty()) {
            return res.status(400).json({
                errores: errores.array()
            });
        }

        const { nombre } = req.query;

        if (typeof nombre !== "string" || nombre.trim() === "") {
            return res.status(400).json({
                mensaje: "Debes ingresar el nombre del proyecto"
            });
        }

        const proyectos = await Proyecto.findAll({
            where: {
                nombre: {
                    [Op.like]: `%${nombre.trim()}%`
                }
            }
        });

        if (proyectos.length === 0) {
            return res.status(404).json({
                mensaje: "No se encontraron proyectos con ese nombre"
            });
        }

        res.status(200).json(proyectos);

    } catch (error) {
        console.error("Error al buscar proyectos:", error);

        res.status(500).json({
            mensaje: "Error al buscar los proyectos"
        });
    }
};


/**
 * Actualizar un proyecto.
 */
export const actualizarProyecto = async (
    req: Request,
    res: Response
) => {
    try {
        const errores = validationResult(req);

        if (!errores.isEmpty()) {
            return res.status(400).json({
                errores: errores.array()
            });
        }

        const proyectoId = Number(req.params.id);

        if (!Number.isInteger(proyectoId) || proyectoId <= 0) {
            return res.status(400).json({
                mensaje: "El ID del proyecto es inválido"
            });
        }

        const {
            nombre,
            descripcion,
            ubicacion,
            presupuesto,
            fecha_inicio,
            fecha_fin,
            imagen_id,
            publicado
        } = req.body;

        const presupuestoValidado = Number(presupuesto);

        if (
            typeof nombre !== "string" ||
            nombre.trim() === "" ||
            !Number.isFinite(presupuestoValidado) ||
            presupuestoValidado < 0
        ) {
            return res.status(400).json({
                mensaje: "El nombre y el presupuesto son obligatorios y deben ser válidos"
            });
        }

        const proyecto = await Proyecto.findByPk(proyectoId);

        if (!proyecto) {
            return res.status(404).json({
                mensaje: "Proyecto no encontrado"
            });
        }

        const usuario = res.locals.usuario as UsuarioToken;

        if (imagen_id !== undefined && imagen_id !== null) {

            if (
                !Number.isInteger(imagen_id) ||
                imagen_id <= 0
            ) {
                return res.status(400).json({
                    mensaje: "El ID de la imagen es inválido"
                });
            }

            if (
                imagen_id !== proyecto.get("imagen_id") &&
                !(await validarImagenProyecto(imagen_id, usuario.id))
            ) {
                return res.status(400).json({
                    mensaje: "La imagen no existe o no tienes permiso para utilizarla"
                });
            }
        }

        if (
            publicado !== undefined &&
            typeof publicado !== "boolean"
        ) {
            return res.status(400).json({
                mensaje: "El campo publicado debe ser verdadero o falso"
            });
        }

        await proyecto.update({
            nombre: nombre.trim(),
            descripcion: descripcion ?? null,
            ubicacion: ubicacion ?? null,
            presupuesto: presupuestoValidado,
            fecha_inicio: fecha_inicio ?? null,
            fecha_fin: fecha_fin ?? null,

            imagen_id: imagen_id !== undefined
                ? imagen_id
                : proyecto.get("imagen_id"),

            publicado: publicado !== undefined
                ? publicado
                : proyecto.get("publicado")
        });

        res.status(200).json({
            mensaje: "Proyecto actualizado correctamente",
            id: proyectoId
        });

    } catch (error) {
        console.error("Error al actualizar proyecto:", error);

        res.status(500).json({
            mensaje: "Error al actualizar el proyecto"
        });
    }
};


/**
 * Registrar un nuevo proyecto.
 */
export const crearProyecto = async (
    req: Request,
    res: Response
) => {
    try {
        const errores = validationResult(req);

        if (!errores.isEmpty()) {
            return res.status(400).json({
                errores: errores.array()
            });
        }

        const {
            nombre,
            descripcion,
            ubicacion,
            presupuesto,
            fecha_inicio,
            fecha_fin,
            imagen_id,
            publicado = false
        } = req.body;

        if (
            typeof nombre !== "string" ||
            nombre.trim() === "" ||
            typeof presupuesto !== "number" ||
            !Number.isFinite(presupuesto) ||
            presupuesto < 0
        ) {
            return res.status(400).json({
                mensaje: "El nombre y el presupuesto son obligatorios y deben ser válidos"
            });
        }

        const usuario = res.locals.usuario as UsuarioToken;

        if (imagen_id !== undefined && imagen_id !== null) {

            if (
                !Number.isInteger(imagen_id) ||
                imagen_id <= 0
            ) {
                return res.status(400).json({
                    mensaje: "El ID de la imagen es inválido"
                });
            }

            if (!(await validarImagenProyecto(imagen_id, usuario.id))) {
                return res.status(400).json({
                    mensaje: "La imagen no existe o no tienes permiso para utilizarla"
                });
            }
        }

        if (typeof publicado !== "boolean") {
            return res.status(400).json({
                mensaje: "El campo publicado debe ser verdadero o falso"
            });
        }

        const proyecto = await Proyecto.create({
            nombre: nombre.trim(),
            descripcion: descripcion ?? null,
            ubicacion: ubicacion ?? null,
            presupuesto,
            fecha_inicio: fecha_inicio ?? null,
            fecha_fin: fecha_fin ?? null,
            imagen_id: imagen_id ?? null,
            publicado
        });

        res.status(201).json({
            mensaje: "Proyecto registrado correctamente",
            id: proyecto.get("id")
        });

    } catch (error) {
        console.error("Error al registrar proyecto:", error);

        res.status(500).json({
            mensaje: "Error al registrar el proyecto"
        });
    }
};


/**
 * Eliminar un proyecto por su ID.
 */
export const eliminarProyecto = async (
    req: Request,
    res: Response
) => {
    try {
        const errores = validationResult(req);

        if (!errores.isEmpty()) {
            return res.status(400).json({
                errores: errores.array()
            });
        }

        const proyectoId = Number(req.params.id);

        if (!Number.isInteger(proyectoId) || proyectoId <= 0) {
            return res.status(400).json({
                mensaje: "El ID del proyecto es inválido"
            });
        }

        const proyecto = await Proyecto.findByPk(proyectoId);

        if (!proyecto) {
            return res.status(404).json({
                mensaje: "Proyecto no encontrado"
            });
        }

        await proyecto.destroy();

        res.status(200).json({
            mensaje: "Proyecto eliminado correctamente"
        });

    } catch (error) {
        console.error("Error al eliminar proyecto:", error);

        res.status(500).json({
            mensaje: "Error al eliminar el proyecto"
        });
    }
};