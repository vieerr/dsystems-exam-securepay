const Sentry = require('@sentry/node');

/**
 * Controlador de transferencias (Beta).
 *
 * DIP: recibe el servicio de transacciones por constructor.
 */
class TransferController {
  constructor({ transactionService }) {
    this.transactionService = transactionService;
    this.executeTransfer = this.executeTransfer.bind(this);
  }

  executeTransfer(req, res) {
    try {
      const { fromAccountId, toAccountId, amount } = req.body;
      if (!fromAccountId || !toAccountId || amount === undefined) {
        return res.status(400).json({
          error: 'Petición incorrecta',
          message: 'Los campos fromAccountId, toAccountId y amount son requeridos en el cuerpo de la petición.'
        });
      }

      // DISPARADOR de FALLO OPERACIONAL: simula una caída de conexión con el
      // clúster de saldos. Es un error 500 que SÍ debe alertar a Sentry, con
      // el id del usuario afectado (recuperado del JWT) en los Tags.
      if (req.body.simulateDbFailure === true) {
        try {
          throw new Error('Conexión interrumpida con el Clúster de Datos SecurePay');
        } catch (operationalError) {
          Sentry.captureException(operationalError, (scope) => {
            scope.setTags({
              service: 'service-beta',
              endpoint: '/v1/transfer-beta/execute',
              affectedUserId: req.user?.sub
            });
            scope.setExtras({ userName: req.user?.name, fromAccountId, toAccountId, amount });
            return scope;
          });
          return res.status(500).json({
            error: 'Error interno del servidor',
            message: operationalError.message,
            trackedBy: 'sentry'
          });
        }
      }

      const result = this.transactionService.executeTransfer(fromAccountId, toAccountId, Number(amount));
      return res.status(200).json(result);
    } catch (error) {
      // Error de negocio (validación/saldo): se maneja como bad request (NO va a Sentry).
      return res.status(400).json({ error: 'Error en la transacción', message: error.message });
    }
  }
}

module.exports = TransferController;
