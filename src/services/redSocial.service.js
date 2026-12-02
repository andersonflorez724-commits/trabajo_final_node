'use strict';

const { redSocialRepository } = require('../repositories/redSocial.repository');
const { validators } = require('../validators/resources');
const { RedSocial } = require('../models/redSocial.model');
const { NotFoundError, ConflictError } = require('../utils/errors');

const redSocialService = {
  async listar() {
    const filas = await redSocialRepository.listar();
    return filas.map((fila) => RedSocial.fromRow(fila).toJSON());
  },

  async obtener(id) {
    const idNum = validators.idParam(id);
    const fila = await redSocialRepository.obtenerPorId(idNum);
    if (!fila) throw new NotFoundError('Red social no encontrada');
    return RedSocial.fromRow(fila).toJSON();
  },

  async crear(payload) {
    const datos = await validators.redSocial(payload);
    try {
      const fila = await redSocialRepository.crear(datos);
      return RedSocial.fromRow(fila).toJSON();
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictError('Ya existe una red social con ese nombre');
      }
      throw error;
    }
  },

  async actualizar(id, payload) {
    const idNum = validators.idParam(id);
    const datos = await validators.redSocial(payload);

    const existente = await redSocialRepository.obtenerPorId(idNum);
    if (!existente) throw new NotFoundError('Red social no encontrada');

    try {
      const fila = await redSocialRepository.actualizar(idNum, datos);
      if (!fila) throw new NotFoundError('Red social no encontrada');
      return RedSocial.fromRow(fila).toJSON();
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictError('Ya existe una red social con ese nombre');
      }
      throw error;
    }
  },

  async eliminar(id) {
    const idNum = validators.idParam(id);

    const existente = await redSocialRepository.obtenerPorId(idNum);
    if (!existente) throw new NotFoundError('Red social no encontrada');

    const total = await redSocialRepository.contarPerfiles(idNum);
    if (total > 0) {
      throw new ConflictError('No se puede eliminar una red social que tiene perfiles asociados');
    }

    await redSocialRepository.eliminar(idNum);
    return { mensaje: 'Red social eliminada correctamente' };
  }
};

module.exports = { redSocialService };
