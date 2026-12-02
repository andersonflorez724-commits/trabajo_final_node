# Evidencias

Guardar aquí las capturas solicitadas en el numeral 10 del enunciado. **Sin secretos visibles.**

Checklist sugerido:

- [ ] Despliegue de cada servicio mostrando la rama (`srv-autenticacion`, `srv-gestion`, `srv-reportes`).
- [ ] `GET /` de cada servicio respondiendo que está activo.
- [ ] Registro de una cuenta (`POST /api/auth/registro`).
- [ ] Correo de verificación recibido (código y enlace).
- [ ] Verificación de la cuenta y login por correo (JWT devuelto).
- [ ] Ingreso con Google y su callback con código de un solo uso.
- [ ] Ingreso con Facebook y su callback con código de un solo uso.
- [ ] Canje del código OAuth (`POST /api/auth/oauth/token`).
- [ ] Una operación de cada recurso: personas, teléfonos, redes sociales y perfiles sociales.
- [ ] Errores controlados: `400`, `401`, `403`, `404`, `409` y `502/503`.
- [ ] Reporte PDF descargado desde el servicio desplegado.

El PDF de ejemplo generado por el sistema está en `docs/reporte_ejemplo.pdf`.
