'use strict';

const { telefonoRepository } = require('../repositories/telefono.repository');
const { usuarioRepository } = require('../repositories/usuario.repository');
const { validators } = require('../validators/resources');
const { Telefono } = require('../models/telefono.model');
const { NotFoundError, ValidationError } = require('../utils/errors');

async function asegurarPersona(usuarioId) {
  const existe = await usuarioRepository.existeActivo(usuarioId);
  if (!existe) {
    throw new ValidationError([
      { campo: 'usuarioId', mensaje: 'La persona indicada no existe o esta inactiva' }
    ]);
  }
}

const telefonoService = {
  async listar() {
    const filas = await telefonoRepository.listar();
    return filas.map((fila) => Telefono.fromRow(fila).toJSON());
  },

  async listarPorUsuario(usuarioId) {
    const idNum = validators.idParam(usuarioId, 'usuarioId');
    await asegurarPersona(idNum);
    const filas = await telefonoRepository.listarPorUsuario(idNum);
    return filas.map((fila) => Telefono.fromRow(fila).toJSON());
  },

  async crear(payload) {
    const datos = await validators.telefono(payload);
    await asegurarPersona(datos.usuarioId);
    const fila = await telefonoRepository.crear(datos);
    return Telefono.fromRow(fila).toJSON();
  },

  async actualizar(id, payload) {
    const idNum = validators.idParam(id);
    const datos = await validators.telefono(payload);
    await asegurarPersona(datos.usuarioId);

    const existente = await telefonoRepository.obtenerPorId(idNum);
    if (!existente) {
      throw new NotFoundError('Telefono no encontrado');
    }

    const fila = await telefonoRepository.actualizar(idNum, datos);
    if (!fila) {
      throw new NotFoundError('Telefono no encontrado');
    }
    return Telefono.fromRow(fila).toJSON();
  },

  async eliminar(id) {
    const idNum = validators.idParam(id);
    const fila = await telefonoRepository.eliminar(idNum);
    if (!fila) {
      throw new NotFoundError('Telefono no encontrado');
    }
    return { mensaje: 'Telefono eliminado correctamente' };
  }
};

module.exports = { telefonoService };
