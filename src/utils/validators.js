'use strict';

const { ValidationError } = require('./errors');

const RE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function normalizarCorreo(valor) {
  return String(valor || '').trim().toLowerCase();
}

function esCorreoValido(valor) {
  const correo = normalizarCorreo(valor);
  return correo.length > 0 && correo.length <= 150 && RE_CORREO.test(correo);
}

/**
 * Valida los datos de registro. Devuelve un objeto normalizado o lanza
 * ValidationError con el detalle de cada campo que falla.
 */
function validarRegistro({ correo, password, nombre }) {
  const detalles = [];
  const correoNorm = normalizarCorreo(correo);
  const nombreNorm = String(nombre || '').trim();
  const passwordStr = String(password || '');

  if (!esCorreoValido(correoNorm)) {
    detalles.push({ campo: 'correo', mensaje: 'El correo no tiene un formato valido' });
  }
  if (nombreNorm.length < 2 || nombreNorm.length > 120) {
    detalles.push({ campo: 'nombre', mensaje: 'El nombre debe tener entre 2 y 120 caracteres' });
  }
  if (passwordStr.length < 8) {
    detalles.push({ campo: 'password', mensaje: 'La contrasena debe tener al menos 8 caracteres' });
  }
  if (!/[A-Z]/.test(passwordStr)) {
    detalles.push({ campo: 'password', mensaje: 'La contrasena debe incluir al menos una mayuscula' });
  }
  if (!/[a-z]/.test(passwordStr)) {
    detalles.push({ campo: 'password', mensaje: 'La contrasena debe incluir al menos una minuscula' });
  }
  if (!/[0-9]/.test(passwordStr)) {
    detalles.push({ campo: 'password', mensaje: 'La contrasena debe incluir al menos un numero' });
  }

  if (detalles.length > 0) {
    throw new ValidationError(detalles);
  }

  return { correo: correoNorm, password: passwordStr, nombre: nombreNorm };
}

function validarCorreo(correo) {
  const correoNorm = normalizarCorreo(correo);
  if (!esCorreoValido(correoNorm)) {
    throw new ValidationError([{ campo: 'correo', mensaje: 'El correo no tiene un formato valido' }]);
  }
  return correoNorm;
}

function validarLogin({ correo, password }) {
  const detalles = [];
  const correoNorm = normalizarCorreo(correo);
  const passwordStr = String(password || '');

  if (!esCorreoValido(correoNorm)) {
    detalles.push({ campo: 'correo', mensaje: 'El correo no tiene un formato valido' });
  }
  if (passwordStr.length === 0) {
    detalles.push({ campo: 'password', mensaje: 'La contrasena es obligatoria' });
  }
  if (detalles.length > 0) {
    throw new ValidationError(detalles);
  }
  return { correo: correoNorm, password: passwordStr };
}

function validarCodigo({ correo, codigo }) {
  const correoNorm = normalizarCorreo(correo);
  const codigoStr = String(codigo || '').trim();
  const detalles = [];
  if (!esCorreoValido(correoNorm)) {
    detalles.push({ campo: 'correo', mensaje: 'El correo no tiene un formato valido' });
  }
  if (!/^\d{6}$/.test(codigoStr)) {
    detalles.push({ campo: 'codigo', mensaje: 'El codigo debe tener 6 digitos' });
  }
  if (detalles.length > 0) {
    throw new ValidationError(detalles);
  }
  return { correo: correoNorm, codigo: codigoStr };
}

module.exports = {
  normalizarCorreo,
  esCorreoValido,
  validarRegistro,
  validarCorreo,
  validarLogin,
  validarCodigo
};
