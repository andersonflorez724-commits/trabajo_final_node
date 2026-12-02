'use strict';

const express = require('express');
const { redSocialController } = require('../controllers/redSocial.controller');
const { autenticar } = require('../middleware/auth');

const router = express.Router();
router.use(autenticar);

router.get('/', redSocialController.listar);
router.get('/:id', redSocialController.obtener);
router.post('/', redSocialController.crear);
router.put('/:id', redSocialController.actualizar);
router.delete('/:id', redSocialController.eliminar);

module.exports = { redSocialRoutes: router };
