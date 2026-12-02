
/**
 * Rutas para el envío de correos electrónicos.
 * Prefijo: /api/correos
 */

import { Router } from "express";
import { enviarCorreo, enviarContacto } from "../controladores/correoControlador.js";
import { verificarToken } from "../seguridad/verificarToken.js";
import { rateLimit } from "express-rate-limit";

const router = Router();
const limitarContacto = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    mensaje: "Demasiadas solicitudes. Intente nuevamente en 15 minutos."
  }
});

/**
 * @swagger
 * /api/correos/enviar:
 *   post:
 *     summary: Enviar un correo electrónico
 *     description: Requiere haber iniciado sesión (token JWT en el encabezado Authorization).
 *     tags: [Correos]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CorreoEntrada'
 *     responses:
 *       200:
 *         description: Correo enviado correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mensaje'
 *             example:
 *               mensaje: Correo enviado correctamente
 *       400:
 *         description: Faltan campos obligatorios
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mensaje'
 *             example:
 *               mensaje: Todos los campos son obligatorios
 *       401:
 *         description: No se envió token o es inválido / expirado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Mensaje'
 *       500:
 *         $ref: '#/components/responses/ErrorServidor'
 */
router.post("/enviar", verificarToken, enviarCorreo);

/**
 * @swagger
 * /api/correos/contacto:
 *   post:
 *     summary: Enviar una consulta desde la página pública
 *     description: Permite enviar consultas sin iniciar sesión.
 *     tags: [Correos]
 *     security: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - nombre
 *               - correo
 *               - mensaje
 *             properties:
 *               nombre:
 *                 type: string
 *                 maxLength: 100
 *                 example: Maria Lopez
 *               correo:
 *                 type: string
 *                 format: email
 *                 maxLength: 150
 *                 example: usuario@ejemplo.com
 *               telefono:
 *                 type: string
 *                 maxLength: 25
 *               servicio:
 *                 type: string
 *                 maxLength: 100
 *                 example: Diseño arquitectónico
 *               mensaje:
 *                 type: string
 *                 maxLength: 2000
 *                 example: Deseo información sobre sus servicios.
 *     responses:
 *       200:
 *         description: Consulta enviada correctamente
 *       400:
 *         description: Datos inválidos o campos obligatorios faltantes
 *       429:
 *         description: Demasiadas solicitudes
 *       500:
 *         description: Error al enviar el mensaje
 */
router.post("/contacto", limitarContacto, enviarContacto);
export default router;
