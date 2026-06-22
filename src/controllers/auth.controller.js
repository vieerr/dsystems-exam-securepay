const jwtService = require('../services/jwt.service');
const { accountRepository } = require('../container');

/**
 * Servidor de autenticación simulado: emite un JWT RS256 firmado con la llave
 * privada. Permite obtener un token válido para probar los microservicios.
 */
function login(req, res) {
  const { email } = req.body || {};

  // Validamos contra la "base de datos" de cuentas existente.
  const user = accountRepository.usersDb.find((u) => u.email === email);
  if (!user) {
    return res.status(401).json({ error: 'Credenciales inválidas', message: 'El usuario no existe.' });
  }

  const token = jwtService.signToken({ id: user.id, name: user.email });
  return res.status(200).json({ token, expiresIn: '120s' });
}

module.exports = { login };
