'use strict';

const express = require('express');
const { reporteController } = require('../controllers/reporte.controller');
const { autenticar } = require('../middleware/auth');

const router = express.Router();
router.use(autenticar);

router.get('/personas', reporteController.personas);

module.exports = { reporteRoutes: router };
