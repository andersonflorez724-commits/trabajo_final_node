'use strict';

const express = require('express');
const cors = require('cors');
const { env } = require('./config/env');
const { usuarioRoutes } = require('./routes/usuario.routes');
const { telefonoRoutes } = require('./routes/telefono.routes');
const { redSocialRoutes } = require('./routes/redSocial.routes');
const { perfilSocialRoutes } = require('./routes/perfilSocial.routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(',') }));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    servicio: 'srv-gestion',
    estado: 'activo',
    mensaje: 'Microservicio de gestion de personal en funcionamiento'
  });
});

app.use('/api/usuarios', usuarioRoutes);
app.use('/api/telefonos', telefonoRoutes);
app.use('/api/redes-sociales', redSocialRoutes);
app.use('/api/perfiles-sociales', perfilSocialRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = { app };
