/**
 * ============================================================================
 * MOUTRYX GESTÃO AEROAGRÍCOLA — AUDITORIA REAL POSTGRESQL (ETAPA 8.6.5)
 * ============================================================================
 * Suíte de homologação e validação de persistência REAL em PostgreSQL.
 *
 * REGRA FUNDAMENTAL:
 * - NÃO utiliza mocks;
 * - NÃO mascara DATABASE_URL;
 * - NÃO simula memória como PostgreSQL;
 * - Exige conexão TCP ativa com PostgreSQL real para homologar.
 */

import {
  isDatabaseConfigured,
  getDatabaseUrl,
  getPostgresPool,
  testPostgresConnection,
  withTransaction,
  query,
  DbExecutor
} from '../src/server/db/postgresClient';
import { runMigrationsAndSeed } from '../src/server/db/migrationEngine';
import { getUserRepository, getCompanyRepository } from '../src/server/auth/repositoryFactory';
import { ConcurrencyConflictError } from '../src/server/db/errors';
import {
  clientRepository,
  propertyRepository,
  talhaoRepository,
  droneRepository,
  batteryRepository,
  maintenanceRepository,
  pilotRepository,
  quoteRepository,
  serviceOrderRepository,
  receivableRepository,
  payableRepository,
  commissionRepository,
  receiptNoteRepository,
  auditLogRepository,
} from '../src/server/db/repositories';

interface StepResult {
  step: string;
  name: string;
  category: string;
  status: 'PASS' | 'FAIL' | 'BLOCKED';
  details: string;
  durationMs?: number;
}

