'use strict';

const { perfilSocialService } = require('../services/perfilSocial.service');
const { asyncHandler } = require('../middleware/asyncHandler');

const perfilSocialController = {
  listar: asyncHandler(async (req, res) => {
    res.status(200).json(await perfilSocialService.listar());
  }),

  listarPorUsuario: asyncHandler(async (req, res) => {
    res.status(200).json(await perfilSocialService.listarPorUsuario(req.params.usuarioId));
  }),

  crear: asyncHandler(async (req, res) => {
    res.status(201).json(await perfilSocialService.crear(req.body || {}));
  }),

  actualizar: asyncHandler(async (req, res) => {
    res.status(200).json(
      await perfilSocialService.actualizar(
        req.params.redSocialId,
        req.params.usuarioId,
        req.body || {}
      )
    );
  }),

  eliminar: asyncHandler(async (req, res) => {
    res.status(200).json(
      await perfilSocialService.eliminar(req.params.redSocialId, req.params.usuarioId)
    );
  })
};

module.exports = { perfilSocialController };
