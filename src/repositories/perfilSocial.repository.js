'use strict';

const { sql } = require('../config/db');

// Todas las consultas usan plantillas parametrizadas (nunca concatenacion de valores).
const perfilSocialRepository = {
  async listar() {
    return sql`
      SELECT p.usuario_id,
             p.red_social_id,
             p.url_perfil,
             r.nombre AS red_social_nombre,
             (u.nombres || ' ' || u.apellidos) AS usuario_nombre
      FROM personal_management.perfil_social p
      JOIN personal_management.red_social r ON r.id = p.red_social_id
      JOIN personal_management.usuario u ON u.id = p.usuario_id
      ORDER BY p.usuario_id, r.nombre
    `;
  },

  async listarPorUsuario(usuarioId) {
    return sql`
      SELECT p.usuario_id,
             p.red_social_id,
             p.url_perfil,
             r.nombre AS red_social_nombre,
             (u.nombres || ' ' || u.apellidos) AS usuario_nombre
      FROM personal_management.perfil_social p
      JOIN personal_management.red_social r ON r.id = p.red_social_id
      JOIN personal_management.usuario u ON u.id = p.usuario_id
      WHERE p.usuario_id = ${usuarioId}
      ORDER BY r.nombre
    `;
  },

  async obtener(redSocialId, usuarioId) {
    const [row] = await sql`
      SELECT p.usuario_id,
             p.red_social_id,
             p.url_perfil,
             r.nombre AS red_social_nombre,
             (u.nombres || ' ' || u.apellidos) AS usuario_nombre
      FROM personal_management.perfil_social p
      JOIN personal_management.red_social r ON r.id = p.red_social_id
      JOIN personal_management.usuario u ON u.id = p.usuario_id
      WHERE p.red_social_id = ${redSocialId} AND p.usuario_id = ${usuarioId}
      LIMIT 1
    `;
    return row || null;
  },

  async crear({ usuarioId, redSocialId, urlPerfil }) {
    const [row] = await sql`
      INSERT INTO personal_management.perfil_social (usuario_id, red_social_id, url_perfil)
      VALUES (${usuarioId}, ${redSocialId}, ${urlPerfil})
      RETURNING usuario_id, red_social_id, url_perfil
    `;
    return row;
  },

  async actualizar(redSocialId, usuarioId, { urlPerfil }) {
    const [row] = await sql`
      UPDATE personal_management.perfil_social
      SET url_perfil = ${urlPerfil}
      WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
      RETURNING usuario_id, red_social_id, url_perfil
    `;
    return row || null;
  },

  async eliminar(redSocialId, usuarioId) {
    const [row] = await sql`
      DELETE FROM personal_management.perfil_social
      WHERE red_social_id = ${redSocialId} AND usuario_id = ${usuarioId}
      RETURNING usuario_id, red_social_id
    `;
    return row || null;
  }
};

module.exports = { perfilSocialRepository };
