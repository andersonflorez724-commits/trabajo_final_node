'use strict';

const { reporteService } = require('../services/report.service');
const { asyncHandler } = require('../middleware/asyncHandler');

const reporteController = {
  personas: asyncHandler(async (req, res) => {
    const { pdf } = await reporteService.generarReporte({
      solicitante: req.usuario.correo,
      token: req.token
    });

    const fecha = new Date().toISOString().slice(0, 10);
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="reporte_personas_${fecha}.pdf"`);
    res.setHeader('Content-Length', pdf.length);
    res.status(200).end(pdf);
  })
};

module.exports = { reporteController };
