/**
 * ============================================================================
 * MOUTRYX GESTÃO AEROAGRÍCOLA — AUDITORIA ESPECÍFICA DE ROLLBACK TRANSACIONAL
 * ETAPA 8.6.6 — audit_transaction_rollback_866.ts
 * ============================================================================
 * Prova atômica de transação ACID com falha forçada e verificação de resíduo zero.
 * Executa contra PostgreSQL real quando DATABASE_URL estiver configurada.
 */

import {
  isDatabaseConfigured,
  testPostgresConnection,
  withTransaction,
  query,
  DbExecutor,
  validateDatabaseUrl,
} from '../src/server/db/postgresClient';
import { clientRepository } from '../src/server/db/repositories/operationalRepositories';
import {
  serviceOrderRepository,
  receivableRepository,
  commissionRepository,
} from '../src/server/db/repositories/financialCommercialRepositories';

const TEST_TENANT = 'tenant-rollback-test-866';

async function runRollbackAudit() {
  console.log('='.repeat(85));
  console.log('  MOUTRYX GESTÃO AEROAGRÍCOLA — AUDITORIA DE ROLLBACK TRANSACIONAL (ETAPA 8.6.6)');
  console.log('='.repeat(85));

  const validation = validateDatabaseUrl();
  console.log(`[STATUS INFRAESTRUTURA]`);
  console.log(`- DATABASE_URL Válida: ${validation.isValid ? 'SIM' : 'NÃO'}`);
  console.log(`- Diagnóstico: ${validation.reason || 'URI Válida (' + validation.sanitized + ')'}`);

  if (!validation.isValid) {
    console.log('\n⚠️ [BLOQUEIO DE INFRAESTRUTURA]');
    console.log('PostgreSQL real não configurado. Rollback físico em PostgreSQL requer DATABASE_URL válida.');
    console.log('Resultado: [BLOQUEADO POR INFRAESTRUTURA]');
    return;
  }

  const connTest = await testPostgresConnection();
  if (!connTest.success) {
    console.log(`\n⚠️ [FALHA DE CONEXÃO FÍSICA]: ${connTest.error}`);
    console.log('Resultado: [BLOQUEADO POR INFRAESTRUTURA]');
    return;
  }

  console.log('\n[INÍCIO DO TESTE DE ROLLBACK ATÔMICO]');

  // Ensure test company exists in companies table
  await query(
    `INSERT INTO companies (id, name, trade_name, document, email, phone, active)
     VALUES ($1, 'Tenant Rollback Test', 'Tenant Rollback', '99.999.999/0001-99', 'rollback@moutryx.com', '5566999999999', true)
     ON CONFLICT (id) DO NOTHING`,
    [TEST_TENANT]
  );

  // 1. Verificar estado ANTES (deve ser 0 registros do tenant de teste)
  console.log('Passo 1: Verificando resíduos anteriores para o tenant de teste...');
  const beforeClients = await query('SELECT count(*) FROM clients WHERE company_id = $1', [TEST_TENANT]);
  const beforeOS = await query('SELECT count(*) FROM service_orders WHERE company_id = $1', [TEST_TENANT]);
  const beforeRec = await query('SELECT count(*) FROM accounts_receivable WHERE company_id = $1', [TEST_TENANT]);
  const beforeComm = await query('SELECT count(*) FROM pilot_commissions WHERE company_id = $1', [TEST_TENANT]);

  console.log(`- Clientes ANTES: ${beforeClients.rows[0].count}`);
  console.log(`- OS ANTES: ${beforeOS.rows[0].count}`);
  console.log(`- Recebíveis ANTES: ${beforeRec.rows[0].count}`);
  console.log(`- Comissões ANTES: ${beforeComm.rows[0].count}`);

  // 2. Executar Transação com Erro Proposital
  console.log('\nPasso 2: Executando transação composta com erro forçado no último passo...');
  let errorCaught = false;

  try {
    await withTransaction(async (tx: DbExecutor) => {
      // Cria cliente dentro da tx
      await clientRepository.create(
        {
          companyId: TEST_TENANT,
          name: 'Cliente Transacional Rollback',
          contactName: 'Contato Teste',
          type: 'pj',
          cpfCnpj: '00.000.000/0001-99',
          email: 'rollback@moutryx.com',
          phone: '5566999999999',
          whatsapp: '5566999999999',
          city: 'Sorriso',
          state: 'MT',
          address: 'Zona Rural',
          totalHectares: 1000,
          totalRevenue: 0,
          rating: 5,
          notes: 'Teste rollback',
        },
        TEST_TENANT,
        tx
      );

      // Cria OS dentro da tx
      const createdOS = await serviceOrderRepository.create(
        {
          osNumber: 'OS-ROLLBACK-001',
          companyId: TEST_TENANT,
          clientId: 'cli-test-rollback',
          clientName: 'Cliente Transacional Rollback',
          clientWhatsapp: '5566999999999',
          propertyId: 'prop-test',
          propertyName: 'Fazenda Rollback',
          propertyCoords: { lat: -12.5, lng: -55.7 },
          talhaoId: 'tal-test',
          talhaoName: 'Talhão Teste',
          crop: 'Soja',
          areaHa: 300,
          serviceType: 'pulverizacao',
          scheduledDate: '2026-05-01',
          scheduledTime: '07:00',
          status: 'agendado',
          pilotId: 'pilot-test',
          pilotName: 'Piloto Teste',
          droneId: 'drone-test',
          droneModel: 'DJI T40',
          products: [],
          pricePerHa: 45,
          grossAmount: 13500,
          displacementFee: 0,
          additionalFees: 0,
          discount: 0,
          finalAmount: 13500,
          estimatedCost: 5000,
          netMargin: 8500,
          paymentTerms: '30 dias',
          calculatedPilotCommission: 1350,
          commissionStatus: 'prevista',
          clientSigned: false,
          notes: 'Teste rollback',
        },
        TEST_TENANT,
        tx
      );

      // Cria Recebível dentro da tx
      await receivableRepository.create(
        {
          companyId: TEST_TENANT,
          clientId: 'cli-test-rollback',
          clientName: 'Cliente Transacional Rollback',
          osId: createdOS.id,
          osNumber: createdOS.osNumber,
          description: 'Aplicação Soja 300ha',
          amount: 13500,
          dueDate: '2026-06-01',
          status: 'aberto',
        },
        TEST_TENANT,
        tx
      );

      // Forçar falha proposital antes do commit
      console.log('--> Injetando erro controlado proposital (FORCED_TRANSACTION_FAILURE)...');
      throw new Error('FORCED_TRANSACTION_FAILURE_PROVING_ATOMIC_ROLLBACK');
    });
  } catch (err: any) {
    if (err.message === 'FORCED_TRANSACTION_FAILURE_PROVING_ATOMIC_ROLLBACK') {
      errorCaught = true;
      console.log('--> Erro proposital capturado com sucesso.');
    } else {
      throw err;
    }
  }

  if (!errorCaught) {
    throw new Error('FALHA CRÍTICA: A transação deveria ter lançado exceção!');
  }

  // 3. Verificar estado DEPOIS via SELECT direto no PostgreSQL
  console.log('\nPasso 3: Verificando estado no PostgreSQL após o ROLLBACK...');
  const afterClients = await query('SELECT count(*) FROM clients WHERE company_id = $1', [TEST_TENANT]);
  const afterOS = await query('SELECT count(*) FROM service_orders WHERE company_id = $1', [TEST_TENANT]);
  const afterRec = await query('SELECT count(*) FROM accounts_receivable WHERE company_id = $1', [TEST_TENANT]);
  const afterComm = await query('SELECT count(*) FROM pilot_commissions WHERE company_id = $1', [TEST_TENANT]);

  console.log(`- Clientes DEPOIS: ${afterClients.rows[0].count} (esperado: 0)`);
  console.log(`- OS DEPOIS: ${afterOS.rows[0].count} (esperado: 0)`);
  console.log(`- Recebíveis DEPOIS: ${afterRec.rows[0].count} (esperado: 0)`);
  console.log(`- Comissões DEPOIS: ${afterComm.rows[0].count} (esperado: 0)`);

  const zeroResidual =
    parseInt(afterClients.rows[0].count, 10) === 0 &&
    parseInt(afterOS.rows[0].count, 10) === 0 &&
    parseInt(afterRec.rows[0].count, 10) === 0 &&
    parseInt(afterComm.rows[0].count, 10) === 0;

  if (zeroResidual) {
    await query('DELETE FROM companies WHERE id = $1', [TEST_TENANT]);
    console.log('\n✅ [PASS] PROVA FÍSICA DE ROLLBACK ATÔMICO NO POSTGRESQL CONCLUÍDA COM RESÍDUO ZERO!');
  } else {
    throw new Error('FALHA DE INTEGRIDADE: Resíduos encontrados no PostgreSQL após ROLLBACK!');
  }
}

runRollbackAudit().catch((err) => {
  console.error('Erro na auditoria de rollback:', err);
  process.exit(1);
});
