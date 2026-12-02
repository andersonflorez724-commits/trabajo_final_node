'use strict';

const { LoginStrategy } = require('./login.strategy');
const { env } = require('../config/env');
const { AppError, UnauthorizedError } = require('../utils/errors');

/**
 * Estrategia de ingreso con Google (OAuth 2.0 Authorization Code).
 * Solo los secretos del proveedor viven en variables de entorno.
 */
class GoogleStrategy extends LoginStrategy {
  get nombre() {
    return 'google';
  }

  crearUrlAutorizacion(state) {
    const params = new URLSearchParams({
      client_id: env.google.clientId,
      redirect_uri: env.google.callbackUrl,
      response_type: 'code',
      scope: 'openid email profile',
      state,
      access_type: 'online',
      prompt: 'select_account'
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
  }

  async autenticar({ code }) {
    if (!env.google.clientId || !env.google.clientSecret) {
      throw new AppError(500, 'Google OAuth no esta configurado');
    }

    let respuestaToken;
    try {
      respuestaToken = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'authorization_code',
          code,
          client_id: env.google.clientId,
          client_secret: env.google.clientSecret,
          redirect_uri: env.google.callbackUrl
        })
      });
    } catch (error) {
      console.error('[google] error de red al canjear el codigo:', error.message);
      throw new AppError(502, 'No fue posible contactar al proveedor Google');
    }

    if (!respuestaToken.ok) {
      throw new UnauthorizedError('No fue posible validar el codigo de Google');
    }

    let datosToken;
    try {
      datosToken = await respuestaToken.json();
    } catch (error) {
      throw new AppError(502, 'Google devolvio una respuesta invalida');
    }

    let respuestaPerfil;
    try {
      respuestaPerfil = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${datosToken.access_token}` }
      });
    } catch (error) {
      console.error('[google] error de red al pedir el perfil:', error.message);
      throw new AppError(502, 'No fue posible contactar al proveedor Google');
    }

    if (!respuestaPerfil.ok) {
      throw new UnauthorizedError('No fue posible obtener el perfil de Google');
    }

    let perfil;
    try {
      perfil = await respuestaPerfil.json();
    } catch (error) {
      throw new AppError(502, 'Google devolvio un perfil invalido');
    }

    return {
      proveedor: 'google',
      proveedorUsuarioId: perfil.sub,
      correo: perfil.email ? String(perfil.email).trim().toLowerCase() : null,
      nombre: perfil.name || (perfil.email ? String(perfil.email).split('@')[0] : 'Usuario Google')
    };
  }
}

module.exports = { GoogleStrategy };
