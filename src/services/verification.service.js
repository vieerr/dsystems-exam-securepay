/**
 * RESPONSABILIDAD ÚNICA (SRP): Verificación financiera / reglas de negocio.
 *
 * Aísla las validaciones de existencia de cuentas, monto y saldo. No toca el
 * almacenamiento ni emite notificaciones; sólo decide si una operación es
 * válida lanzando errores de negocio (que el controlador traduce a 400).
 */
class VerificationService {
  /**
   * @param {Object|null} sender   Cuenta origen recuperada del repositorio.
   * @param {Object|null} receiver Cuenta destino recuperada del repositorio.
   * @param {string} fromAccountId Id de cuenta origen (para mensajes).
   * @param {string} toAccountId   Id de cuenta destino (para mensajes).
   * @param {number} amount        Monto a transferir.
   */
  validateTransfer(sender, receiver, fromAccountId, toAccountId, amount) {
    if (!sender) {
      throw new Error(`Error de validación: La cuenta origen '${fromAccountId}' no existe en la base de datos.`);
    }
    if (!receiver) {
      throw new Error(`Error de validación: La cuenta destino '${toAccountId}' no existe en la base de datos.`);
    }
    if (amount <= 0) {
      throw new Error('Error de validación: El monto a transferir debe ser mayor a cero.');
    }
    if (sender.balance < amount) {
      throw new Error(`Saldo insuficiente: La cuenta '${fromAccountId}' tiene $${sender.balance}, requiere $${amount}.`);
    }
  }
}

module.exports = VerificationService;
