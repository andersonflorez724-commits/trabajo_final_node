'use strict';

const { sql } = require('../config/db');

const oauthCodeRepository = {
  async crear({ cuentaId, codigoHash, proveedor, expiraEn }) {
    const [row] = await sql`
      INSERT INTO authentication.codigo_oauth (cuenta_id, codigo_hash, proveedor, expira_en)
      VALUES (${cuentaId}, ${codigoHash}, ${proveedor}, ${expiraEn})
      RETURNING id, cuenta_id, proveedor, usado, expira_en
    `;
    return row;
  },

  async buscarActivoPorHash(codigoHash) {
    const [row] = await sql`
      SELECT id, cuenta_id, proveedor, usado, expira_en
      FROM authentication.codigo_oauth
      WHERE codigo_hash = ${codigoHash}
        AND usado = FALSE
        AND expira_en > NOW()
      LIMIT 1
    `;
    return row || null;
  },

  async marcarUsado(id) {
    await sql`
      UPDATE authentication.codigo_oauth
      SET usado = TRUE
      WHERE id = ${id}
    `;
  }
};

module.exports = { oauthCodeRepository };
