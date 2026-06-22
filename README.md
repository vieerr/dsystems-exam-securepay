# Fintech "SecurePay" — Bitácora de Evaluación Parcial

> Arquitecturas Distribuidas · Departamento de Ciencias de la Computación · ESPE
> Refactorización SOLID + Autenticación Asimétrica RS256 + Observabilidad con Sentry.

Este `README.md` actúa como **bitácora de evidencias**. La trazabilidad de autoría
se valida mediante el árbol de commits (ramas por módulo + Conventional Commits) y
las capturas incrustadas en este documento.

---

## 0. Puesta en marcha

```bash
npm install
cp .env.example .env          # completa SENTRY_DSN con tu DSN de sentry.io
./keypair.sh                  # genera private.pem y public.pem (PKCS#8) con OpenSSL
npm start                     # levanta el servidor en http://localhost:3000
```

> ⚠️ **Seguridad:** `.env` y los `*.pem` están en `.gitignore` y **nunca** se suben.
> El repositorio sólo publica el esquema limpio en `.env.example`.

### Endpoints

| Método | Ruta | Auth | Descripción |
|--------|------|------|-------------|
| POST | `/v1/auth/login` | — | Emite un JWT RS256 (exp 2 min). Body: `{ "email": "estudiante.alpha@espe.edu.ec" }` |
| GET | `/v1/account-alpha/balance?accountId=ACC-12345` | Bearer | Saldo de cuenta (microservicio Alpha) |
| POST | `/v1/transfer-beta/execute` | Bearer | Transferencia (microservicio Beta) |

---

## Fase 1 — Refactorización SOLID (SRP & DIP)

**Rama:** `feature/01-refactor-solid`
**Commit:** `refactor(solid): segregar logica del monolito e inyectar dependencias por constructor`

El monolito `transaction.monolith.service.js` se descompuso en componentes de
**responsabilidad única** y se cablearon mediante **inversión de dependencias**:

| Archivo | Responsabilidad única (SRP) |
|---------|------------------------------|
| `src/services/account.repository.js` | Almacenamiento/recuperación de estado (cuentas e historial) |
| `src/services/verification.service.js` | Verificación financiera / reglas de negocio |
| `src/services/notification.service.js` | Notificaciones por consola (outbox) |
| `src/services/transaction.service.js` | Orquestación; recibe sus colaboradores **inyectados por constructor** |
| `src/container.js` | *Composition Root*: única clase que instancia e inyecta dependencias |

Los controladores (`AccountController`, `TransferController`) son clases que
reciben el `transactionService` **por constructor** (DIP) en lugar de importar
una implementación concreta. El monolito fue eliminado.

```
Controller ──depende de──▶ TransactionService ──depende de──▶ { Repository, Verification, Notification }
                 (todas las dependencias inyectadas, ninguna instanciada en el controlador)
```

---

## Fase 2 — Autenticación Stateless (JWT RS256)

**Rama:** `feature/02-auth-jwt`
**Commit:** `feat(jwt): implementar firmado asimetrico rs256 y middleware de validacion autonoma public-key`

- `./keypair.sh` genera el par OpenSSL `private.pem` / `public.pem` en **PKCS#8**.
- `src/config/env.js` carga el par **una sola vez** desde rutas configurables
  (`PRIVATE_KEY_PATH` / `PUBLIC_KEY_PATH`); no hay rutas fijas incrustadas en la
  lógica de negocio.
- `src/services/jwt.service.js`:
  - `signToken` firma con la **llave privada** (`RS256`). Claims: `sub`, `name`,
    `exp` (**expira en 2 minutos**).
  - `verifyToken` verifica con la **llave pública**, forzando `algorithms: ['RS256']`.
- `src/middlewares/auth.middleware.js` extrae el `Bearer <token>` de la cabecera
  HTTP y verifica de forma **autónoma** con la llave pública (cada microservicio
  valida por sí mismo, sin estado compartido).

### Evidencias Postman

**Token RS256 generado (`POST /v1/auth/login`):**

<!-- Reemplaza por tu captura -->
![Token generado](docs/01-postman-token.png)

**Acceso válido (200) con Bearer Token:**

![Acceso válido](docs/02-postman-acceso-valido.png)

**Token expirado / inválido (401 expirado · 403 inválido):**

![Token expirado](docs/03-postman-token-expirado.png)

---

## Fase 3 — Observabilidad & Error Tracking (Sentry)

**Rama:** `feature/03-observabilidad`
**Commit:** `feat(sentry): instrumentar backend y separar manejo de excepciones logicas 401 de fallos operacionales 500`

- `src/instrument.js` inicializa el SDK de Sentry y se importa como **primera
  línea** de `index.js` (antes de Express). `Sentry.setupExpressErrorHandler(app)`
  se monta después de las rutas.
- **Error lógico (NO alerta a Sentry):** token malformado/expirado → el
  middleware responde `401`/`403` controlado sin relanzar la excepción. No genera
  crash en el dashboard.
- **Error operacional (SÍ alerta a Sentry):** en `POST /v1/transfer-beta/execute`,
  con el disparador `"simulateDbFailure": true`, se lanza
  `throw new Error("Conexión interrumpida con el Clúster de Datos SecurePay")`.
  Se reporta con `Sentry.captureException` añadiendo en los **Tags** el id del
  usuario afectado (`affectedUserId` recuperado del JWT) y responde `500`.

### Tabla de comportamiento

| Escenario | Código HTTP | ¿Alerta a Sentry? |
|-----------|-------------|--------------------|
| Sin token | 401 | No |
| Token expirado | 401 | No |
| Token inválido/malformado | 403 | No |
| Fallo de conexión a BD (`simulateDbFailure`) | 500 | **Sí (con Tag de usuario)** |

### Evidencia Sentry

**Error operacional 500 con Tags de usuario capturados del JWT:**

<!-- Reemplaza por tu captura del panel de Sentry mostrando affectedUserId -->
![Sentry error operacional](docs/04-sentry-error-500.png)

---

## GitOps — Árbol de ramas y commits

```
main
├── feature/01-refactor-solid  → refactor(solid): ...
├── feature/02-auth-jwt        → feat(jwt): ...
└── feature/03-observabilidad  → feat(sentry): ...
```

Cada fase vive en su propia rama y se integra a `main` mediante merge controlado
(`--no-ff`) con commits semánticos (Conventional Commits).
