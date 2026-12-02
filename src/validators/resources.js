'use strict';

const {
  TextoHandler,
  CorreoHandler,
  FechaHandler,
  TelefonoHandler,
  TipoTelefonoHandler,
  UrlHandler,
  IdHandler,
  ejecutarCadena
} = require('./validation.chain');
const { aEnteroPositivo } = require('../utils/validators');
const { ValidationError } = require('../utils/errors');

const validators = {
  persona(payload) {
    return ejecutarCadena(
      [
        new TextoHandler('nombres', { requerido: true, min: 2, max: 100, etiqueta: 'Los nombres' }),
        new TextoHandler('apellidos', { requerido: true, min: 2, max: 100, etiqueta: 'Los apellidos' }),
        new TextoHandler('ciudad', { requerido: true, min: 2, max: 100, etiqueta: 'La ciudad' }),
        new FechaHandler('fechaNacimiento'),
        new CorreoHandler('correo', { requerido: false })
      ],
      payload
    );
  },

  telefono(payload) {
    return ejecutarCadena(
      [
        new IdHandler('usuarioId'),
        new TelefonoHandler('numero'),
        new TipoTelefonoHandler('tipo')
      ],
      payload
    );
  },

  redSocial(payload) {
    return ejecutarCadena(
      [new TextoHandler('nombre', { requerido: true, min: 2, max: 80, etiqueta: 'El nombre' })],
      payload
    );
  },

  perfilSocial(payload) {
    return ejecutarCadena(
      [new IdHandler('usuarioId'), new IdHandler('redSocialId'), new UrlHandler('urlPerfil')],
      payload
    );
  },

  soloUrlPerfil(payload) {
    return ejecutarCadena([new UrlHandler('urlPerfil')], payload);
  },

  idParam(valor, campo = 'id') {
    const numero = aEnteroPositivo(valor);
    if (numero === null) {
      throw new ValidationError([{ campo, mensaje: 'El identificador debe ser un entero positivo' }]);
    }
    return numero;
  }
};

module.exports = { validators };
