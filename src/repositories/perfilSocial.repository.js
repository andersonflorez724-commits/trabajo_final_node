'use strict';

const { sql } = require('../config/db');

const SELECT_BASE = `
  SELECT p.usuario_id,
         p.red_social_id,
         p.url_perfil,
         r.nombre AS red_social_nombre,
         (u.nombres || ' ' || u.apellidos) AS usuario_nombre
  FROM personal_management.perfil_social p
  JOIN personal_management.red_social r ON r.id = p.red_social_id
  JOIN personal_management.usuario u ON u.id = p.usuario_id
`;

const perfilSocialRepository = {
  async listar() {
    return sql.unsafe(`${SELECT_BASE} ORDER BY p.usuario_id, r.nombre`);
  },

  async listarPorUsuario(usuarioId) {
    return sql.unsafe(`${SELECT_BASE} WHERE p.usuario_id = $1 ORDER BY r.nombre`, [usuarioId]);
  },

  async obtener(redSocialId, usuarioId) {
    const [row] = await sql.unsafe(
      `${SELECT_BASE} WHERE p.red_social_id = $1 AND p.usuario_id = $2 LIMIT 1`,
      [redSocialId, usuarioId]
    );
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
