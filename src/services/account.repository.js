/**
 * RESPONSABILIDAD ÚNICA (SRP): Almacenamiento y recuperación de estado.
 *
 * Este componente de bajo nivel encapsula la "base de datos" en memoria de
 * cuentas y el historial de transacciones. No conoce reglas de negocio ni
 * notificaciones: sólo persiste y consulta estado.
 */
class AccountRepository {
  constructor() {
    // Estado en memoria (simulación de la base de datos de saldos SecurePay).
    this.usersDb = [
      { id: 'usr_001', email: 'estudiante.alpha@espe.edu.ec', accountAlpha: 'ACC-12345', balance: 1500.0 },
      { id: 'usr_002', email: 'docente.beta@espe.edu.ec', accountAlpha: 'ACC-67890', balance: 350.5 }
    ];
    this.transactionsHistory = [];
  }

  findByAccount(accountId) {
    return this.usersDb.find((u) => u.accountAlpha === accountId) || null;
  }

  /** Aplica el movimiento de saldos de forma atómica sobre el estado. */
  applyTransfer(sender, receiver, amount) {
    sender.balance -= amount;
    receiver.balance += amount;
  }

  recordTransaction(transaction) {
    this.transactionsHistory.push(transaction);
    return transaction;
  }
}

module.exports = AccountRepository;
