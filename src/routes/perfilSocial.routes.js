'use strict';

const express = require('express');
const { perfilSocialController } = require('../controllers/perfilSocial.controller');
const { autenticar } = require('../middleware/auth');

const router = express.Router();
router.use(autenticar);

router.get('/', perfilSocialController.listar);
router.get('/usuario/:usuarioId', perfilSocialController.listarPorUsuario);
router.post('/', perfilSocialController.crear);
router.put('/:redSocialId/:usuarioId', perfilSocialController.actualizar);
router.delete('/:redSocialId/:usuarioId', perfilSocialController.eliminar);

module.exports = { perfilSocialRoutes: router };
