/**
 * Composition Root (raíz de composición).
 *
 * Único lugar donde se instancian las implementaciones concretas y se cablean
 * las dependencias. El resto de la aplicación depende sólo de abstracciones
 * inyectadas, cumpliendo el Principio de Inversión de Dependencias (DIP).
 */
const AccountRepository = require('./services/account.repository');
const VerificationService = require('./services/verification.service');
const NotificationService = require('./services/notification.service');
const TransactionService = require('./services/transaction.service');
const AccountController = require('./controllers/account.controller');
const TransferController = require('./controllers/transfer.controller');

// Servicios de bajo nivel (una sola instancia compartida del estado).
const accountRepository = new AccountRepository();
const verificationService = new VerificationService();
const notificationService = new NotificationService();

// Servicio de orquestación con dependencias inyectadas.
const transactionService = new TransactionService({
  accountRepository,
  verificationService,
  notificationService
});

// Controladores con la abstracción del servicio inyectada por constructor.
const accountController = new AccountController({ transactionService });
const transferController = new TransferController({ transactionService });

module.exports = {
  accountRepository,
  verificationService,
  notificationService,
  transactionService,
  accountController,
  transferController
};
