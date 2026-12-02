'use strict';

const express = require('express');
const cors = require('cors');
const { env } = require('./config/env');
const { reporteRoutes } = require('./routes/reporte.routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(cors({ origin: env.corsOrigin === '*' ? '*' : env.corsOrigin.split(',') }));
app.use(express.json({ limit: '1mb' }));

app.get('/', (req, res) => {
  res.status(200).json({
    servicio: 'srv-reportes',
    estado: 'activo',
    mensaje: 'Microservicio de reportes en funcionamiento'
  });
});

app.use('/api/reportes', reporteRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = { app };
