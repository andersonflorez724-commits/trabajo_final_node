'use strict';

const { env } = require('../config/env');
const {
  AppError,
  BadGatewayError,
  ServiceUnavailableError
} = require('../utils/errors');

function esperar(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Patron Decorator: envuelve la llamada real para agregarle control de
 * tiempo de espera, reintentos y registro de duracion, sin modificar el
 * cliente original.
 */
function conReintentosYTimeout(fn, { reintentos = 2, timeoutMs = env.gestionTimeoutMs } = {}) {
  return async function llamadaDecorada(...args) {
    let ultimoError;

    for (let intento = 0; intento <= reintentos; intento += 1) {
      const controlador = new AbortController();
      const temporizador = setTimeout(() => controlador.abort(), timeoutMs);
      const inicio = Date.now();

      try {
        return await fn(...args, controlador.signal);
      } catch (error) {
        ultimoError = error;
        const transcurrido = Date.now() - inicio;

        // Un error de negocio (p. ej. 502 de gestion) no se reintenta.
        if (error instanceof AppError) {
          console.error(`[gestion.client] error tras ${transcurrido}ms: ${error.message}`);
          throw error;
        }

        console.error(
          `[gestion.client] intento ${intento + 1}/${reintentos + 1} fallo tras ${transcurrido}ms: ${error.message}`
        );
        if (intento < reintentos) {
          await esperar(800 * (intento + 1));
        }
      } finally {
        clearTimeout(temporizador);
      }
    }

    console.error('[gestion.client] se agotaron los reintentos:', ultimoError ? ultimoError.message : 'sin detalle');
    throw new ServiceUnavailableError('No fue posible contactar al servicio de gestion. Intente de nuevo mas tarde');
  };
}

async function solicitarPersonas(token, signal) {
  let respuesta;
  try {
    respuesta = await fetch(`${env.gestionUrl}/api/usuarios`, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/json'
      },
      signal
    });
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new Error('Se agoto el tiempo de espera al llamar a gestion');
    }
    throw error;
  }

  if (!respuesta.ok) {
    throw new BadGatewayError(`Gestion respondio con estado HTTP ${respuesta.status}`);
  }

  let datos;
  try {
    datos = await respuesta.json();
  } catch (error) {
    throw new BadGatewayError('Gestion devolvio una respuesta que no es JSON valido');
  }

  if (!Array.isArray(datos)) {
    throw new BadGatewayError('Gestion devolvio un formato inesperado (se esperaba una lista)');
  }
  return datos;
}

const obtenerPersonasRemoto = conReintentosYTimeout(solicitarPersonas);

// Patron Adapter: convierte la respuesta de gestion a un formato interno
// estable para el generador de PDF.
function adaptarTelefono(telefono) {
  return {
    numero: String(telefono.numero || ''),
    tipo: String(telefono.tipo || ''),
    activo: telefono.estado === 1 || telefono.activo === true
  };
}

function adaptarPerfil(perfil) {
  return {
    redSocial: String(perfil.redSocial || perfil.red_social_nombre || 'Red social'),
    urlPerfil: String(perfil.urlPerfil || perfil.url_perfil || '')
  };
}

function adaptarPersona(persona) {
  const nombreCompleto =
    persona.nombreCompleto ||
    `${persona.nombres || ''} ${persona.apellidos || ''}`.trim();

  const edad =
    persona.edad === null || persona.edad === undefined || persona.edad === ''
      ? null
      : Number.isFinite(Number(persona.edad))
        ? Number(persona.edad)
        : null;

  return {
    nombreCompleto: nombreCompleto || 'Sin nombre',
    fechaNacimiento: String(persona.fechaNacimiento || persona.fecha_nacimiento || ''),
    edad,
    ciudad: String(persona.ciudad || ''),
    telefonos: Array.isArray(persona.telefonos) ? persona.telefonos.map(adaptarTelefono) : [],
    perfiles: Array.isArray(persona.perfiles) ? persona.perfiles.map(adaptarPerfil) : []
  };
}

async function obtenerPersonas(token) {
  const datos = await obtenerPersonasRemoto(token);
  return datos.map(adaptarPersona);
}

module.exports = { obtenerPersonas, conReintentosYTimeout };
