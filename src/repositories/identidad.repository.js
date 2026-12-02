'use strict';

const { sql } = require('../config/db');

const identidadRepository = {
  async buscarPorProveedor(proveedor, proveedorUsuarioId) {
    const [row] = await sql`
      SELECT id, cuenta_id, proveedor, proveedor_usuario_id, correo
      FROM authentication.identidad_oauth
      WHERE proveedor = ${proveedor} AND proveedor_usuario_id = ${proveedorUsuarioId}
      LIMIT 1
    `;
    return row || null;
  },

  async crear({ cuentaId, proveedor, proveedorUsuarioId, correo }) {
    const [row] = await sql`
      INSERT INTO authentication.identidad_oauth (cuenta_id, proveedor, proveedor_usuario_id, correo)
      VALUES (${cuentaId}, ${proveedor}, ${proveedorUsuarioId}, ${correo})
      ON CONFLICT (proveedor, proveedor_usuario_id) DO NOTHING
      RETURNING id, cuenta_id, proveedor, proveedor_usuario_id, correo
    `;
    return row || (await this.buscarPorProveedor(proveedor, proveedorUsuarioId));
  }
};

module.exports = { identidadRepository };
