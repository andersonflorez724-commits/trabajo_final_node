'use strict';

class AppError extends Error {
  constructor(status, mensaje, detalles = []) {
    super(mensaje);
    this.name = 'AppError';
    this.status = status;
    this.detalles = detalles;
  }
}

class UnauthorizedError extends AppError {
  constructor(mensaje = 'No autorizado', detalles = []) {
    super(401, mensaje, detalles);
  }
}

class ServiceUnavailableError extends AppError {
  constructor(mensaje = 'El servicio de gestion no esta disponible', detalles = []) {
    super(503, mensaje, detalles);
  }
}

class BadGatewayError extends AppError {
  constructor(mensaje = 'Respuesta invalida del servicio de gestion', detalles = []) {
    super(502, mensaje, detalles);
  }
}

module.exports = { AppError, UnauthorizedError, ServiceUnavailableError, BadGatewayError };
