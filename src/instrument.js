// Inicialización de Sentry. Este archivo DEBE cargarse ANTES que Express y que
// cualquier otro módulo de la aplicación (ver primera línea de index.js).
// De lo contrario el SDK no instrumenta correctamente y se producen fugas de
// trazas.
require('dotenv').config();
const Sentry = require('@sentry/node');

Sentry.init({
  // DSN del proyecto Node.js, leído desde variables de entorno (.env).
  dsn: process.env.SENTRY_DSN,

  // Entorno lógico para filtrar en el panel (development/staging/production).
  environment: process.env.SENTRY_ENVIRONMENT || 'development',

  // No enviar PII por defecto; sólo adjuntamos identificadores no sensibles.
  sendDefaultPii: false,

  // Muestreo de performance (1.0 = 100% en desarrollo).
  tracesSampleRate: Number(process.env.SENTRY_TRACES_SAMPLE_RATE ?? 1.0)
});

module.exports = Sentry;
