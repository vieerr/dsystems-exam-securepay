require('dotenv').config();

const fs = require('fs');
const path = require('path');

// Las rutas de las llaves se resuelven desde variables de entorno y se
// normalizan respecto a la raíz del proyecto. No se exponen rutas fijas en el
// código de negocio: la carga del par OpenSSL queda centralizada aquí.
const rootDir = path.join(__dirname, '..', '..');

function loadKey(relativePath) {
  if (!relativePath) return null;
  const absolute = path.isAbsolute(relativePath) ? relativePath : path.join(rootDir, relativePath);
  return fs.readFileSync(absolute, 'utf8');
}

module.exports = {
  port: process.env.PORT || 3000,
  sentryDsn: process.env.SENTRY_DSN,
  sentryEnvironment: process.env.SENTRY_ENVIRONMENT || 'development',
  // Par de llaves asimétricas (PKCS#8) cargado una sola vez al arrancar.
  privateKey: loadKey(process.env.PRIVATE_KEY_PATH || 'private.pem'),
  publicKey: loadKey(process.env.PUBLIC_KEY_PATH || 'public.pem')
};
