/**
 * Servicio de orquestación de transacciones (caso de uso).
 *
 * INVERSIÓN DE DEPENDENCIAS (DIP): no instancia sus colaboradores; los recibe
 * inyectados por constructor como abstracciones. Coordina repositorio,
 * verificación y notificaciones, pero delega cada responsabilidad concreta.
 */
class TransactionService {
  constructor({ accountRepository, verificationService, notificationService }) {
    this.accountRepository = accountRepository;
    this.verificationService = verificationService;
    this.notificationService = notificationService;
  }

  executeTransfer(fromAccountId, toAccountId, amount) {
    const sender = this.accountRepository.findByAccount(fromAccountId);
    const receiver = this.accountRepository.findByAccount(toAccountId);

    // 1. Verificación financiera (delegada).
    this.verificationService.validateTransfer(sender, receiver, fromAccountId, toAccountId, amount);

    // 2. Estado (delegado al repositorio).
    this.accountRepository.applyTransfer(sender, receiver, amount);

    const transaction = this.accountRepository.recordTransaction({
      transactionId: `TX-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`,
      from: fromAccountId,
      to: toAccountId,
      amount,
      status: 'COMPLETED',
      timestamp: new Date().toISOString()
    });

    // 3. Notificaciones (delegadas).
    this.notificationService.sendDebitEmail(sender, fromAccountId, amount);
    this.notificationService.sendCreditEmail(receiver, fromAccountId, amount);

    return {
      success: true,
      message: 'Transferencia ejecutada con éxito',
      transaction,
      balanceRestante: sender.balance
    };
  }

  getAccountBalance(accountId) {
    const account = this.accountRepository.findByAccount(accountId);
    if (!account) {
      throw new Error(`La cuenta '${accountId}' no existe.`);
    }
    return { accountId: account.accountAlpha, email: account.email, balance: account.balance };
  }
}

module.exports = TransactionService;
