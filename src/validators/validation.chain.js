'use strict';

const { ValidationError } = require('../utils/errors');
const {
  esCorreoValido,
  normalizarCorreo,
  esTelefonoValido,
  esUrlValida,
  parsearFechaNacimiento,
  TIPOS_TELEFONO,
  aEnteroPositivo
} = require('../utils/validators');

/**
 * Patron Chain of Responsibility: cada eslabon valida un aspecto del payload
 * y pasa el contexto normalizado al siguiente. El ultimo eslabon lanza
 * ValidationError con el detalle de todos los campos que fallaron.
 */
class ValidationHandler {
  constructor() {
    this.siguiente = null;
  }

  setSiguiente(handler) {
    this.siguiente = handler;
    return handler;
  }

  async manejar(contexto) {
    await this.validar(contexto);
    if (this.siguiente) {
      return this.siguiente.manejar(contexto);
    }
    if (contexto.detalles.length > 0) {
      throw new ValidationError(contexto.detalles);
    }
    return contexto.valor;
  }

  async validar() {
    throw new Error('Eslabon de validacion sin implementar');
  }

  agregarError(contexto, campo, mensaje) {
    contexto.detalles.push({ campo, mensaje });
  }
}

class TextoHandler extends ValidationHandler {
  constructor(campo, { requerido = true, min = 1, max = 255, etiqueta } = {}) {
    super();
    this.campo = campo;
    this.requerido = requerido;
    this.min = min;
    this.max = max;
    this.etiqueta = etiqueta || campo;
  }

  async validar(contexto) {
    const bruto = contexto.payload[this.campo];
    const texto = bruto === undefined || bruto === null ? '' : String(bruto).trim();

    if (texto.length === 0) {
      if (this.requerido) {
        this.agregarError(contexto, this.campo, `${this.etiqueta} es obligatorio`);
      }
      return;
    }
    if (texto.length < this.min) {
      this.agregarError(contexto, this.campo, `${this.etiqueta} debe tener al menos ${this.min} caracteres`);
      return;
    }
    if (texto.length > this.max) {
      this.agregarError(contexto, this.campo, `${this.etiqueta} no puede superar ${this.max} caracteres`);
      return;
    }
    contexto.valor[this.campo] = texto;
  }
}

class CorreoHandler extends ValidationHandler {
  constructor(campo = 'correo', { requerido = false } = {}) {
    super();
    this.campo = campo;
    this.requerido = requerido;
  }

  async validar(contexto) {
    const bruto = contexto.payload[this.campo];
    const texto = bruto === undefined || bruto === null ? '' : String(bruto).trim();

    if (texto.length === 0) {
      if (this.requerido) {
        this.agregarError(contexto, this.campo, 'El correo es obligatorio');
      }
      return;
    }
    if (!esCorreoValido(texto)) {
      this.agregarError(contexto, this.campo, 'El correo no tiene un formato valido');
      return;
    }
    contexto.valor[this.campo] = normalizarCorreo(texto);
  }
}

class FechaHandler extends ValidationHandler {
  constructor(campo = 'fechaNacimiento') {
    super();
    this.campo = campo;
  }

  async validar(contexto) {
    const bruto = contexto.payload[this.campo];
    const texto = bruto === undefined || bruto === null ? '' : String(bruto).trim();

    if (texto.length === 0) {
      this.agregarError(contexto, this.campo, 'La fecha de nacimiento es obligatoria');
      return;
    }
    const fecha = parsearFechaNacimiento(texto);
    if (!fecha) {
      this.agregarError(contexto, this.campo, 'La fecha de nacimiento debe ser una fecha real (AAAA-MM-DD) y no futura');
      return;
    }
    contexto.valor[this.campo] = fecha;
  }
}

class TelefonoHandler extends ValidationHandler {
  constructor(campo = 'numero', { requerido = true } = {}) {
    super();
    this.campo = campo;
    this.requerido = requerido;
  }

  async validar(contexto) {
    const bruto = contexto.payload[this.campo];
    const texto = bruto === undefined || bruto === null ? '' : String(bruto).trim();

    if (texto.length === 0) {
      if (this.requerido) {
        this.agregarError(contexto, this.campo, 'El numero de telefono es obligatorio');
      }
      return;
    }
    if (!esTelefonoValido(texto)) {
      this.agregarError(contexto, this.campo, 'El telefono debe tener entre 7 y 15 digitos (admite + inicial)');
      return;
    }
    contexto.valor[this.campo] = texto;
  }
}

class TipoTelefonoHandler extends ValidationHandler {
  constructor(campo = 'tipo') {
    super();
    this.campo = campo;
  }

  async validar(contexto) {
    const texto = String(contexto.payload[this.campo] || '').trim();
    if (!TIPOS_TELEFONO.includes(texto)) {
      this.agregarError(contexto, this.campo, `El tipo debe ser uno de: ${TIPOS_TELEFONO.join(', ')}`);
      return;
    }
    contexto.valor[this.campo] = texto;
  }
}

class UrlHandler extends ValidationHandler {
  constructor(campo = 'urlPerfil') {
    super();
    this.campo = campo;
  }

  async validar(contexto) {
    const bruto = contexto.payload[this.campo];
    const texto = bruto === undefined || bruto === null ? '' : String(bruto).trim();

    if (texto.length === 0) {
      this.agregarError(contexto, this.campo, 'La direccion del perfil es obligatoria');
      return;
    }
    if (texto.length > 255) {
      this.agregarError(contexto, this.campo, 'La direccion no puede superar 255 caracteres');
      return;
    }
    if (!esUrlValida(texto)) {
      this.agregarError(contexto, this.campo, 'La direccion debe empezar por http:// o https://');
      return;
    }
    contexto.valor[this.campo] = texto;
  }
}

class IdHandler extends ValidationHandler {
  constructor(campo) {
    super();
    this.campo = campo;
  }

  async validar(contexto) {
    const numero = aEnteroPositivo(contexto.payload[this.campo]);
    if (numero === null) {
      this.agregarError(contexto, this.campo, 'El identificador debe ser un entero positivo');
      return;
    }
    contexto.valor[this.campo] = numero;
  }
}

class IdParamHandler extends ValidationHandler {
  constructor(campo) {
    super();
    this.campo = campo;
  }

  async validar(contexto) {
    const numero = aEnteroPositivo(contexto.payload[this.campo]);
    if (numero === null) {
      this.agregarError(contexto, this.campo, 'El identificador de la ruta debe ser un entero positivo');
      return;
    }
    contexto.valor[this.campo] = numero;
  }
}

function construirCadena(handlers) {
  if (handlers.length === 0) {
    throw new Error('La cadena de validacion necesita al menos un eslabon');
  }
  for (let i = 0; i < handlers.length - 1; i += 1) {
    handlers[i].setSiguiente(handlers[i + 1]);
  }
  return handlers[0];
}

async function ejecutarCadena(handlers, payload) {
  const contexto = { payload: payload || {}, detalles: [], valor: {} };
  return construirCadena(handlers).manejar(contexto);
}

module.exports = {
  ValidationHandler,
  TextoHandler,
  CorreoHandler,
  FechaHandler,
  TelefonoHandler,
  TipoTelefonoHandler,
  UrlHandler,
  IdHandler,
  IdParamHandler,
  construirCadena,
  ejecutarCadena
};
