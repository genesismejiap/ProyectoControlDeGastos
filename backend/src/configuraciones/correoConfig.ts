/**
 * Configuración del servicio de correo (Nodemailer + Gmail).
 *
 * Variables de entorno (.env): EMAIL_USER (cuenta de Gmail) y EMAIL_PASSWORD
 * (contraseña de aplicación de Google).
 *
 * Desde las funciones de Vercel la salida SMTP es inestable: el puerto 587
 * devuelve ETIMEDOUT ("Greeting never received") y el 465 funciona de forma
 * intermitente. Se deja el 465, que es el único que llegó a entregar, con
 * tiempos de espera cortos para que una petición no quede colgada cuando la
 * conexión se corta. En local funciona siempre.
 */

import nodemailer from "nodemailer";
import "dotenv/config";

/** Transportador reutilizable para enviar correos con Gmail. */
export const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  },
  connectionTimeout: 25000,
  greetingTimeout: 25000,
  socketTimeout: 25000
});
