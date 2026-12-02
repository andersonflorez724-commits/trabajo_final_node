'use strict';

const { sql } = require('../config/db');

const telefonoRepository = {
  async listar() {
    return sql`
      SELECT id, usuario_id, numero, tipo, estado
      FROM personal_management.telefono
      ORDER BY id
    `;
  },

  async listarPorUsuario(usuarioId) {
    return sql`
      SELECT id, usuario_id, numero, tipo, estado
      FROM personal_management.telefono
      WHERE usuario_id = ${usuarioId}
      ORDER BY id
    `;
  },

  async obtenerPorId(id) {
    const [row] = await sql`
      SELECT id, usuario_id, numero, tipo, estado
      FROM personal_management.telefono
      WHERE id = ${id}
      LIMIT 1
    `;
    return row || null;
  },

  async crear({ usuarioId, numero, tipo }) {
    const [row] = await sql`
      INSERT INTO personal_management.telefono (usuario_id, numero, tipo)
      VALUES (${usuarioId}, ${numero}, ${tipo})
      RETURNING id, usuario_id, numero, tipo, estado
    `;
    return row;
  },

  async actualizar(id, { usuarioId, numero, tipo }) {
    const [row] = await sql`
      UPDATE personal_management.telefono
      SET usuario_id = ${usuarioId}, numero = ${numero}, tipo = ${tipo}
      WHERE id = ${id}
      RETURNING id, usuario_id, numero, tipo, estado
    `;
    return row || null;
  },

  async eliminar(id) {
    const [row] = await sql`
      DELETE FROM personal_management.telefono
      WHERE id = ${id}
      RETURNING id
    `;
    return row || null;
  }
};

module.exports = { telefonoRepository };
