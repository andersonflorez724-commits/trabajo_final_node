'use strict';

const { perfilSocialRepository } = require('../repositories/perfilSocial.repository');
const { usuarioRepository } = require('../repositories/usuario.repository');
const { redSocialRepository } = require('../repositories/redSocial.repository');
const { validators } = require('../validators/resources');
const { PerfilSocial } = require('../models/perfilSocial.model');
const { NotFoundError, ValidationError, ConflictError } = require('../utils/errors');

async function asegurarReferencias(usuarioId, redSocialId) {
  const detalles = [];
  if (!(await usuarioRepository.existeActivo(usuarioId))) {
    detalles.push({ campo: 'usuarioId', mensaje: 'La persona indicada no existe o esta inactiva' });
  }
  if (!(await redSocialRepository.obtenerPorId(redSocialId))) {
    detalles.push({ campo: 'redSocialId', mensaje: 'La red social indicada no existe' });
  }
  if (detalles.length > 0) {
    throw new ValidationError(detalles);
  }
}

const perfilSocialService = {
  async listar() {
    const filas = await perfilSocialRepository.listar();
    return filas.map((fila) => PerfilSocial.fromRow(fila).toJSON());
  },

  async listarPorUsuario(usuarioId) {
    const idNum = validators.idParam(usuarioId, 'usuarioId');
    if (!(await usuarioRepository.existeActivo(idNum))) {
      throw new NotFoundError('Persona no encontrada');
    }
    const filas = await perfilSocialRepository.listarPorUsuario(idNum);
    return filas.map((fila) => PerfilSocial.fromRow(fila).toJSON());
  },

  async crear(payload) {
    const datos = await validators.perfilSocial(payload);
    await asegurarReferencias(datos.usuarioId, datos.redSocialId);

    try {
      await perfilSocialRepository.crear(datos);
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictError('La persona ya tiene un perfil en esa red social');
      }
      throw error;
    }

    const fila = await perfilSocialRepository.obtener(datos.redSocialId, datos.usuarioId);
    return PerfilSocial.fromRow(fila).toJSON();
  },

  async actualizar(redSocialId, usuarioId, payload) {
    const redId = validators.idParam(redSocialId, 'redSocialId');
    const usuId = validators.idParam(usuarioId, 'usuarioId');
    const datos = await validators.soloUrlPerfil(payload);

    const existente = await perfilSocialRepository.obtener(redId, usuId);
    if (!existente) {
      throw new NotFoundError('Perfil social no encontrado');
    }

    const fila = await perfilSocialRepository.actualizar(redId, usuId, datos);
    return PerfilSocial.fromRow(fila).toJSON();
  },

  async eliminar(redSocialId, usuarioId) {
    const redId = validators.idParam(redSocialId, 'redSocialId');
    const usuId = validators.idParam(usuarioId, 'usuarioId');

    const fila = await perfilSocialRepository.eliminar(redId, usuId);
    if (!fila) {
      throw new NotFoundError('Perfil social no encontrado');
    }
    return { mensaje: 'Perfil social eliminado correctamente' };
  }
};

module.exports = { perfilSocialService };
