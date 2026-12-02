'use strict';

const { usuarioService } = require('../services/usuario.service');
const { asyncHandler } = require('../middleware/asyncHandler');

const usuarioController = {
  listar: asyncHandler(async (req, res) => {
    res.status(200).json(await usuarioService.listar());
  }),

  obtener: asyncHandler(async (req, res) => {
    res.status(200).json(await usuarioService.obtener(req.params.id));
  }),

  crear: asyncHandler(async (req, res) => {
    res.status(201).json(await usuarioService.crear(req.body || {}));
  }),

  actualizar: asyncHandler(async (req, res) => {
    res.status(200).json(await usuarioService.actualizar(req.params.id, req.body || {}));
  }),

  eliminar: asyncHandler(async (req, res) => {
    res.status(200).json(await usuarioService.eliminar(req.params.id));
  })
};

module.exports = { usuarioController };
