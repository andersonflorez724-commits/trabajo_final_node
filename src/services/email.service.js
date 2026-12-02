'use strict';

const emailjs = require('@emailjs/nodejs');
const { env } = require('../config/env');

let inicializado = false;

function inicializar() {
  if (inicializado) return;
  emailjs.init({
    publicKey: env.emailjs.publicKey,
    privateKey: env.emailjs.privateKey
  });
  inicializado = true;
}

/**
 * Envia el codigo/enlace de verificacion con EmailJS desde el backend.
 * Lanza error si la configuracion falta o el envio falla; el llamador decide
 * como informarlo sin detener el flujo principal.
 */
async function enviarVerificacion({ toEmail, nombre, codigo, enlace }) {
  if (!env.emailjs.serviceId || !env.emailjs.templateId || !env.emailjs.publicKey) {
    throw new Error('EmailJS no esta configurado (faltan variables de entorno)');
  }
  inicializar();
  return emailjs.send(
    env.emailjs.serviceId,
    env.emailjs.templateId,
    {
      to_email: toEmail,
      email: toEmail,
      nombre,
      codigo,
      enlace,
      link: enlace
    },
    {
      publicKey: env.emailjs.publicKey,
      privateKey: env.emailjs.privateKey
    }
  );
}

module.exports = { enviarVerificacion };
