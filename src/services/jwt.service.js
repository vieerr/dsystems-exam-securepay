const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * Servicio de autenticación stateless asimétrica (RS256).
 *
 * Firma con la llave PRIVADA y verifica con la llave PÚBLICA. Las llaves se
 * cargan una sola vez en config/env.js (sin rutas fijas incrustadas aquí),
 * permitiendo que cualquier microservicio verifique de forma autónoma con la
 * llave pública sin compartir secretos.
 */

/**
 * Genera un Token JWT firmado con la clave privada (RS256).
 * Claims seguros: sub, name y exp (expira en 2 minutos).
 * @param {Object} user - { id, name }
 * @returns {string} JWT firmado.
 */
function signToken(user) {
  const claims = {
    sub: user.id,
    name: user.name,
    // Expiración explícita a 2 minutos (120s) desde la emisión.
    exp: Math.floor(Date.now() / 1000) + 120
  };

  return jwt.sign(claims, config.privateKey, { algorithm: 'RS256' });
}

/**
 * Verifica un Token JWT con la clave pública, forzando RS256.
 * @param {string} token
 * @returns {Object} Payload decodificado si es válido (lanza si no).
 */
function verifyToken(token) {
  return jwt.verify(token, config.publicKey, { algorithms: ['RS256'] });
}

module.exports = {
  signToken,
  verifyToken
};
