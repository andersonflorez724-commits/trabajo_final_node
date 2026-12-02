'use strict';

const { env } = require('../config/env');
const { cuentaRepository } = require('../repositories/cuenta.repository');
const { verificacionRepository } = require('../repositories/verificacion.repository');
const { Cuenta } = require('../models/cuenta.model');
const { bus } = require('../events/auth.events');
const { crearEstrategia } = require('../strategies/strategy.factory');
const {
  hashPassword,
  hashToken,
  generarCodigoNumerico,
  generarTokenAleatorio
} = require('../utils/crypto');
const { firmarToken } = require('../utils/jwt');
const {
  validarRegistro,
  validarLogin,
  validarCodigo,
  validarCorreo
} = require('../utils/validators');
const {
  ConflictError,
  ValidationError,
  NotFoundError
} = require('../utils/errors');

const CODIGO_MINUTOS = 15;
const ENLACE_HORAS = 24;
const MAX_INTENTOS = 5;

async function crearCodigosYEnviar(cuenta, nombre) {
  const codigo = generarCodigoNumerico();
  const token = generarTokenAleatorio(32);
  const ahora = Date.now();

  await verificacionRepository.invalidarTodos(cuenta.id);
  await verificacionRepository.crear({
    cuentaId: cuenta.id,
    codigoHash: hashToken(codigo),
    tipo: 'codigo',
    expiraEn: new Date(ahora + CODIGO_MINUTOS * 60 * 1000)
  });
  await verificacionRepository.crear({
    cuentaId: cuenta.id,
    codigoHash: hashToken(token),
    tipo: 'enlace',
    expiraEn: new Date(ahora + ENLACE_HORAS * 60 * 60 * 1000)
  });

  const enlace = `${env.authPublicUrl}/api/auth/verificar?token=${token}`;
  const [resultado] = await bus.emitAsync('cuenta.registrada', {
    toEmail: cuenta.correo,
    nombre,
    codigo,
    enlace
  });
  return { correoEnviado: Boolean(resultado && resultado.enviado) };
}

const authService = {
  async registrar(datos) {
    const { correo, password, nombre } = validarRegistro(datos);

    const existente = await cuentaRepository.buscarPorCorreo(correo);
    if (existente) {
      throw new ConflictError('El correo ya esta registrado');
    }

    const passwordHash = await hashPassword(password);

    let fila;
    try {
      fila = await cuentaRepository.crear({
        correo,
        passwordHash,
        nombre,
        verificado: false
      });
    } catch (error) {
      if (error.code === '23505') {
        throw new ConflictError('El correo ya esta registrado');
      }
      throw error;
    }

    const cuenta = Cuenta.fromRow(fila);
    const { correoEnviado } = await crearCodigosYEnviar(cuenta, nombre);

    return {
      cuenta: cuenta.toPublic(),
      correoEnviado,
      mensaje: correoEnviado
        ? 'Cuenta creada. Revise su correo para verificarla'
        : 'Cuenta creada, pero el correo no pudo enviarse. Use el reenvio de verificacion'
    };
  },

  async verificarCodigo(datos) {
    const { correo, codigo } = validarCodigo(datos);
    const fila = await cuentaRepository.buscarPorCorreo(correo);
    if (!fila) {
      throw new ValidationError([{ campo: 'codigo', mensaje: 'Codigo invalido, usado o vencido' }]);
    }

    const registro = await verificacionRepository.buscarActivoPorTipo(fila.id, 'codigo');
    if (!registro) {
      throw new ValidationError([{ campo: 'codigo', mensaje: 'Codigo invalido, usado o vencido' }]);
    }
    if (registro.intentos >= MAX_INTENTOS) {
      await verificacionRepository.marcarUsado(registro.id);
      throw new ValidationError([{ campo: 'codigo', mensaje: 'Se supero el numero de intentos. Solicite un nuevo codigo' }]);
    }

    if (registro.codigo_hash !== hashToken(codigo)) {
      const intentos = await verificacionRepository.incrementarIntentos(registro.id);
      if (intentos >= MAX_INTENTOS) {
        await verificacionRepository.marcarUsado(registro.id);
      }
      throw new ValidationError([{ campo: 'codigo', mensaje: 'Codigo invalido, usado o vencido' }]);
    }

    await verificacionRepository.marcarUsado(registro.id);
    await verificacionRepository.invalidarTodos(fila.id);
    const actualizado = await cuentaRepository.marcarVerificado(fila.id);

    return { cuenta: Cuenta.fromRow(actualizado).toPublic(), mensaje: 'Cuenta verificada correctamente' };
  },

  async verificarEnlace(token) {
    const tokenStr = String(token || '').trim();
    if (tokenStr.length === 0) {
      throw new ValidationError([{ campo: 'token', mensaje: 'El token es obligatorio' }]);
    }

    const registro = await verificacionRepository.buscarActivoPorHash(hashToken(tokenStr), 'enlace');
    if (!registro) {
      throw new ValidationError([{ campo: 'token', mensaje: 'Enlace invalido, usado o vencido' }]);
    }

    await verificacionRepository.marcarUsado(registro.id);
    await verificacionRepository.invalidarTodos(registro.cuenta_id);
    const actualizado = await cuentaRepository.marcarVerificado(registro.cuenta_id);

    return { cuenta: Cuenta.fromRow(actualizado).toPublic(), mensaje: 'Cuenta verificada correctamente' };
  },

  async reenviarVerificacion(datos) {
    const correo = validarCorreo(datos.correo);
    const fila = await cuentaRepository.buscarPorCorreo(correo);

    // Respuesta uniforme para no revelar si el correo existe.
    if (!fila || fila.verificado) {
      return { mensaje: 'Si el correo esta registrado y sin verificar, se enviara un nuevo codigo' };
    }

    const { correoEnviado } = await crearCodigosYEnviar(Cuenta.fromRow(fila), fila.nombre);
    return {
      correoEnviado,
      mensaje: correoEnviado
        ? 'Se envio un nuevo codigo de verificacion'
        : 'No se pudo enviar el correo. Intente de nuevo mas tarde'
    };
  },

  async login(datos) {
    const { correo, password } = validarLogin(datos);
    const estrategia = crearEstrategia('correo');
    const cuenta = await estrategia.autenticar({ correo, password });
    return {
      token: firmarToken(cuenta),
      tipo: 'Bearer',
      cuenta: cuenta.toPublic()
    };
  },

  async obtenerPerfil(cuentaId) {
    const fila = await cuentaRepository.buscarPorId(cuentaId);
    if (!fila) {
      throw new NotFoundError('Cuenta no encontrada');
    }
    return Cuenta.fromRow(fila).toPublic();
  }
};

module.exports = { authService };
