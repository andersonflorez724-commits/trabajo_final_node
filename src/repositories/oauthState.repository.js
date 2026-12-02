'use strict';

const { sql } = require('../config/db');

const oauthStateRepository = {
  async crear({ state, proveedor, expiraEn }) {
    await sql`
      INSERT INTO authentication.oauth_state (state, proveedor, expira_en)
      VALUES (${state}, ${proveedor}, ${expiraEn})
    `;
  },

  // Consume el state (un solo uso). Devuelve la fila si era valido.
  async consumir(state) {
    const [row] = await sql`
      DELETE FROM authentication.oauth_state
      WHERE state = ${state}
        AND expira_en > NOW()
      RETURNING id, state, proveedor, expira_en
    `;
    return row || null;
  }
};

module.exports = { oauthStateRepository };
