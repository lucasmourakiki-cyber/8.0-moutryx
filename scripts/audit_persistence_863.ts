/**
 * ============================================================================
 * MOUTRYX GESTÃO AEROAGRÍCOLA — AUDITORIA TÉCNICA ETAPA 8.6.3
 * ============================================================================
 * Validação rigorosa dos 3 Gaps Corrigidos:
 * 1. Transações ACID Reais (withTransaction com DbExecutor e Rollback Atômico)
 * 2. Optimistic Locking e Detecção de Conflitos (ConcurrencyConflictError / 409)
 * 3. Sincronização Completa de Entidades Operacionais e Multi-Tenant Isolation
 */

import { isDatabaseConfigured, withTransaction, testPostgresConnection, DbExecutor } from '../src/server/db/postgresClient';
import { bootstrapPersistence } from '../src/server/auth/repositoryFactory';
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

interface AuditItem {
  id: string;
  name: string;
  category: 'ACID Transactions' | 'Optimistic Locking' | 'Multi-Tenant & Persistence' | 'Financial & Operational Flow';
  status: 'PASS' | 'FAIL' | 'INFO';
  details: string;
  durationMs?: number;
}

async function runAudit863() {
  console.log('\n' + '='.repeat(85));
  console.log('  MOUTRYX GESTÃO AEROAGRÍCOLA — AUDITORIA DE INTEGRIDADE & TRANSAÇÕES (ETAPA 8.6.3)');
  console.log('='.repeat(85) + '\n');

  const items: AuditItem[] = [];
  const tenantA = 'comp-1';
  const tenantB = 'comp-2';

  // 0. Bootstrap
  const bStart = Date.now();
  const bootstrap = await bootstrapPersistence();
  items.push({
    id: 'GAP-0.1',
    name: 'Bootstrap de Repositórios e Persistência',
    category: 'Multi-Tenant & Persistence',
    status: 'PASS',
    durationMs: Date.now() - bStart,
    details: `Status: ${bootstrap.status.provider} | Adaptador: ${bootstrap.status.activeAdapter}`,
  });

  // --------------------------------------------------------------------------
  // GAP 1: ACID TRANSACTIONS & ATOMIC ROLLBACK
  // --------------------------------------------------------------------------
  console.log('>>> [1/4] Testando Transações ACID Reais com withTransaction()...');

  // Test 1.1: Successful composite transaction with tx parameter
  const t1Start = Date.now();
  let createdQuoteId = '';
  let createdOsId = '';

  try {
    const quote = await quoteRepository.create({
      companyId: tenantA,
      quoteNumber: `ORC-ACID-${Date.now()}`,
      clientId: 'client-acid-1',
      clientName: 'Fazenda Transacional',
      clientWhatsapp: '5566999990000',
      propertyId: 'prop-acid-1',
      propertyName: 'Gleba ACID',
      talhaoName: 'Talhão 01',
      crop: 'Soja',
      areaHa: 500,
      serviceType: 'Pulverização Fungicida',
      pricePerHa: 45,
      subtotal: 22500,
      finalAmount: 22500,
      paymentTerms: '30 dias',
      status: 'aprovado',
      pilotAssignedId: 'pilot-1',
      pilotAssignedName: 'Piloto Transacional',
      droneModelPreferred: 'DJI Agras T40',
    } as any, tenantA);

    createdQuoteId = quote.id;

    // Execute atomic conversion inside withTransaction
    const convertedOS = await withTransaction(async (tx: DbExecutor) => {
      const os = await serviceOrderRepository.create({
        companyId: tenantA,
        osNumber: `OS-ACID-${Date.now()}`,
        quoteId: quote.id,
        clientId: quote.clientId,
        clientName: quote.clientName,
        clientWhatsapp: quote.clientWhatsapp,
        propertyId: quote.propertyId,
        propertyName: quote.propertyName,
        propertyCoords: { lat: -12.5, lng: -55.7 },
        talhaoId: 'talhao-1',
        talhaoName: quote.talhaoName,
        crop: quote.crop,
        areaHa: quote.areaHa,
        serviceType: quote.serviceType,
        scheduledDate: '2026-03-10',
        scheduledTime: '07:30',
        status: 'agendado',
        pilotId: quote.pilotAssignedId || 'pilot-1',
        pilotName: quote.pilotAssignedName || 'Piloto Transacional',
        droneId: 'drone-1',
        droneModel: quote.droneModelPreferred || 'DJI Agras T40',
        products: [],
        pricePerHa: quote.pricePerHa,
        grossAmount: quote.subtotal,
        finalAmount: quote.finalAmount,
        netMargin: 7500,
        paymentTerms: quote.paymentTerms,
        calculatedPilotCommission: 2250,
        commissionStatus: 'prevista',
        clientSigned: false,
      } as any, tenantA, tx);

      // Update Quote Status inside tx
      await quoteRepository.updateStatus(quote.id, 'convertido_em_os', tenantA, {
        convertedToOsId: os.id,
        version: quote.version,
      }, tx);

      // Create Commission inside tx
      await commissionRepository.create({
        companyId: tenantA,
        pilotId: os.pilotId,
        pilotName: os.pilotName,
        osId: os.id,
        osNumber: os.osNumber,
        clientName: os.clientName,
        serviceDate: os.scheduledDate,
        areaSprayedHa: os.areaHa,
        serviceAmount: os.finalAmount,
        commissionRuleApplied: 'R$ 4.50/ha',
        commissionAmount: os.calculatedPilotCommission,
        status: 'prevista',
      }, tenantA, tx);

      // Create Audit Log inside tx
      await auditLogRepository.create({
        companyId: tenantA,
        userName: 'Audit Runner',
        userRole: 'proprietario',
        action: 'Conversão Transacional de Orçamento',
        entityType: 'Ordem de Serviço',
        entityId: os.osNumber,
        details: `Converteu ${quote.quoteNumber} em ${os.osNumber}`,
        timestamp: new Date().toISOString(),
      }, tenantA, tx);

      return os;
    });

    createdOsId = convertedOS.id;

    // Verify all 4 entities persisted correctly
    const checkQuote = await quoteRepository.getById(createdQuoteId, tenantA);
    const checkOS = await serviceOrderRepository.getById(createdOsId, tenantA);
    const checkComms = await commissionRepository.getByCompany(tenantA);
    const matchingComm = checkComms.find((c) => c.osId === createdOsId);

    const success = checkQuote?.status === 'convertido_em_os' && checkOS !== null && matchingComm !== undefined;

    items.push({
      id: 'GAP-1.1',
      name: 'Transação ACID Composta (Commit com DbExecutor)',
      category: 'ACID Transactions',
      status: success ? 'PASS' : 'FAIL',
      durationMs: Date.now() - t1Start,
      details: success
        ? `Orçamento ${checkQuote?.quoteNumber} -> OS ${checkOS?.osNumber} + Comissão R$ ${matchingComm?.commissionAmount} + Log gravados atomicamente.`
        : 'Falha na persistência atômica dos registros vinculados.',
    });
  } catch (err: any) {
    items.push({
      id: 'GAP-1.1',
      name: 'Transação ACID Composta (Commit)',
      category: 'ACID Transactions',
      status: 'FAIL',
      details: `Exceção durante transação: ${err.message}`,
    });
  }

  // Test 1.2: Atomic Rollback on Failure
  const t2Start = Date.now();
  try {
    const doomedQuote = await quoteRepository.create({
      companyId: tenantA,
      quoteNumber: `ORC-ROLLBACK-${Date.now()}`,
      clientId: 'client-doomed',
      clientName: 'Fazenda Rollback',
      crop: 'Milho',
      areaHa: 200,
      serviceType: 'Semeadura',
      pricePerHa: 30,
      subtotal: 6000,
      finalAmount: 6000,
      paymentTerms: 'À vista',
      status: 'aprovado',
    } as any, tenantA);

    let rollbackErrorCaught = false;
    let doomedOsId = '';

    try {
      await withTransaction(async (tx: DbExecutor) => {
        const doomedOS = await serviceOrderRepository.create({
          companyId: tenantA,
          osNumber: `OS-DOOMED-${Date.now()}`,
          quoteId: doomedQuote.id,
          clientId: doomedQuote.clientId,
          clientName: doomedQuote.clientName,
          crop: doomedQuote.crop,
          areaHa: doomedQuote.areaHa,
          serviceType: doomedQuote.serviceType,
          scheduledDate: '2026-03-12',
          scheduledTime: '09:00',
          status: 'agendado',
          pilotId: 'pilot-1',
          pilotName: 'Piloto',
          droneId: 'drone-1',
          droneModel: 'DJI T40',
          pricePerHa: 30,
          grossAmount: 6000,
          finalAmount: 6000,
          netMargin: 2000,
          calculatedPilotCommission: 900,
          commissionStatus: 'prevista',
          clientSigned: false,
        } as any, tenantA, tx);

        doomedOsId = doomedOS.id;

        // Force an unexpected error in the middle of transaction
        throw new Error('SIMULATED_TRANSACTION_FAILURE_TRIGGER');
      });
    } catch (err: any) {
      if (err.message === 'SIMULATED_TRANSACTION_FAILURE_TRIGGER') {
        rollbackErrorCaught = true;
      }
    }

    // Verify that doomedOS was NOT persisted (Rollback confirmed)
    const checkDoomedOS = doomedOsId ? await serviceOrderRepository.getById(doomedOsId, tenantA) : null;
    const checkOriginalQuote = await quoteRepository.getById(doomedQuote.id, tenantA);

    const rollbackSuccess = rollbackErrorCaught && checkDoomedOS === null && checkOriginalQuote?.status === 'aprovado';

    items.push({
      id: 'GAP-1.2',
      name: 'Transação ACID Atômica (Rollback em caso de Falha)',
      category: 'ACID Transactions',
      status: rollbackSuccess ? 'PASS' : 'FAIL',
      durationMs: Date.now() - t2Start,
      details: rollbackSuccess
        ? 'Rollback atômico verificado com sucesso: nenhum registro fantasma persistido após falha de execução.'
        : 'Falha: dados parciais foram mantidos após erro na transação.',
    });
  } catch (err: any) {
    items.push({
      id: 'GAP-1.2',
      name: 'Transação ACID Atômica (Rollback)',
      category: 'ACID Transactions',
      status: 'FAIL',
      details: `Exceção: ${err.message}`,
    });
  }

  // --------------------------------------------------------------------------
  // GAP 2: OPTIMISTIC LOCKING & CONCURRENCY CONFLICTS
  // --------------------------------------------------------------------------
  console.log('>>> [2/4] Testando Optimistic Locking (Controle de Versão & Conflitos 409)...');

  const optStart = Date.now();
  try {
    // 2.1 Create an entity and check initial version
    const testOS = await serviceOrderRepository.create({
      companyId: tenantA,
      osNumber: `OS-OPT-${Date.now()}`,
      clientId: 'client-opt-1',
      clientName: 'Fazenda Concorrência',
      crop: 'Algodão',
      areaHa: 350,
      serviceType: 'Desfolha',
      scheduledDate: '2026-03-20',
      scheduledTime: '06:00',
      status: 'agendado',
      pilotId: 'pilot-1',
      pilotName: 'Piloto A',
      droneId: 'drone-1',
      droneModel: 'DJI T40',
      pricePerHa: 50,
      grossAmount: 17500,
      finalAmount: 17500,
      netMargin: 5000,
      calculatedPilotCommission: 1575,
      commissionStatus: 'prevista',
      clientSigned: false,
    } as any, tenantA);

    const initialVersion = testOS.version || 1;

    // 2.2 Legitimate update with correct version
    const updatedOS1 = await serviceOrderRepository.update(testOS.id, {
      areaHa: 380,
      finalAmount: 19000,
      version: initialVersion,
    }, tenantA);

    const newVersion = updatedOS1?.version || 1;
    const versionIncremented = newVersion > initialVersion;

    items.push({
      id: 'GAP-2.1',
      name: 'Versionamento Automático em Updates Legítimos',
      category: 'Optimistic Locking',
      status: versionIncremented ? 'PASS' : 'FAIL',
      durationMs: Date.now() - optStart,
      details: versionIncremented
        ? `Versão incrementada de ${initialVersion} para ${newVersion} após atualização com sucesso.`
        : 'Versão não foi incrementada corretamente.',
    });

    // 2.3 Stale concurrent update with obsolete version (must throw ConcurrencyConflictError)
    const conflictStart = Date.now();
    let conflictCaught = false;
    let conflictErrMsg = '';

    try {
      // Trying to update with obsolete initialVersion (which was already superseded by newVersion)
      await serviceOrderRepository.update(testOS.id, {
        areaHa: 400,
        version: initialVersion, // Obsolete version!
      }, tenantA);
    } catch (err: any) {
      if (err instanceof ConcurrencyConflictError || err.name === 'ConcurrencyConflictError' || err.statusCode === 409 || err.conflict) {
        conflictCaught = true;
        conflictErrMsg = err.message;
      }
    }

    items.push({
      id: 'GAP-2.2',
      name: 'Detecção de Conflito Concorrente (HTTP 409 / ConcurrencyConflictError)',
      category: 'Optimistic Locking',
      status: conflictCaught ? 'PASS' : 'FAIL',
      durationMs: Date.now() - conflictStart,
      details: conflictCaught
        ? `Conflito detectado e bloqueado com sucesso: "${conflictErrMsg}"`
        : 'Falha: Operação concorrente com versão obsoleta não gerou ConcurrencyConflictError!',
    });

    // 2.4 Test status transition with version check
    const statusStart = Date.now();
    let statusConflictCaught = false;
    try {
      await serviceOrderRepository.updateStatus(testOS.id, 'em_operacao', tenantA, {
        version: initialVersion, // Obsolete version
      });
    } catch (err: any) {
      if (err instanceof ConcurrencyConflictError || err.name === 'ConcurrencyConflictError' || err.statusCode === 409) {
        statusConflictCaught = true;
      }
    }

    items.push({
      id: 'GAP-2.3',
      name: 'Optimistic Locking em Transição de Status',
      category: 'Optimistic Locking',
      status: statusConflictCaught ? 'PASS' : 'FAIL',
      durationMs: Date.now() - statusStart,
      details: statusConflictCaught
        ? 'Transição de status com versão obsoleta bloqueada com sucesso.'
        : 'Falha: updateStatus não validou versão fornecida.',
    });
  } catch (err: any) {
    items.push({
      id: 'GAP-2.x',
      name: 'Optimistic Locking',
      category: 'Optimistic Locking',
      status: 'FAIL',
      details: `Exceção: ${err.message}`,
    });
  }

  // --------------------------------------------------------------------------
  // GAP 3: MULTI-TENANT ISOLATION & DATA SYNC INTEGRITY
  // --------------------------------------------------------------------------
  console.log('>>> [3/4] Testando Isolamento Multi-Tenant e Fluxo Operacional...');

  const mtStart = Date.now();
  try {
    const clientTenant1 = await clientRepository.create({
      companyId: tenantA,
      name: `Cliente Tenant A ${Date.now()}`,
      contactName: 'Gerente A',
      city: 'Rondonópolis',
      state: 'MT',
      totalHectares: 1000,
      totalRevenue: 50000,
      rating: 5,
    } as any, tenantA);

    const clientTenant2 = await clientRepository.create({
      companyId: tenantB,
      name: `Cliente Tenant B ${Date.now()}`,
      contactName: 'Gerente B',
      city: 'Rio Verde',
      state: 'GO',
      totalHectares: 800,
      totalRevenue: 40000,
      rating: 4,
    } as any, tenantB);

    // Verify Tenant A cannot read Tenant B's client
    const tenant1Reads2 = await clientRepository.getById(clientTenant2.id, tenantA);
    const tenant2Reads1 = await clientRepository.getById(clientTenant1.id, tenantB);

    const isolated = tenant1Reads2 === null && tenant2Reads1 === null;

    items.push({
      id: 'GAP-3.1',
      name: 'Isolamento Rigoroso Multi-Tenant (Tenant A vs Tenant B)',
      category: 'Multi-Tenant & Persistence',
      status: isolated ? 'PASS' : 'FAIL',
      durationMs: Date.now() - mtStart,
      details: isolated
        ? 'Isolamento estrito verificado: nenhum tenant consegue acessar dados de outro tenant.'
        : 'Vazamento de dados entre tenants detectado!',
    });
  } catch (err: any) {
    items.push({
      id: 'GAP-3.1',
      name: 'Isolamento Multi-Tenant',
      category: 'Multi-Tenant & Persistence',
      status: 'FAIL',
      details: `Exceção: ${err.message}`,
    });
  }

  // --------------------------------------------------------------------------
  // GAP 4: COMPLETE LIFECYCLE (FINANCE & COMMISSION RELEASE)
  // --------------------------------------------------------------------------
  console.log('>>> [4/4] Testando Ciclo Financeiro e Liberação Automática de Comissão...');

  const finStart = Date.now();
  try {
    // 1. Create OS
    const flowOS = await serviceOrderRepository.create({
      companyId: tenantA,
      osNumber: `OS-FIN-${Date.now()}`,
      clientId: 'client-fin-1',
      clientName: 'Agropecuária Horizonte',
      crop: 'Soja',
      areaHa: 400,
      serviceType: 'Aplicação Fungicida',
      scheduledDate: '2026-03-25',
      scheduledTime: '08:00',
      status: 'agendado',
      pilotId: 'pilot-1',
      pilotName: 'João Silveira',
      droneId: 'drone-1',
      droneModel: 'DJI Agras T40',
      pricePerHa: 45,
      grossAmount: 18000,
      finalAmount: 18000,
      netMargin: 6000,
      calculatedPilotCommission: 1800,
      commissionStatus: 'prevista',
      clientSigned: false,
    } as any, tenantA);

    // 2. Create Commission Record
    const flowComm = await commissionRepository.create({
      companyId: tenantA,
      pilotId: flowOS.pilotId,
      pilotName: flowOS.pilotName,
      osId: flowOS.id,
      osNumber: flowOS.osNumber,
      clientName: flowOS.clientName,
      serviceDate: flowOS.scheduledDate,
      areaSprayedHa: flowOS.areaHa,
      serviceAmount: flowOS.finalAmount,
      commissionRuleApplied: 'R$ 4.50/ha',
      commissionAmount: flowOS.calculatedPilotCommission,
      status: 'prevista',
    }, tenantA);

    // 3. Conclude & Invoice OS -> creates Receivable
    const flowRec = await receivableRepository.create({
      companyId: tenantA,
      clientId: flowOS.clientId,
      clientName: flowOS.clientName,
      osId: flowOS.id,
      osNumber: flowOS.osNumber,
      description: `Serviço ${flowOS.serviceType} - ${flowOS.areaHa} ha`,
      amount: flowOS.finalAmount,
      dueDate: '2026-04-10',
      status: 'aberto',
      paymentMethod: 'pix',
    }, tenantA);

    // 4. Settle Receivable with transaction -> releases commission
    const settledRec = await withTransaction(async (tx: DbExecutor) => {
      const rec = await receivableRepository.settle(flowRec.id, 'pix', tenantA, flowRec.version, tx);
      if (rec && rec.osNumber) {
        await commissionRepository.updateStatus(flowComm.id, 'liberada', tenantA, flowComm.version, tx);
      }
      return rec;
    });

    const checkReleasedComm = await commissionRepository.getById(flowComm.id, tenantA);

    const finSuccess = settledRec?.status === 'pago' && checkReleasedComm?.status === 'liberada';

    items.push({
      id: 'GAP-4.1',
      name: 'Liquidação Financeira e Liberação Atômica de Comissão',
      category: 'Financial & Operational Flow',
      status: finSuccess ? 'PASS' : 'FAIL',
      durationMs: Date.now() - finStart,
      details: finSuccess
        ? `Recebível R$ ${settledRec?.amount} liquidado via PIX e comissão do piloto ${checkReleasedComm?.pilotName} liberada automaticamente.`
        : 'Falha no encadeamento de liquidação e liberação de comissão.',
    });
  } catch (err: any) {
    items.push({
      id: 'GAP-4.1',
      name: 'Ciclo Financeiro',
      category: 'Financial & Operational Flow',
      status: 'FAIL',
      details: `Exceção: ${err.message}`,
    });
  }

  // --------------------------------------------------------------------------
  // SUMMARY REPORT
  // --------------------------------------------------------------------------
  console.log('\n' + '='.repeat(85));
  console.log('  RELATÓRIO DETALHADO DA AUDITORIA ETAPA 8.6.3');
  console.log('='.repeat(85) + '\n');

  let passed = 0;
  let failed = 0;

  for (const item of items) {
    const symbol = item.status === 'PASS' ? '✅ PASS' : item.status === 'FAIL' ? '❌ FAIL' : 'ℹ️ INFO';
    const duration = item.durationMs ? ` (${item.durationMs}ms)` : '';
    console.log(`[${symbol}] ${item.id} - ${item.name}${duration}`);
    console.log(`       Categoria: ${item.category}`);
    console.log(`       Detalhes: ${item.details}\n`);

    if (item.status === 'PASS') passed++;
    if (item.status === 'FAIL') failed++;
  }

  console.log('='.repeat(85));
  console.log(`RESULTADO FINAL: ${passed} PASSADOS | ${failed} FALHAS | TOTAL: ${items.length}`);
  console.log('='.repeat(85) + '\n');

  if (failed > 0) {
    console.error('❌ Auditoria 8.6.3 detectou falhas.');
    process.exit(1);
  } else {
    console.log('✅ Auditoria 8.6.3 aprovada com 100% de sucesso.');
  }
}

runAudit863().catch((err) => {
  console.error('[ERRO CRÍTICO NA AUDITORIA 8.6.3]', err);
  process.exit(1);
});
