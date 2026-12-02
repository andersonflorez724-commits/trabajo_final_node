'use strict';

const { sql } = require('../config/db');

const verificacionRepository = {
  async crear({ cuentaId, codigoHash, tipo, expiraEn }) {
    const [row] = await sql`
      INSERT INTO authentication.codigo_verificacion (cuenta_id, codigo_hash, tipo, expira_en)
      VALUES (${cuentaId}, ${codigoHash}, ${tipo}, ${expiraEn})
      RETURNING id, cuenta_id, tipo, intentos, usado, expira_en
    `;
    return row;
  },

  // Invalida todos los codigos previos de la cuenta (al reenviar).
  async invalidarTodos(cuentaId) {
    await sql`
      UPDATE authentication.codigo_verificacion
      SET usado = TRUE
      WHERE cuenta_id = ${cuentaId} AND usado = FALSE
    `;
  },

  async buscarActivoPorTipo(cuentaId, tipo) {
    const [row] = await sql`
      SELECT id, cuenta_id, codigo_hash, tipo, intentos, usado, expira_en
      FROM authentication.codigo_verificacion
      WHERE cuenta_id = ${cuentaId}
        AND tipo = ${tipo}
        AND usado = FALSE
        AND expira_en > NOW()
      ORDER BY creado_en DESC
      LIMIT 1
    `;
    return row || null;
  },

  async buscarActivoPorHash(codigoHash, tipo) {
    const [row] = await sql`
      SELECT id, cuenta_id, codigo_hash, tipo, intentos, usado, expira_en
      FROM authentication.codigo_verificacion
      WHERE codigo_hash = ${codigoHash}
        AND tipo = ${tipo}
        AND usado = FALSE
        AND expira_en > NOW()
      LIMIT 1
    `;
    return row || null;
  },

  async incrementarIntentos(id) {
    const [row] = await sql`
      UPDATE authentication.codigo_verificacion
      SET intentos = intentos + 1
      WHERE id = ${id}
      RETURNING intentos
    `;
    return row ? row.intentos : 0;
  },

  async marcarUsado(id) {
    await sql`
      UPDATE authentication.codigo_verificacion
      SET usado = TRUE
      WHERE id = ${id}
    `;
  }
};

module.exports = { verificacionRepository };
