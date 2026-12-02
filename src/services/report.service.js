'use strict';

const { obtenerPersonas } = require('./gestion.client');
const { generarPdf } = require('../pdf/report.pdf');

/**
 * Patron Facade: una sola operacion (generarReporte) oculta la obtencion
 * de datos por HTTPS y el dibujado del PDF.
 */
const reporteService = {
  async generarReporte({ solicitante, token }) {
    const personas = await obtenerPersonas(token);
    const pdf = await generarPdf({
      personas,
      solicitante,
      generadoEn: new Date()
    });
    return { pdf, total: personas.length };
  }
};

module.exports = { reporteService };
