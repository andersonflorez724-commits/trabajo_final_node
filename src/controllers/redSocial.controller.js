'use strict';

const { redSocialService } = require('../services/redSocial.service');
const { asyncHandler } = require('../middleware/asyncHandler');

const redSocialController = {
  listar: asyncHandler(async (req, res) => {
    res.status(200).json(await redSocialService.listar());
  }),

  obtener: asyncHandler(async (req, res) => {
    res.status(200).json(await redSocialService.obtener(req.params.id));
  }),

  crear: asyncHandler(async (req, res) => {
    res.status(201).json(await redSocialService.crear(req.body || {}));
  }),

  actualizar: asyncHandler(async (req, res) => {
    res.status(200).json(await redSocialService.actualizar(req.params.id, req.body || {}));
  }),

  eliminar: asyncHandler(async (req, res) => {
    res.status(200).json(await redSocialService.eliminar(req.params.id));
  })
};

module.exports = { redSocialController };
