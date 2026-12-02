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

    const respuestaToken = await fetch(
      `https://graph.facebook.com/v19.0/oauth/access_token?${paramsToken.toString()}`
    );
    if (!respuestaToken.ok) {
      throw new UnauthorizedError('No fue posible validar el codigo de Facebook');
    }
    const datosToken = await respuestaToken.json();

    const paramsPerfil = new URLSearchParams({
      fields: 'id,name,email',
      access_token: datosToken.access_token
    });
    const respuestaPerfil = await fetch(
      `https://graph.facebook.com/me?${paramsPerfil.toString()}`
    );
    if (!respuestaPerfil.ok) {
      throw new UnauthorizedError('No fue posible obtener el perfil de Facebook');
    }
    const perfil = await respuestaPerfil.json();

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
