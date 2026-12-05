
import { Request, Response } from "express";
import { transporter } from "../configuraciones/correoConfig.js";

/**
 * Envía un correo electrónico en texto plano usando la cuenta configurada en EMAIL_USER.
 * Requiere el middleware verificarToken en la ruta.
 *
 * Body: { destinatario, asunto, mensaje }
 * Respuestas: 200 enviado · 400 campos faltantes · 500 error de envío
 */
export const enviarCorreo = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { destinatario, asunto, mensaje } = req.body;

    // Verificar que los campos estén completos
    if (!destinatario || !asunto || !mensaje) {
      res.status(400).json({
        mensaje: "Todos los campos son obligatorios"
      });
      return;
    }

    // Enviar el correo electrónico
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: destinatario,
      subject: asunto,
      text: mensaje
    });

    res.status(200).json({
      mensaje: "Correo enviado correctamente"
    });

  } catch (error) {
    console.error("Error al enviar correo:", error);

    res.status(500).json({
      mensaje: "Error al enviar el correo"
    });
  }
};

export const enviarContacto = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const { nombre, correo, telefono, servicio, mensaje } = req.body;

    // Validar campos obligatorios
    if (
      typeof nombre !== "string" ||
      typeof correo !== "string" ||
      typeof mensaje !== "string" ||
      !nombre.trim() ||
      !correo.trim() ||
      !mensaje.trim()
    ) {
      res.status(400).json({
        mensaje: "El nombre, correo y mensaje son obligatorios"
      });
      return;
    }

    // Validar correo electrónico
    const correoValido = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!correoValido.test(correo.trim())) {
      res.status(400).json({
        mensaje: "Ingrese un correo electrónico válido"
      });
      return;
    }

    // Validar longitud de los campos
    if (
      nombre.length > 100 ||
      correo.length > 150 ||
      mensaje.length > 2000 ||
      (telefono != null &&
        (typeof telefono !== "string" || telefono.length > 25)) ||
      (servicio != null &&
        (typeof servicio !== "string" || servicio.length > 100))
    ) {
      res.status(400).json({
        mensaje: "Los datos ingresados no son válidos"
      });
      return;
    }

    // Preparar el contenido del correo
    const contenido = `
Nueva consulta desde la página web de Taruma Arquitectos.

Nombre: ${nombre.trim()}
Correo: ${correo.trim()}
Teléfono: ${telefono || "No proporcionado"}
Servicio de interés: ${servicio || "No especificado"}

Mensaje:
${mensaje.trim()}
    `;

    // Enviar consulta al correo de la empresa
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: "tarumadmn@gmail.com",
      replyTo: correo.trim(),
      subject: "Nueva consulta - Taruma Arquitectos",
      text: contenido
    });

    res.status(200).json({
      mensaje: "Tu mensaje ha sido enviado correctamente"
    });

  } catch (error) {
    console.error("Error al enviar consulta:", error);

    res.status(500).json({
      mensaje: "No se pudo enviar el mensaje. Intente nuevamente"
    });
  }
};
