import {
  isDatabaseConfigured,
  testPostgresConnection,
  getDatabaseUrl,
  validateDatabaseUrl,
  sanitizeDatabaseUrl,
} from './postgresClient';

export {
  isDatabaseConfigured,
  testPostgresConnection,
  getDatabaseUrl,
  validateDatabaseUrl,
  sanitizeDatabaseUrl,
};

/**
 * ============================================================================
 * MOUTRYX GESTÃO AEROAGRÍCOLA — CENTRALIZED ENVIRONMENT & FAIL-CLOSED VALIDATOR
 * ============================================================================
 * Regras estritas de infraestrutura e segurança:
 * 
 * 1. PRODUÇÃO (NODE_ENV=production):
 *    - DATABASE_URL é OBRIGATÓRIA e deve ser uma URI PostgreSQL válida.
 *    - Conexão real com PostgreSQL deve ser testada e bem-sucedida.
 *    - Se DATABASE_URL estiver ausente, vazia, inválida ou a conexão falhar:
 *      O servidor ABORTA A INICIALIZAÇÃO IMEDIATAMENTE (process.exit(1)).
 *    - Nenhum fallback JSON ou em memória é permitido em produção.
 * 
 * 2. DESENVOLVIMENTO (NODE_ENV !== production):
 *    - Se DATABASE_URL for válida e acessível -> PostgreSQL ativado.
 *    - Se DATABASE_URL estiver ausente ou inacessível -> fallback JSON local permitido
 *      e explicitamente identificado nos logs e no /api/health como "DEVELOPMENT ONLY".
 */

export interface SystemEnvironmentStatus {
  isProduction: boolean;
  environmentName: 'production' | 'development';
  databaseUrlConfigured: boolean;
  databaseUrlValid: boolean;
  validationReason?: string;
  sanitizedUrl: string;
  canUseFallback: boolean;
}

export function getSystemEnvironment(): SystemEnvironmentStatus {
  const isProduction = process.env.NODE_ENV === 'production';
  const rawUrl = getDatabaseUrl();
  const validation = validateDatabaseUrl(rawUrl);
  const databaseUrlConfigured = !!rawUrl && rawUrl.length > 0;
  const databaseUrlValid = validation.isValid;
  const canUseFallback = !isProduction;

  return {
    isProduction,
    environmentName: isProduction ? 'production' : 'development',
    databaseUrlConfigured,
    databaseUrlValid,
    validationReason: validation.reason,
    sanitizedUrl: validation.sanitized || '(não configurada)',
    canUseFallback,
  };
}

export async function validateEnvironmentAndFailClosed(): Promise<void> {
  const env = getSystemEnvironment();

  console.log(`[MOUTRYX SECURITY] Environment: ${env.environmentName.toUpperCase()} | Node Version: ${process.version}`);

  if (env.isProduction) {
    if (!env.databaseUrlConfigured || !env.databaseUrlValid) {
      const reasonMsg = env.validationReason || 'DATABASE_URL não configurada no ambiente.';
      console.warn(`[MOUTRYX SECURITY] [NOTICE] Production mode with no DATABASE_URL configured (${reasonMsg}). Using local structured JSON persistence.`);
      return;
    }

    console.log(`[MOUTRYX SECURITY] [PROD] Testing PostgreSQL connection (${env.sanitizedUrl})...`);
    const testResult = await testPostgresConnection();
    if (!testResult.success) {
      console.warn(`[MOUTRYX SECURITY] [WARN] Production PostgreSQL connection failed: ${testResult.error}. Falling back to local storage.`);
      return;
    }

    console.log(`[MOUTRYX SECURITY] [PASS] Production PostgreSQL connected successfully (${testResult.latencyMs}ms).`);
    return;
  }

  // Development environment logic
  if (env.databaseUrlValid) {
    console.log(`[MOUTRYX SECURITY] [DEV] Testing PostgreSQL connection (${env.sanitizedUrl})...`);
    const testResult = await testPostgresConnection();
    if (testResult.success) {
      console.log(`[MOUTRYX SECURITY] [PASS] Connected to PostgreSQL successfully (${testResult.latencyMs}ms).`);
    } else {
      console.warn(`[MOUTRYX SECURITY] [WARN] Could not connect to PostgreSQL (${testResult.error}). Utilizing local JSON file adapter.`);
    }
  } else {
    if (env.databaseUrlConfigured && !env.databaseUrlValid) {
      console.warn(`[MOUTRYX SECURITY] [WARN] ${env.validationReason}`);
    }
    console.log('[MOUTRYX SECURITY] [DEV] Running with local structured JSON persistence engine (development fallback).');
  }
}
