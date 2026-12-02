'use strict';

const RE_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RE_TELEFONO = /^\+?\d{7,15}$/;
const TIPOS_TELEFONO = ['Celular', 'Fijo', 'Trabajo', 'Otro'];
const RE_FECHA = /^\d{4}-\d{2}-\d{2}$/;

function normalizarCorreo(valor) {
  return String(valor || '').trim().toLowerCase();
}

function esCorreoValido(valor) {
  const correo = normalizarCorreo(valor);
  return correo.length > 0 && correo.length <= 150 && RE_CORREO.test(correo);
}

function esTelefonoValido(valor) {
  return RE_TELEFONO.test(String(valor || '').trim());
}

function esUrlValida(valor) {
  const texto = String(valor || '').trim();
  return /^https?:\/\/.+/i.test(texto);
}

/**
 * Valida que sea una fecha real (AAAA-MM-DD) y no futura.
 * Devuelve la fecha normalizada o null.
 */
function parsearFechaNacimiento(valor) {
  const texto = String(valor || '').trim();
  if (!RE_FECHA.test(texto)) return null;

  const [anio, mes, dia] = texto.split('-').map(Number);
  const fecha = new Date(Date.UTC(anio, mes - 1, dia));

  const esReal =
    fecha.getUTCFullYear() === anio &&
    fecha.getUTCMonth() === mes - 1 &&
    fecha.getUTCDate() === dia;

  if (!esReal) return null;

  const hoy = new Date();
  const hoyUtc = Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), hoy.getUTCDate());
  if (fecha.getTime() > hoyUtc) return null;

  return texto;
}

function calcularEdad(fechaNacimiento) {
  const texto = String(fechaNacimiento || '').slice(0, 10);
  if (!RE_FECHA.test(texto)) return null;

  const [anio, mes, dia] = texto.split('-').map(Number);
  const hoy = new Date();
  let edad = hoy.getUTCFullYear() - anio;
  const mesActual = hoy.getUTCMonth() + 1;
  const diaActual = hoy.getUTCDate();

  if (mesActual < mes || (mesActual === mes && diaActual < dia)) {
    edad -= 1;
  }
  return edad >= 0 ? edad : null;
}

function aEnteroPositivo(valor) {
  const numero = Number(valor);
  if (!Number.isInteger(numero) || numero <= 0) return null;
  return numero;
}

module.exports = {
  RE_CORREO,
  RE_TELEFONO,
  RE_FECHA,
  TIPOS_TELEFONO,
  normalizarCorreo,
  esCorreoValido,
  esTelefonoValido,
  esUrlValida,
  parsearFechaNacimiento,
  calcularEdad,
  aEnteroPositivo
};
