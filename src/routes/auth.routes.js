'use strict';

const express = require('express');
const { authController } = require('../controllers/auth.controller');
const { autenticar } = require('../middleware/auth');

const router = express.Router();

router.post('/registro', authController.registro);
router.post('/verificar', authController.verificar);
router.get('/verificar', authController.verificar);
router.post('/reenviar-verificacion', authController.reenviar);
router.post('/login', authController.login);

router.get('/google', authController.google);
router.get('/google/callback', authController.googleCallback);
router.get('/facebook', authController.facebook);
router.get('/facebook/callback', authController.facebookCallback);

router.post('/oauth/token', authController.oauthToken);
router.get('/oauth/resultado', authController.oauthResultado);

router.get('/perfil', autenticar, authController.perfil);

module.exports = { authRoutes: router };
