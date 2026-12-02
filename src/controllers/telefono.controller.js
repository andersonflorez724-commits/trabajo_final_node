'use strict';

const { telefonoService } = require('../services/telefono.service');
const { asyncHandler } = require('../middleware/asyncHandler');

const telefonoController = {
  listar: asyncHandler(async (req, res) => {
    res.status(200).json(await telefonoService.listar());
  }),

  listarPorUsuario: asyncHandler(async (req, res) => {
    res.status(200).json(await telefonoService.listarPorUsuario(req.params.usuarioId));
  }),

  crear: asyncHandler(async (req, res) => {
    res.status(201).json(await telefonoService.crear(req.body || {}));
  }),

  actualizar: asyncHandler(async (req, res) => {
    res.status(200).json(await telefonoService.actualizar(req.params.id, req.body || {}));
  }),

  eliminar: asyncHandler(async (req, res) => {
    res.status(200).json(await telefonoService.eliminar(req.params.id));
  })
};

module.exports = { telefonoController };
