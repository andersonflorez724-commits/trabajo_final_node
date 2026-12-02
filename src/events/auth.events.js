'use strict';

const { EventEmitter } = require('events');
const emailService = require('../services/email.service');

/**
 * Patron Observer: cuando se registra una cuenta (o se reenvia la
 * verificacion) se publica el evento "cuenta.registrada" y un observador
 * envia el correo. El publicador no conoce los detalles del envio.
 */
class AuthEventBus extends EventEmitter {
  // Emision asincrona: espera a los observadores y devuelve sus resultados.
  async emitAsync(evento, payload) {
    const observadores = this.listeners(evento);
    const resultados = [];
    for (const observador of observadores) {
      resultados.push(await Promise.resolve(observador(payload)));
    }
    return resultados;
  }
}

const bus = new AuthEventBus();

bus.on('cuenta.registrada', async ({ toEmail, nombre, codigo, enlace }) => {
  try {
    await emailService.enviarVerificacion({ toEmail, nombre, codigo, enlace });
    return { enviado: true };
  } catch (error) {
    // Se registra y se informa, pero no se detiene el flujo.
    console.error('[observer] No se pudo enviar la verificacion:', error.message);
    return { enviado: false, error: error.message };
  }
});

module.exports = { bus };
