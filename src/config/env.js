'use strict';

require('dotenv').config();

function requerido(nombre, valor) {
  if (valor === undefined || valor === null || String(valor).trim() === '') {
    throw new Error(`Variable de entorno obligatoria no definida: ${nombre}`);
  }
  return valor;
}

const env = {
  port: Number(process.env.PORT || 3001),
  databaseUrl: requerido('DATABASE_URL', process.env.DATABASE_URL),
  jwtSecret: requerido('JWT_SECRET', process.env.JWT_SECRET),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  authPublicUrl: (process.env.AUTH_PUBLIC_URL || 'http://localhost:3001').replace(/\/$/, ''),
  appRedirectUrl: process.env.APP_REDIRECT_URL || 'http://localhost:3001/api/auth/oauth/resultado',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID || '',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
    callbackUrl: process.env.GOOGLE_CALLBACK_URL || 'http://localhost:3001/api/auth/google/callback'
  },
  facebook: {
    appId: process.env.FACEBOOK_APP_ID || '',
    appSecret: process.env.FACEBOOK_APP_SECRET || '',
    callbackUrl: process.env.FACEBOOK_CALLBACK_URL || 'http://localhost:3001/api/auth/facebook/callback'
  },
  emailjs: {
    serviceId: process.env.EMAILJS_SERVICE_ID || '',
    templateId: process.env.EMAILJS_TEMPLATE_ID || '',
    publicKey: process.env.EMAILJS_PUBLIC_KEY || '',
    privateKey: process.env.EMAILJS_PRIVATE_KEY || ''
  }
};

module.exports = { env };
