'use strict';

const { authService } = require('../services/auth.service');
const { oauthService } = require('../services/oauth.service');
const { asyncHandler } = require('../middleware/asyncHandler');

function escaparHtml(valor) {
  return String(valor || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const authController = {
  registro: asyncHandler(async (req, res) => {
    const resultado = await authService.registrar(req.body || {});
    res.status(201).json(resultado);
  }),

  verificar: asyncHandler(async (req, res) => {
    if (req.query && req.query.token) {
      const resultado = await authService.verificarEnlace(req.query.token);
      return res.status(200).json(resultado);
    }
    const resultado = await authService.verificarCodigo(req.body || {});
    return res.status(200).json(resultado);
  }),

  reenviar: asyncHandler(async (req, res) => {
    const resultado = await authService.reenviarVerificacion(req.body || {});
    res.status(200).json(resultado);
  }),

  login: asyncHandler(async (req, res) => {
    const resultado = await authService.login(req.body || {});
    res.status(200).json(resultado);
  }),

  google: asyncHandler(async (req, res) => {
    const url = await oauthService.generarUrlAutorizacion('google');
    res.redirect(url);
  }),

  googleCallback: asyncHandler(async (req, res) => {
    const resultado = await oauthService.procesarCallback('google', req.query);
    res.redirect(resultado.redirectUrl);
  }),

  facebook: asyncHandler(async (req, res) => {
    const url = await oauthService.generarUrlAutorizacion('facebook');
    res.redirect(url);
  }),

  facebookCallback: asyncHandler(async (req, res) => {
    const resultado = await oauthService.procesarCallback('facebook', req.query);
    res.redirect(resultado.redirectUrl);
  }),

  oauthToken: asyncHandler(async (req, res) => {
    const resultado = await oauthService.canjearCodigo((req.body || {}).codigo);
    res.status(200).json(resultado);
  }),

  oauthResultado: asyncHandler(async (req, res) => {
    const codigo = escaparHtml(req.query.codigo);
    const proveedor = escaparHtml(req.query.proveedor || '');
    const html = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>Resultado OAuth</title>
  <style>
    body { font-family: system-ui, sans-serif; background:#0f172a; color:#e2e8f0; display:flex;
           min-height:100vh; align-items:center; justify-content:center; margin:0; padding:24px; }
    .card { background:#1e293b; padding:32px; border-radius:16px; max-width:640px; width:100%; }
    code { display:block; word-break:break-all; background:#0f172a; padding:16px; border-radius:8px;
           margin:12px 0; color:#38bdf8; font-size:14px; }
    h1 { font-size:20px; margin-top:0; }
    p { color:#94a3b8; line-height:1.5; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Ingreso con ${proveedor || 'proveedor'} completado</h1>
    <p>Copie este codigo de un solo uso y canjéelo en <strong>POST /api/auth/oauth/token</strong>
       (vence en 5 minutos y solo sirve una vez).</p>
    <code>${codigo || 'Sin codigo recibido'}</code>
    <p>El token JWT nunca viaja por la URL: se obtiene canjeando este codigo.</p>
  </div>
</body>
</html>`;
    res.status(200).type('html').send(html);
  }),

  perfil: asyncHandler(async (req, res) => {
    const perfil = await authService.obtenerPerfil(req.usuario.id);
    res.status(200).json(perfil);
  })
};

module.exports = { authController };
