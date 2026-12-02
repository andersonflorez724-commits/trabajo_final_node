'use strict';

const PDFDocument = require('pdfkit');

const COLOR_PRIMARIO = '#1e3a8a';
const COLOR_TEXTO = '#1f2937';
const COLOR_SECUNDARIO = '#374151';
const COLOR_LINEA = '#cbd5e1';
const COLOR_LINEA_SUAVE = '#e5e7eb';

function formatearFecha(fecha) {
  try {
    return fecha.toLocaleString('es-CO', {
      dateStyle: 'long',
      timeStyle: 'short',
      timeZone: 'America/Bogota'
    });
  } catch (error) {
    return fecha.toISOString();
  }
}

function asegurarEspacio(doc, alto) {
  const limite = doc.page.height - doc.page.margins.bottom;
  if (doc.y + alto > limite) {
    doc.addPage();
  }
}

function dibujarPersona(doc, persona, indice) {
  const ancho = doc.page.width - doc.page.margins.left - doc.page.margins.right;

  // Evita que el encabezado quede solo al final de la pagina.
  asegurarEspacio(doc, 120);

  doc
    .font('Helvetica-Bold')
    .fontSize(12)
    .fillColor(COLOR_TEXTO)
    .text(`${indice}. ${persona.nombreCompleto}`, { width: ancho });

  doc.moveDown(0.25);
  doc
    .font('Helvetica')
    .fontSize(10)
    .fillColor(COLOR_SECUNDARIO)
    .text(
      `Fecha de nacimiento: ${persona.fechaNacimiento || 'No registrada'}    |    ` +
        `Edad: ${persona.edad === null || persona.edad === undefined ? 'No disponible' : persona.edad}    |    ` +
        `Ciudad: ${persona.ciudad || 'No registrada'}`,
      { width: ancho }
    );

  doc.moveDown(0.35);
  doc.font('Helvetica-Bold').fillColor(COLOR_TEXTO).text('Teléfonos:', { width: ancho });
  doc.font('Helvetica').fillColor(COLOR_SECUNDARIO);

  if (persona.telefonos.length === 0) {
    doc.text('Sin registros', { width: ancho });
  } else {
    for (const telefono of persona.telefonos) {
      asegurarEspacio(doc, 16);
      doc.text(
        `• ${telefono.numero || 'Sin número'} — ${telefono.tipo || 'Sin tipo'} (${telefono.activo ? 'Activo' : 'Inactivo'})`,
        { width: ancho }
      );
    }
  }

  doc.moveDown(0.35);
  doc.font('Helvetica-Bold').fillColor(COLOR_TEXTO).text('Perfiles sociales:', { width: ancho });
  doc.font('Helvetica').fillColor(COLOR_SECUNDARIO);

  if (persona.perfiles.length === 0) {
    doc.text('Sin registros', { width: ancho });
  } else {
    for (const perfil of persona.perfiles) {
      asegurarEspacio(doc, 16);
      doc.text(`• ${perfil.redSocial} — ${perfil.urlPerfil}`, { width: ancho });
    }
  }

  doc.moveDown(0.5);
  const limite = doc.page.height - doc.page.margins.bottom;
  if (doc.y < limite - 8) {
    doc
      .moveTo(doc.page.margins.left, doc.y)
      .lineTo(doc.page.width - doc.page.margins.right, doc.y)
      .strokeColor(COLOR_LINEA_SUAVE)
      .stroke();
    doc.moveDown(0.5);
  }
}

function dibujarPieDePaginas(doc) {
  const rango = doc.bufferedPageRange();
  const total = rango.count;

  for (let i = rango.start; i < rango.start + total; i += 1) {
    doc.switchToPage(i);
    const margenInferiorOriginal = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;
    doc
      .font('Helvetica')
      .fontSize(8)
      .fillColor('#6b7280')
      .text(`Página ${i + 1 - rango.start} de ${total}`, 50, doc.page.height - 40, {
        width: doc.page.width - 100,
        align: 'center',
        lineBreak: false
      });
    doc.page.margins.bottom = margenInferiorOriginal;
  }
}

/**
 * Genera el PDF en memoria. Devuelve una Promise con el Buffer.
 */
function generarPdf({ personas, solicitante, generadoEn }) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({
        size: 'A4',
        margins: { top: 50, bottom: 60, left: 50, right: 50 },
        bufferPages: true,
        info: {
          Title: 'Reporte de Personal',
          Author: 'srv-reportes',
          Subject: 'Reporte del personal registrado'
        }
      });

      const partes = [];
      doc.on('data', (parte) => partes.push(parte));
      doc.on('end', () => resolve(Buffer.concat(partes)));
      doc.on('error', (error) => reject(error));

      const ancho = doc.page.width - doc.page.margins.left - doc.page.margins.right;

      // Encabezado
      doc
        .font('Helvetica-Bold')
        .fontSize(20)
        .fillColor(COLOR_PRIMARIO)
        .text('Reporte de Personal', { align: 'center', width: ancho });
      doc.moveDown(0.3);

      doc.font('Helvetica').fontSize(10).fillColor(COLOR_SECUNDARIO);
      doc.text(`Generado: ${formatearFecha(generadoEn)}`, { align: 'center', width: ancho });
      doc.text(`Solicitado por: ${solicitante || 'No disponible'}`, { align: 'center', width: ancho });
      doc.moveDown(0.6);

      doc
        .font('Helvetica-Bold')
        .fontSize(12)
        .fillColor(COLOR_TEXTO)
        .text(`Total de personas activas: ${personas.length}`, { width: ancho });
      doc.moveDown(0.4);

      doc
        .moveTo(doc.page.margins.left, doc.y)
        .lineTo(doc.page.width - doc.page.margins.right, doc.y)
        .strokeColor(COLOR_LINEA)
        .stroke();
      doc.moveDown(0.8);

      if (personas.length === 0) {
        doc
          .font('Helvetica')
          .fontSize(12)
          .fillColor(COLOR_SECUNDARIO)
          .text('No hay personas registradas para generar el reporte.', { align: 'center', width: ancho });
      } else {
        personas.forEach((persona, indice) => dibujarPersona(doc, persona, indice + 1));
      }

      dibujarPieDePaginas(doc);
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generarPdf };
