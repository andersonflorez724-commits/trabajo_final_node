'use strict';

const express = require('express');
const cors = require('cors');
const { env } = require('./config/env');
const { authRoutes } = require('./routes/auth.routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(',') }));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

app.get('/', (req, res) => {
  res.status(200).json({
    servicio: 'srv-autenticacion',
    estado: 'activo',
    mensaje: 'Microservicio de autenticacion en funcionamiento'
  });
});

app.use('/api/auth', authRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = { app };
