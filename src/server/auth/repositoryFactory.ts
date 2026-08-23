import { IUserRepository, JsonFileUserRepositoryAdapter } from './userStore';
import { PostgresUserRepositoryAdapter } from './postgresUserRepositoryAdapter';
import { ICompanyRepository, JsonFileCompanyRepositoryAdapter, PostgresCompanyRepositoryAdapter } from './companyStore';
import { ISessionRepository, JsonFileSessionRepositoryAdapter, PostgresSessionRepositoryAdapter } from './sessionStore';
import { isDatabaseConfigured, testPostgresConnection } from '../db/postgresClient';
import { runMigrationsAndSeed } from '../db/migrationEngine';
import { validateEnvironmentAndFailClosed, getSystemEnvironment } from '../db/environment';

/**
 * ============================================================================
 * MOUTRYX GESTÃO AEROAGRÍCOLA — REPOSITORY FACTORY & ORCHESTRATOR
 * ============================================================================
 * Fábrica central que resolve os repositórios adequados conforme o ambiente:
 * - PostgreSQL Adapter: Ativo quando DATABASE_URL está configurada e acessível.
 * - JSON File Adapter: Ativo como fallback exclusivo de desenvolvimento (DEVELOPMENT ONLY).
 * 
 * Regra de Segurança: Em modo produção (NODE_ENV=production), o Fail-Closed
 * aborta a inicialização do processo se DATABASE_URL estiver ausente ou inválida.
 */

export interface DatabaseStatus {
  provider: 'postgresql' | 'json_file';
  isProductionReady: boolean;
  statusMessage: string;
  databaseUrlConfigured: boolean;
  connected: boolean;
  activeAdapter: string;
  schemaVersion?: string;
  isFallback: boolean;
}

let activeUserRepo: IUserRepository;
let activeCompanyRepo: ICompanyRepository;
let activeSessionRepo: ISessionRepository;
let dbStatus: DatabaseStatus = {
  provider: 'json_file',
  isProductionReady: false,
  statusMessage: 'BANCO DE PRODUÇÃO AINDA NÃO CONECTADO (Fallback de desenvolvimento ativo)',
  databaseUrlConfigured: false,
  connected: false,
  activeAdapter: 'JsonFileUserRepositoryAdapter',
  schemaVersion: '003',
  isFallback: true,
};

let isBootstrapped = false;

export async function bootstrapPersistence(): Promise<{
  userRepository: IUserRepository;
  companyRepository: ICompanyRepository;
  sessionRepository: ISessionRepository;
  status: DatabaseStatus;
}> {
  if (isBootstrapped) {
    return {
      userRepository: activeUserRepo,
      companyRepository: activeCompanyRepo,
      sessionRepository: activeSessionRepo,
      status: dbStatus,
    };
  }

  // 1. Fail-Closed Validation for Production
  await validateEnvironmentAndFailClosed();

  const env = getSystemEnvironment();
  const isPgConfigured = isDatabaseConfigured();

  if (isPgConfigured) {
    console.log('[MOUTRYX DATABASE] DATABASE_URL detectada. Testando conexão com PostgreSQL...');
    const test = await testPostgresConnection();

    if (test.success) {
      console.log(`[MOUTRYX DATABASE] Conexão com PostgreSQL estabelecida com sucesso (${test.latencyMs}ms).`);
      activeUserRepo = new PostgresUserRepositoryAdapter();
      activeCompanyRepo = new PostgresCompanyRepositoryAdapter();
      activeSessionRepo = new PostgresSessionRepositoryAdapter();

      dbStatus = {
        provider: 'postgresql',
        isProductionReady: true,
        statusMessage: 'CONECTADO AO POSTGRESQL DE PRODUÇÃO',
        databaseUrlConfigured: true,
        connected: true,
        activeAdapter: 'PostgresUserRepositoryAdapter',
        schemaVersion: '004_concurrency_and_transactions',
        isFallback: false,
      };
    } else {
      console.warn(`[MOUTRYX DATABASE] Falha ao conectar ao PostgreSQL (${test.error}). Utilizando adaptador de persistência local.`);
      activeUserRepo = new JsonFileUserRepositoryAdapter();
      activeCompanyRepo = new JsonFileCompanyRepositoryAdapter();
      activeSessionRepo = new JsonFileSessionRepositoryAdapter();

      dbStatus = {
        provider: 'json_file',
        isProductionReady: false,
        statusMessage: `FALHA DE CONEXÃO POSTGRESQL (${test.error}) - ADAPTADOR LOCAL ATIVO`,
        databaseUrlConfigured: true,
        connected: false,
        activeAdapter: 'JsonFileUserRepositoryAdapter',
        schemaVersion: '004',
        isFallback: true,
      };
    }
  } else {
    console.log('[MOUTRYX DATABASE] DATABASE_URL não configurada. Utilizando persistência em JSON estruturado com escrita atômica.');
    activeUserRepo = new JsonFileUserRepositoryAdapter();
    activeCompanyRepo = new JsonFileCompanyRepositoryAdapter();
    activeSessionRepo = new JsonFileSessionRepositoryAdapter();

    dbStatus = {
      provider: 'json_file',
      isProductionReady: false,
      statusMessage: 'BANCO POSTGRESQL NÃO CONECTADO (PERSISTÊNCIA LOCAL ATIVA)',
      databaseUrlConfigured: false,
      connected: false,
      activeAdapter: 'JsonFileUserRepositoryAdapter',
      schemaVersion: '004',
      isFallback: true,
    };
  }

  // Initialize and run migrations/seeds
  await activeCompanyRepo.initialize();
  await activeUserRepo.initialize();
  await activeSessionRepo.initialize();

  const migrationResult = await runMigrationsAndSeed(activeUserRepo, activeCompanyRepo);

  if (migrationResult.migrationsApplied && migrationResult.migrationsApplied.length > 0) {
    dbStatus.schemaVersion = migrationResult.migrationsApplied[migrationResult.migrationsApplied.length - 1];
  }

  isBootstrapped = true;

  return {
    userRepository: activeUserRepo,
    companyRepository: activeCompanyRepo,
    sessionRepository: activeSessionRepo,
    status: dbStatus,
  };
}

export function getUserRepository(): IUserRepository {
  if (!activeUserRepo) {
    activeUserRepo = new JsonFileUserRepositoryAdapter();
  }
  return activeUserRepo;
}

export function getCompanyRepository(): ICompanyRepository {
  if (!activeCompanyRepo) {
    activeCompanyRepo = new JsonFileCompanyRepositoryAdapter();
  }
  return activeCompanyRepo;
}

export function getSessionRepository(): ISessionRepository {
  if (!activeSessionRepo) {
    activeSessionRepo = new JsonFileSessionRepositoryAdapter();
  }
  return activeSessionRepo;
}

export function getDatabaseStatus(): DatabaseStatus {
  return dbStatus;
}
