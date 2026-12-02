'use strict';

const express = require('express');
const { telefonoController } = require('../controllers/telefono.controller');
const { autenticar } = require('../middleware/auth');

const router = express.Router();
router.use(autenticar);

router.get('/', telefonoController.listar);
router.get('/usuario/:usuarioId', telefonoController.listarPorUsuario);
router.post('/', telefonoController.crear);
router.put('/:id', telefonoController.actualizar);
router.delete('/:id', telefonoController.eliminar);

module.exports = { telefonoRoutes: router };
