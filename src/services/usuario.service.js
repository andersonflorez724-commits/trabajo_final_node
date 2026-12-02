'use strict';

const { usuarioRepository } = require('../repositories/usuario.repository');
const { telefonoRepository } = require('../repositories/telefono.repository');
const { perfilSocialRepository } = require('../repositories/perfilSocial.repository');
const { validators } = require('../validators/resources');
const { Persona } = require('../models/persona.model');
const { Telefono } = require('../models/telefono.model');
const { PerfilSocial } = require('../models/perfilSocial.model');
const { NotFoundError } = require('../utils/errors');

function agruparPorUsuario(items, aJson) {
  const mapa = new Map();
  for (const item of items) {
    const json = aJson(item);
    const clave = json.usuarioId;
    if (!mapa.has(clave)) mapa.set(clave, []);
    mapa.get(clave).push(json);
  }
  return mapa;
}

const usuarioService = {
  // Vista completa: personas activas con sus telefonos y perfiles agrupados.
  async listar() {
    const [personas, telefonos, perfiles] = await Promise.all([
      usuarioRepository.listarActivos(),
      telefonoRepository.listar(),
      perfilSocialRepository.listar()
    ]);

    const telefonosPorUsuario = agruparPorUsuario(telefonos, (t) => Telefono.fromRow(t).toJSON());
    const perfilesPorUsuario = agruparPorUsuario(perfiles, (p) => PerfilSocial.fromRow(p).toJSON());

    return personas.map((fila) => {
      const persona = Persona.fromRow(fila);
      return persona.toJSON({
        telefonos: telefonosPorUsuario.get(Number(fila.id)) || [],
        perfiles: perfilesPorUsuario.get(Number(fila.id)) || []
      });
    });
  },

  async obtener(id) {
    const idNum = validators.idParam(id);
    const fila = await usuarioRepository.obtenerPorId(idNum);
    if (!fila) {
      throw new NotFoundError('Persona no encontrada');
    }

    const [telefonos, perfiles] = await Promise.all([
      telefonoRepository.listarPorUsuario(idNum),
      perfilSocialRepository.listarPorUsuario(idNum)
    ]);

    return Persona.fromRow(fila).toJSON({
      telefonos: telefonos.map((t) => Telefono.fromRow(t).toJSON()),
      perfiles: perfiles.map((p) => PerfilSocial.fromRow(p).toJSON())
    });
  },

  async crear(payload) {
    const datos = await validators.persona(payload);
    const fila = await usuarioRepository.crear(datos);
    return Persona.fromRow(fila).toJSON();
  },

  async actualizar(id, payload) {
    const idNum = validators.idParam(id);
    const datos = await validators.persona(payload);

    const existente = await usuarioRepository.obtenerPorId(idNum);
    if (!existente) {
      throw new NotFoundError('Persona no encontrada');
    }

    const fila = await usuarioRepository.actualizar(idNum, datos);
    if (!fila) {
      throw new NotFoundError('Persona no encontrada');
    }
    return Persona.fromRow(fila).toJSON();
  },

  async eliminar(id) {
    const idNum = validators.idParam(id);
    const fila = await usuarioRepository.eliminarLogico(idNum);
    if (!fila) {
      throw new NotFoundError('Persona no encontrada');
    }
    return { mensaje: 'Persona eliminada (borrado logico)' };
  }
};

module.exports = { usuarioService };
