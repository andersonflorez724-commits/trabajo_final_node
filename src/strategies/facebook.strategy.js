'use strict';

const { LoginStrategy } = require('./login.strategy');
const { env } = require('../config/env');
const { AppError, UnauthorizedError } = require('../utils/errors');

/**
 * Estrategia de ingreso con Facebook (OAuth 2.0 Authorization Code).
 */
class FacebookStrategy extends LoginStrategy {
  get nombre() {
    return 'facebook';
  }

  crearUrlAutorizacion(state) {
    const params = new URLSearchParams({
      client_id: env.facebook.appId,
      redirect_uri: env.facebook.callbackUrl,
      response_type: 'code',
      scope: 'email public_profile',
      state
    });
    return `https://www.facebook.com/v19.0/dialog/oauth?${params.toString()}`;
  }

  async autenticar({ code }) {
    if (!env.facebook.appId || !env.facebook.appSecret) {
      throw new AppError(500, 'Facebook OAuth no esta configurado');
    }

    const paramsToken = new URLSearchParams({
      client_id: env.facebook.appId,
      client_secret: env.facebook.appSecret,
      redirect_uri: env.facebook.callbackUrl,
      code
    });

    let respuestaToken;
    try {
      respuestaToken = await fetch(
        `https://graph.facebook.com/v19.0/oauth/access_token?${paramsToken.toString()}`
      );
    } catch (error) {
      console.error('[facebook] error de red al canjear el codigo:', error.message);
      throw new AppError(502, 'No fue posible contactar al proveedor Facebook');
    }

    if (!respuestaToken.ok) {
      throw new UnauthorizedError('No fue posible validar el codigo de Facebook');
    }

    let datosToken;
    try {
      datosToken = await respuestaToken.json();
    } catch (error) {
      throw new AppError(502, 'Facebook devolvio una respuesta invalida');
    }

    const paramsPerfil = new URLSearchParams({
      fields: 'id,name,email',
      access_token: datosToken.access_token
    });

    let respuestaPerfil;
    try {
      respuestaPerfil = await fetch(
        `https://graph.facebook.com/me?${paramsPerfil.toString()}`
      );
    } catch (error) {
      console.error('[facebook] error de red al pedir el perfil:', error.message);
      throw new AppError(502, 'No fue posible contactar al proveedor Facebook');
    }

    if (!respuestaPerfil.ok) {
      throw new UnauthorizedError('No fue posible obtener el perfil de Facebook');
    }

    let perfil;
    try {
      perfil = await respuestaPerfil.json();
    } catch (error) {
      throw new AppError(502, 'Facebook devolvio un perfil invalido');
    }

    // Facebook puede no entregar el correo; oauth.service lo controla.
    return {
      proveedor: 'facebook',
      proveedorUsuarioId: perfil.id,
      correo: perfil.email ? String(perfil.email).trim().toLowerCase() : null,
      nombre: perfil.name || 'Usuario Facebook'
    };
  }
}

module.exports = { FacebookStrategy };
