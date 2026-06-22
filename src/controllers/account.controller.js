/**
 * Controlador de cuentas (Alpha).
 *
 * DIP: recibe el servicio de transacciones por constructor en lugar de
 * importar una implementación concreta. No conoce repositorios ni reglas.
 */
class AccountController {
  constructor({ transactionService }) {
    this.transactionService = transactionService;
    // Bind para conservar el contexto al pasar el método como handler de Express.
    this.getBalance = this.getBalance.bind(this);
  }

  getBalance(req, res) {
    try {
      const accountId = req.query.accountId;
      if (!accountId) {
        return res.status(400).json({
          error: 'Petición incorrecta',
          message: 'Debe proporcionar un parámetro accountId por query string (ej: ?accountId=ACC-12345).'
        });
      }
      const accountInfo = this.transactionService.getAccountBalance(accountId);
      return res.status(200).json(accountInfo);
    } catch (error) {
      return res.status(404).json({ error: 'Recurso no encontrado', message: error.message });
    }
  }
}

module.exports = AccountController;
