'use strict';

const { sql } = require('../config/db');

const redSocialRepository = {
  async listar() {
    return sql`
      SELECT id, nombre
      FROM personal_management.red_social
      ORDER BY id
    `;
  },

  async obtenerPorId(id) {
    const [row] = await sql`
      SELECT id, nombre
      FROM personal_management.red_social
      WHERE id = ${id}
      LIMIT 1
    `;
    return row || null;
  },

  async crear({ nombre }) {
    const [row] = await sql`
      INSERT INTO personal_management.red_social (nombre)
      VALUES (${nombre})
      RETURNING id, nombre
    `;
    return row;
  },

  async actualizar(id, { nombre }) {
    const [row] = await sql`
      UPDATE personal_management.red_social
      SET nombre = ${nombre}
      WHERE id = ${id}
      RETURNING id, nombre
    `;
    return row || null;
  },

  async contarPerfiles(id) {
    const [row] = await sql`
      SELECT COUNT(*)::int AS total
      FROM personal_management.perfil_social
      WHERE red_social_id = ${id}
    `;
    return row ? row.total : 0;
  },

  async eliminar(id) {
    const [row] = await sql`
      DELETE FROM personal_management.red_social
      WHERE id = ${id}
      RETURNING id
    `;
    return row || null;
  }
};

module.exports = { redSocialRepository };