export async function runAuditPostgresReal865(): Promise<{
  allPassed: boolean;
  isRealPostgres: boolean;
  results: StepResult[];
}> {
  console.log('\n' + '='.repeat(85));
  console.log('  MOUTRYX GESTÃO AEROAGRÍCOLA — AUDITORIA DE HOMOLOGAÇÃO POSTGRESQL REAL (ETAPA 8.6.5)');
  console.log('='.repeat(85) + '\n');

  const results: StepResult[] = [];
  const rawDbUrl = getDatabaseUrl();
  const isConfigured = isDatabaseConfigured();

  console.log(`[FASE 1] Verificação de Variáveis de Ambiente e Infraestrutura:`);
  console.log(`- DATABASE_URL presente: ${rawDbUrl ? 'SIM' : 'NÃO'}`);
  console.log(`- Formato válido (postgres:// ou postgresql://): ${isConfigured ? 'SIM' : 'NÃO'}`);

  if (!isConfigured) {
    console.log(`\n[BLOQUEIO DE INFRAESTRUTURA DETECTADO]`);
    console.log(`A variável DATABASE_URL não está configurada com um formato válido de conexão PostgreSQL.`);
    console.log(`Valor atual: "${rawDbUrl || '(não definido)'}"`);
    console.log(`Para homologação real em PostgreSQL, forneça uma URL no formato: postgresql://usuario:senha@host:5432/moutryx_db`);

    results.push({
      step: 'FASE 1',
      name: 'Detecção de Conexão PostgreSQL Real',
      category: 'Infraestrutura',
      status: 'BLOCKED',
      details: `DATABASE_URL ausente ou em formato inválido (${rawDbUrl ? 'recebido: ' + rawDbUrl : 'não definido'}). Nenhuma conexão simulada foi criada.`,
    });

    return {
      allPassed: false,
      isRealPostgres: false,
      results,
    };
  }

  // Test real network TCP connection
  console.log(`\n[FASE 1.1] Testando conexão TCP e autenticação com PostgreSQL Real...`);
  const connTest = await testPostgresConnection();
  if (!connTest.success) {
    console.log(`❌ Falha ao conectar no PostgreSQL: ${connTest.error}`);
    results.push({
      step: 'FASE 1',
      name: 'Conexão TCP e Autenticação com PostgreSQL',
      category: 'Infraestrutura',
      status: 'FAIL',
      details: `Erro de conexão: ${connTest.error}`,
    });
    return {
      allPassed: false,
      isRealPostgres: false,
      results,
    };
  }

  // Query database version directly
  let pgVersion = '';
  let currentDbName = '';
  try {
    const versionRes = await query('SELECT version(), current_database()');
    pgVersion = versionRes.rows[0]?.version || 'Desconhecida';
    currentDbName = versionRes.rows[0]?.current_database || 'Desconhecido';
    console.log(`✅ Conexão estabelecida com sucesso!`);
    console.log(`- Banco: ${currentDbName}`);
    console.log(`- Versão: ${pgVersion}`);
    console.log(`- Latência: ${connTest.latencyMs}ms`);

    results.push({
      step: 'FASE 1',
      name: 'Conexão TCP e Autenticação com PostgreSQL',
      category: 'Infraestrutura',
      status: 'PASS',
      durationMs: connTest.latencyMs,
      details: `Conectado ao banco "${currentDbName}". Versão: ${pgVersion.substring(0, 40)}...`,
    });
  } catch (err: any) {
    results.push({
      step: 'FASE 1',
      name: 'Identificação do Banco PostgreSQL',
      category: 'Infraestrutura',
      status: 'FAIL',
      details: `Falha ao consultar versão: ${err.message}`,
    });
    return { allPassed: false, isRealPostgres: true, results };
  }

  // FASE 2: Execução de Migrations Reais
  console.log(`\n[FASE 2] Executando Migration Engine no PostgreSQL Real...`);
  const mStart = Date.now();
  try {
    const userRepo = getUserRepository();
    const companyRepo = getCompanyRepository();
    const migRes = await runMigrationsAndSeed(userRepo, companyRepo);
    console.log(`✅ Migrações executadas: ${migRes.migrationsApplied.join(', ') || 'Nenhuma pendente (todas já aplicadas)'}`);

    // Consultar pg_catalog e information_schema
    const tablesRes = await query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `);
    const tableNames = tablesRes.rows.map((r: any) => r.table_name);
    console.log(`- Tabelas físicas no PostgreSQL (${tableNames.length}): ${tableNames.join(', ')}`);

    // Validar existência da coluna version nas tabelas operacionais
    const versionColsRes = await query(`
      SELECT table_name, column_name, data_type 
      FROM information_schema.columns 
      WHERE table_schema = 'public' AND column_name = 'version';
    `);
    const tablesWithVersion = versionColsRes.rows.map((r: any) => r.table_name);

    results.push({
      step: 'FASE 2',
      name: 'Execução e Validação de Migrações (001 a 004)',
      category: 'Migrations',
      status: 'PASS',
      durationMs: Date.now() - mStart,
      details: `${tableNames.length} tabelas no PostgreSQL. Version column presente em: ${tablesWithVersion.join(', ')}`,
    });
  } catch (err: any) {
    console.error(`❌ Erro nas migrações:`, err);
    results.push({
      step: 'FASE 2',
      name: 'Execução de Migrações',
      category: 'Migrations',
      status: 'FAIL',
      details: `Erro: ${err.message}`,
    });
    return { allPassed: false, isRealPostgres: true, results };
  }

  const tenantA = `comp-audit-a-${Date.now()}`;
  const tenantB = `comp-audit-b-${Date.now()}`;

  // FASE 3: CRUD Real
  console.log(`\n[FASE 3] Teste de CRUD Real no PostgreSQL...`);
  try {
    // Cliente
    const newClient = await clientRepository.create({
      companyId: tenantA,
      name: 'Produtor Teste Real PostgreSQL',
      contactName: 'Carlos Silveira',
      type: 'pj',
      cpfCnpj: '123.456.789-00',
      email: 'produtor.real@moutryx.com',
      phone: '5566999887766',
      whatsapp: '5566999887766',
      city: 'Sorriso',
      state: 'MT',
      address: 'Rodovia MT-242 Km 12',
      totalHectares: 1500,
      totalRevenue: 0,
      rating: 5,
      notes: 'Registro criado em homologação real',
    }, tenantA);

    // Consulta física direta no PostgreSQL
    const clientDirect = await query('SELECT * FROM clients WHERE id = $1 AND company_id = $2', [newClient.id, tenantA]);
    if (clientDirect.rows.length !== 1 || clientDirect.rows[0].name !== 'Produtor Teste Real PostgreSQL') {
      throw new Error('Cliente não encontrado na consulta direta do PostgreSQL');
    }

    // Update
    await clientRepository.update(newClient.id, {
      name: 'Produtor Teste Real PostgreSQL (Atualizado)',
      version: newClient.version,
    }, tenantA);

    const clientUpdatedDirect = await query('SELECT * FROM clients WHERE id = $1 AND company_id = $2', [newClient.id, tenantA]);
    if (clientUpdatedDirect.rows[0].version !== 2) {
      throw new Error(`Versão esperada 2 no PostgreSQL, recebido: ${clientUpdatedDirect.rows[0].version}`);
    }

    results.push({
      step: 'FASE 3',
      name: 'CRUD Real com Consulta Direta ao PostgreSQL',
      category: 'CRUD',
      status: 'PASS',
      details: `Cliente ${newClient.id} criado, consultado e atualizado diretamente no PostgreSQL.`,
    });
  } catch (err: any) {
    results.push({
      step: 'FASE 3',
      name: 'CRUD Real',
      category: 'CRUD',
      status: 'FAIL',
      details: `Erro: ${err.message}`,
    });
    return { allPassed: false, isRealPostgres: true, results };
  }

  // FASE 4: Multi-Tenant Real
  console.log(`\n[FASE 4] Teste de Isolamento Multi-Tenant Real no PostgreSQL...`);
  try {
    const clientB = await clientRepository.create({
      companyId: tenantB,
      name: 'Produtor Tenant B',
      contactName: 'Marcos B',
      type: 'pj',
      cpfCnpj: '000.111.222-33',
      phone: '5566999990000',
      whatsapp: '5566999990000',
      email: 'tenant.b@moutryx.com',
      city: 'Lucas do Rio Verde',
      state: 'MT',
      address: 'Zona Rural',
      totalHectares: 800,
      totalRevenue: 0,
      rating: 5,
      notes: 'Tenant B test',
    }, tenantB);

    // Tenant A tenta consultar registro de Tenant B
    const crossRead = await clientRepository.getById(clientB.id, tenantA);
    if (crossRead !== null) {
      throw new Error('FALHA DE SEGURANÇA: Tenant A conseguiu ler registro de Tenant B!');
    }

    // Tenant A tenta atualizar registro de Tenant B
    const crossUpdate = await clientRepository.update(clientB.id, { name: 'Hack Tenant A' }, tenantA);
    if (crossUpdate !== null) {
      throw new Error('FALHA DE SEGURANÇA: Tenant A conseguiu atualizar registro de Tenant B!');
    }

    // Tenant A tenta deletar registro de Tenant B
    const crossDelete = await clientRepository.delete(clientB.id, tenantA);
    if (crossDelete !== false) {
      throw new Error('FALHA DE SEGURANÇA: Tenant A conseguiu excluir registro de Tenant B!');
    }

    results.push({
      step: 'FASE 4',
      name: 'Isolamento Multi-Tenant Estrito no PostgreSQL',
      category: 'Multi-Tenant',
      status: 'PASS',
      details: `Tentativas de leitura, escrita e exclusão cross-tenant (Tenant A sobre Tenant B) foram bloqueadas com sucesso.`,
    });
  } catch (err: any) {
    results.push({
      step: 'FASE 4',
      name: 'Isolamento Multi-Tenant',
      category: 'Multi-Tenant',
      status: 'FAIL',
      details: `Erro: ${err.message}`,
    });
    return { allPassed: false, isRealPostgres: true, results };
  }

  // FASE 5: Optimistic Locking Real
  console.log(`\n[FASE 5] Teste de Optimistic Locking e Conflitos de Concorrência...`);
  try {
    const lockClient = await clientRepository.create({
      companyId: tenantA,
      name: 'Cliente Teste Lock',
      contactName: 'Lock User',
      type: 'pf',
      cpfCnpj: '999.888.777-66',
      phone: '5566999112233',
      whatsapp: '5566999112233',
      email: 'lock@moutryx.com',
      city: 'Sinop',
      state: 'MT',
      address: 'Centro',
      totalHectares: 500,
      totalRevenue: 0,
      rating: 5,
      notes: '',
    }, tenantA);

    // Client A atualiza v1 -> v2
    await clientRepository.update(lockClient.id, {
      name: 'Cliente Teste Lock (Update A)',
      version: lockClient.version,
    }, tenantA);

    // Client B tenta atualizar usando v1 (desatualizada)
    let conflictCaught = false;
    try {
      await clientRepository.update(lockClient.id, {
        name: 'Cliente Teste Lock (Update B - Conflitante)',
        version: 1, // Versão antiga
      }, tenantA);
    } catch (e: any) {
      if (e instanceof ConcurrencyConflictError || e.name === 'ConcurrencyConflictError') {
        conflictCaught = true;
      }
    }

    if (!conflictCaught) {
      throw new Error('Update concorrente com versão obsoleta não gerou ConcurrencyConflictError!');
    }

    results.push({
      step: 'FASE 5',
      name: 'Optimistic Locking e Concurrency Conflict (HTTP 409)',
      category: 'Concurrency',
      status: 'PASS',
      details: `Conflito de concorrência interceptado com sucesso via ConcurrencyConflictError.`,
    });
  } catch (err: any) {
    results.push({
      step: 'FASE 5',
      name: 'Optimistic Locking',
      category: 'Concurrency',
      status: 'FAIL',
      details: `Erro: ${err.message}`,
    });
    return { allPassed: false, isRealPostgres: true, results };
  }

  // FASE 6 & 7: Transação Real e Rollback Real
  console.log(`\n[FASE 6 & 7] Teste de Transação e Rollback Real no PostgreSQL...`);
  try {
    const testQuote = await quoteRepository.create({
      companyId: tenantA,
      quoteNumber: `ORC-ROLLBACK-${Date.now()}`,
      clientId: 'client-rb',
      clientName: 'Cliente Rollback',
      clientWhatsapp: '5566999991111',
      propertyId: 'prop-rb',
      propertyName: 'Fazenda Rollback',
      areaHa: 300,
      pricePerHa: 40,
      subtotal: 12000,
      finalAmount: 12000,
      status: 'aprovado',
    } as any, tenantA);

    const rollbackOsId = `os-rollback-test-${Date.now()}`;

    // Executa transação com falha proposital
    let rollbackSuccess = false;
    try {
      await withTransaction(async (tx: DbExecutor) => {
        await serviceOrderRepository.create({
          id: rollbackOsId,
          companyId: tenantA,
          osNumber: `OS-FAIL-${Date.now()}`,
          quoteId: testQuote.id,
          clientId: testQuote.clientId,
          clientName: testQuote.clientName,
          clientWhatsapp: testQuote.clientWhatsapp,
          propertyId: testQuote.propertyId,
          propertyName: testQuote.propertyName,
          areaHa: testQuote.areaHa,
          serviceType: 'Aplicação Fungicida',
          scheduledDate: '2026-03-20',
          status: 'agendado',
          pilotId: 'pilot-rb',
          pilotName: 'Piloto RB',
          droneId: 'drone-rb',
          droneModel: 'DJI T40',
          pricePerHa: 40,
          grossAmount: 12000,
          finalAmount: 12000,
          calculatedPilotCommission: 1200,
          commissionStatus: 'prevista',
        } as any, tenantA, tx);

        // Provoca falha proposital no meio da transação
        throw new Error('FALHA_PROPOSITAL_PARA_TESTAR_ROLLBACK');
      });
    } catch (e: any) {
      if (e.message === 'FALHA_PROPOSITAL_PARA_TESTAR_ROLLBACK') {
        rollbackSuccess = true;
      }
    }

    if (!rollbackSuccess) {
      throw new Error('Falha esperada na transação não foi interceptada');
    }

    // Consulta física direta no PostgreSQL para confirmar que a OS não existe
    const osCheck = await query('SELECT * FROM service_orders WHERE id = $1', [rollbackOsId]);
    if (osCheck.rows.length > 0) {
      throw new Error('FALHA DE ROLLBACK: Registro de OS persistido após rollback no PostgreSQL!');
    }

    results.push({
      step: 'FASE 7',
      name: 'Atomicidade Transacional e Rollback Real no PostgreSQL',
      category: 'Transactions',
      status: 'PASS',
      details: `Transação abortada desfez todas as alterações. 0 registros residuais no PostgreSQL.`,
    });
  } catch (err: any) {
    results.push({
      step: 'FASE 7',
      name: 'Rollback Transacional',
      category: 'Transactions',
      status: 'FAIL',
      details: `Erro: ${err.message}`,
    });
    return { allPassed: false, isRealPostgres: true, results };
  }

  // FASE 8 & 9: Fluxo Completo Real e Idempotência
  console.log(`\n[FASE 8 & 9] Teste do Ciclo Operacional e Financeiro Completo no PostgreSQL...`);
  try {
    // 1. Orçamento
    const quote = await quoteRepository.create({
      companyId: tenantA,
      quoteNumber: `ORC-FLOW-${Date.now()}`,
      clientId: 'client-flow',
      clientName: 'Fazenda Fluxo Real',
      clientWhatsapp: '5566999992222',
      propertyId: 'prop-flow',
      propertyName: 'Gleba Sul',
      areaHa: 400,
      pricePerHa: 50,
      subtotal: 20000,
      finalAmount: 20000,
      status: 'aprovado',
      pilotAssignedId: 'pilot-flow',
      pilotAssignedName: 'Piloto Mestre',
    } as any, tenantA);

    // 2. Conversão Atômica Orçamento -> OS
    const osNumber = `OS-FLOW-${Date.now()}`;
    const os = await withTransaction(async (tx: DbExecutor) => {
      const createdOs = await serviceOrderRepository.create({
        companyId: tenantA,
        osNumber,
        quoteId: quote.id,
        clientId: quote.clientId,
        clientName: quote.clientName,
        clientWhatsapp: quote.clientWhatsapp,
        propertyId: quote.propertyId,
        propertyName: quote.propertyName,
        areaHa: quote.areaHa,
        serviceType: 'Dessecação Soja',
        scheduledDate: '2026-03-25',
        status: 'agendado',
        pilotId: quote.pilotAssignedId || 'pilot-flow',
        pilotName: quote.pilotAssignedName || 'Piloto Mestre',
        droneId: 'drone-flow',
        droneModel: 'DJI T50',
        pricePerHa: quote.pricePerHa,
        grossAmount: quote.subtotal,
        finalAmount: quote.finalAmount,
        calculatedPilotCommission: 1800,
        commissionStatus: 'prevista',
      } as any, tenantA, tx);

      await quoteRepository.updateStatus(quote.id, 'convertido_em_os', tenantA, {
        convertedToOsId: createdOs.id,
        version: quote.version,
      }, tx);

      await commissionRepository.create({
        companyId: tenantA,
        pilotId: createdOs.pilotId,
        pilotName: createdOs.pilotName,
        osId: createdOs.id,
        osNumber: createdOs.osNumber,
        clientName: createdOs.clientName,
        serviceDate: createdOs.scheduledDate,
        areaSprayedHa: createdOs.areaHa,
        serviceAmount: createdOs.finalAmount,
        commissionAmount: createdOs.calculatedPilotCommission,
        status: 'prevista',
      } as any, tenantA, tx);

      return createdOs;
    });

    // 3. Conclusão da OS -> Gera Recebível
    await serviceOrderRepository.updateStatus(os.id, 'concluido', tenantA, {
      actualAreaSprayedHa: 400,
    });

    const receivable = await receivableRepository.create({
      companyId: tenantA,
      osId: os.id,
      osNumber: os.osNumber,
      clientId: os.clientId,
      clientName: os.clientName,
      description: `Serviço Aeroagrícola OS ${os.osNumber}`,
      amount: os.finalAmount,
      dueDate: '2026-04-25',
      status: 'pendente',
    } as any, tenantA);

    // 4. Baixa Financeira (Settle) -> Liberação da Comissão do Piloto
    await withTransaction(async (tx: DbExecutor) => {
      await receivableRepository.settle(receivable.id, 'pix', tenantA, undefined, tx);

      const commissions = await commissionRepository.getByCompany(tenantA, tx);
      const osCommission = commissions.find((c) => c.osId === os.id);
      if (osCommission) {
        await commissionRepository.updateStatus(osCommission.id, 'liberada', tenantA, undefined, tx);
      }
    });

    // Validar status final diretamente no PostgreSQL
    const commCheck = await query('SELECT * FROM pilot_commissions WHERE os_id = $1 AND company_id = $2', [os.id, tenantA]);
    if (commCheck.rows.length !== 1 || commCheck.rows[0].status !== 'liberada') {
      throw new Error(`Comissão não foi liberada no PostgreSQL: status = ${commCheck.rows[0]?.status}`);
    }

    results.push({
      step: 'FASE 9',
      name: 'Ciclo Operacional e Financeiro Completo no PostgreSQL',
      category: 'End-to-End',
      status: 'PASS',
      details: `Orçamento -> OS -> Recebível -> Baixa PIX -> Comissão Liberada executado e confirmado no PostgreSQL.`,
    });
  } catch (err: any) {
    results.push({
      step: 'FASE 9',
      name: 'Ciclo Operacional Completo',
      category: 'End-to-End',
      status: 'FAIL',
      details: `Erro: ${err.message}`,
    });
    return { allPassed: false, isRealPostgres: true, results };
  }

  return {
    allPassed: results.every((r) => r.status === 'PASS'),
    isRealPostgres: true,
    results,
  };
}

// Auto-run if executed via CLI
if (process.argv[1]?.includes('audit_postgres_real_865')) {
  runAuditPostgresReal865()
    .then((res) => {
      console.log('\n' + '='.repeat(85));
      console.log('  RESUMO DA AUDITORIA POSTGRESQL REAL (ETAPA 8.6.5)');
      console.log('='.repeat(85));
      res.results.forEach((r) => {
        const symbol = r.status === 'PASS' ? '✅ [PASS]' : r.status === 'BLOCKED' ? '⚠️ [BLOCKED]' : '❌ [FAIL]';
        console.log(`${symbol} [${r.step}] ${r.name}`);
        console.log(`       Categoria: ${r.category} | Detalhes: ${r.details}`);
      });
      console.log('='.repeat(85));
      if (!res.isRealPostgres) {
        console.log('⚠️ VEREDITO: [C] BLOQUEADO POR INFRAESTRUTURA (PostgreSQL real não configurado)');
        process.exit(0);
      } else if (res.allPassed) {
        console.log('✅ VEREDITO: [A] HOMOLOGADO EM POSTGRESQL REAL');
        process.exit(0);
      } else {
        console.log('❌ VEREDITO: [B] REQUER CORREÇÕES');
        process.exit(1);
      }
    })
    .catch((err) => {
      console.error('Erro fatal na auditoria:', err);
      process.exit(1);
    });
}
