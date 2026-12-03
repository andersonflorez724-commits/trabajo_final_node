'use strict';

const { env } = require('../config/env');
const { crearEstrategia } = require('../strategies/strategy.factory');
const { cuentaRepository } = require('../repositories/cuenta.repository');
const { identidadRepository } = require('../repositories/identidad.repository');
const { oauthCodeRepository } = require('../repositories/oauthCode.repository');
const { oauthStateRepository } = require('../repositories/oauthState.repository');
const { Cuenta } = require('../models/cuenta.model');
const {
  generarTokenAleatorio,
  hashToken
} = require('../utils/crypto');
const { firmarToken } = require('../utils/jwt');
const { AppError, UnauthorizedError, ValidationError } = require('../utils/errors');

const STATE_MINUTOS = 30;
const CODIGO_OAUTH_MINUTOS = 5;
const RESULTADO_TTL_MS = 5 * 60 * 1000;

// Cache temporal para tolerar peticiones duplicadas al callback (doble clic,
// reintentos del navegador o escaneres de enlaces): el state es de un solo uso,
// pero una segunda peticion con el mismo state devuelve el mismo resultado.
const resultadosPorState = new Map();

function claveResultado(proveedor, state) {
  return `${proveedor}:${state}`;
}

function guardarResultado(proveedor, state, resultado) {
  resultadosPorState.set(claveResultado(proveedor, state), {
    resultado,
    expiraEn: Date.now() + RESULTADO_TTL_MS
  });
}

function obtenerResultado(proveedor, state) {
  const clave = claveResultado(proveedor, state);
  const entrada = resultadosPorState.get(clave);
  if (!entrada) return null;
  if (entrada.expiraEn <= Date.now()) {
    resultadosPorState.delete(clave);
    return null;
  }
  return entrada.resultado;
}

const limpiezaResultados = setInterval(() => {
  const ahora = Date.now();
  for (const [clave, entrada] of resultadosPorState) {
    if (entrada.expiraEn <= ahora) {
      resultadosPorState.delete(clave);
    }
  }
}, 60 * 1000);
if (typeof limpiezaResultados.unref === 'function') {
  limpiezaResultados.unref();
}

function construirRedirect(codigo, proveedor) {
  const base = env.appRedirectUrl;
  try {
    const url = new URL(base);
    url.searchParams.set('codigo', codigo);
    url.searchParams.set('proveedor', proveedor);
    return url.toString();
  } catch (error) {
    const separador = base.includes('?') ? '&' : '?';
    return `${base}${separador}codigo=${encodeURIComponent(codigo)}&proveedor=${encodeURIComponent(proveedor)}`;
  }
}

const oauthService = {
  async generarUrlAutorizacion(proveedor) {
    const estrategia = crearEstrategia(proveedor);
    if (typeof estrategia.crearUrlAutorizacion !== 'function') {
      throw new AppError(400, 'El proveedor no soporta OAuth');
    }

    const state = generarTokenAleatorio(24);
    await oauthStateRepository.crear({
      state,
      proveedor: estrategia.nombre,
      expiraEn: new Date(Date.now() + STATE_MINUTOS * 60 * 1000)
    });

    return estrategia.crearUrlAutorizacion(state);
  },

  async procesarCallback(proveedor, query) {
    const { code, state, error } = query || {};

    if (error) {
      throw new AppError(401, 'El usuario cancelo o el proveedor devolvio un error');
    }
    if (!code || !state) {
      throw new ValidationError([
        { campo: 'code', mensaje: 'Falta el codigo de autorizacion o el parametro state' }
      ]);
    }

    const stateStr = String(state);
    const resultadoCacheado = obtenerResultado(proveedor, stateStr);
    if (resultadoCacheado) {
      console.log('[oauth] callback duplicado; se reutiliza el resultado de', proveedor);
      return resultadoCacheado;
    }

    const stateValido = await oauthStateRepository.consumir(stateStr);
    if (!stateValido) {
      throw new UnauthorizedError('El parametro state es invalido o expiro');
    }

    const estrategia = crearEstrategia(proveedor);
    if (stateValido.proveedor !== estrategia.nombre) {
      throw new UnauthorizedError('El parametro state no corresponde al proveedor');
    }
    const perfil = await estrategia.autenticar({ code: String(code) });

    if (!perfil || !perfil.correo) {
      throw new ValidationError([
        { campo: 'correo', mensaje: 'El proveedor no entrego un correo electronico' }
      ]);
    }
    if (!perfil.proveedorUsuarioId) {
      throw new UnauthorizedError('El proveedor no entrego un identificador valido');
    }

    // Una sola cuenta por correo: si existe se vincula, si no se crea.
    let cuentaFila = null;
    const identidad = await identidadRepository.buscarPorProveedor(
      perfil.proveedor,
      perfil.proveedorUsuarioId
    );

    if (identidad) {
      cuentaFila = await cuentaRepository.buscarPorId(identidad.cuenta_id);
    }

    if (!cuentaFila) {
      cuentaFila = await cuentaRepository.buscarPorCorreo(perfil.correo);
      if (cuentaFila) {
        // Correo ajeno no verificado: se anula su contrasena para evitar que
        // alguien se apropie de un correo que no le pertenece.
        if (!cuentaFila.verificado) {
          cuentaFila = await cuentaRepository.anularPasswordYVerificar(cuentaFila.id);
        }
      } else {
        cuentaFila = await cuentaRepository.crear({
          correo: perfil.correo,
          passwordHash: null,
          nombre: perfil.nombre || 'Usuario',
          verificado: true
        });
      }

      await identidadRepository.crear({
        cuentaId: cuentaFila.id,
        proveedor: perfil.proveedor,
        proveedorUsuarioId: perfil.proveedorUsuarioId,
        correo: perfil.correo
      });
    }

    if (!cuentaFila) {
      throw new AppError(500, 'No fue posible resolver la cuenta del proveedor');
    }

    // Codigo de un solo uso para canjear por el JWT. El JWT nunca viaja en la URL.
    const codigoOauth = generarTokenAleatorio(32);
    await oauthCodeRepository.crear({
      cuentaId: cuentaFila.id,
      codigoHash: hashToken(codigoOauth),
      proveedor: perfil.proveedor,
      expiraEn: new Date(Date.now() + CODIGO_OAUTH_MINUTOS * 60 * 1000)
    });

    const resultado = {
      redirectUrl: construirRedirect(codigoOauth, perfil.proveedor),
      codigo: codigoOauth,
      proveedor: perfil.proveedor
    };
    guardarResultado(proveedor, stateStr, resultado);
    return resultado;
  },

  async canjearCodigo(codigo) {
    const codigoStr = String(codigo || '').trim();
    if (codigoStr.length === 0) {
      throw new ValidationError([{ campo: 'codigo', mensaje: 'El codigo es obligatorio' }]);
    }

    const registro = await oauthCodeRepository.buscarActivoPorHash(hashToken(codigoStr));
    if (!registro) {
      throw new UnauthorizedError('El codigo es invalido, ya se uso o expiro');
    }

    await oauthCodeRepository.marcarUsado(registro.id);
    const fila = await cuentaRepository.buscarPorId(registro.cuenta_id);
    if (!fila) {
      throw new UnauthorizedError('La cuenta asociada no existe');
    }

    const cuenta = Cuenta.fromRow(fila);
    return {
      token: firmarToken(cuenta),
      tipo: 'Bearer',
      cuenta: cuenta.toPublic()
    };
  }
};

module.exports = { oauthService };
