'use strict';

const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 10;

async function hashPassword(password) {
  return bcrypt.hash(password, SALT_ROUNDS);
}

async function verificarPassword(password, hash) {
  if (!hash) return false;
  return bcrypt.compare(password, hash);
}

// Codigo de verificacion de 6 digitos.
function generarCodigoNumerico() {
  return String(crypto.randomInt(0, 1000000)).padStart(6, '0');
}

// Hash determinista para guardar codigos y tokens (nunca en texto plano).
function hashToken(valor) {
  return crypto.createHash('sha256').update(String(valor)).digest('hex');
}

function generarTokenAleatorio(bytes = 32) {
  return crypto.randomBytes(bytes).toString('hex');
}

function comparacionSegura(a, b) {
  const bufA = Buffer.from(String(a));
  const bufB = Buffer.from(String(b));
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

module.exports = {
  hashPassword,
  verificarPassword,
  generarCodigoNumerico,
  hashToken,
  generarTokenAleatorio,
  comparacionSegura
};
