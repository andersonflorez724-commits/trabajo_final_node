'use strict';

class AppError extends Error {
  constructor(status, mensaje, detalles = []) {
    super(mensaje);
    this.name = this.constructor.name;
    this.status = status;
    this.detalles = detalles;
  }
}

class ValidationError extends AppError {
  constructor(detalles, mensaje = 'Datos invalidos') {
    super(400, mensaje, detalles);
  }
}

class UnauthorizedError extends AppError {
  constructor(mensaje = 'Credenciales invalidas', detalles = []) {
    super(401, mensaje, detalles);
  }
}

class ForbiddenError extends AppError {
  constructor(mensaje = 'Acceso denegado', detalles = []) {
    super(403, mensaje, detalles);
  }
}

class NotFoundError extends AppError {
  constructor(mensaje = 'Recurso no encontrado', detalles = []) {
    super(404, mensaje, detalles);
  }
}

class ConflictError extends AppError {
  constructor(mensaje = 'Registro duplicado', detalles = []) {
    super(409, mensaje, detalles);
  }
}

module.exports = {
  AppError,
  ValidationError,
  UnauthorizedError,
  ForbiddenError,
  NotFoundError,
  ConflictError
};
