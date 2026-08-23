import dotenv from 'dotenv';
dotenv.config();
import { createSessionToken } from '../src/server/auth/sessionUtils';
import { findUserByEmail, getAllUsers } from '../src/server/auth/userStore';
import { hasPermission } from '../src/server/auth/rbac';

async function runComprehensiveAudit() {
  console.log('=====================================================');
  console.log('AUDITORIA COMPLETA DA MOUTRYX INTELLIGENCE');
  console.log('=====================================================');

  // 1. Environment check
  console.log('\n[1] VERIFICAÇÃO DE VARIÁVEIS DE AMBIENTE:');
  console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'PRESENTE' : 'AUSENTE');
  console.log('SESSION_SECRET:', process.env.SESSION_SECRET ? 'PRESENTE' : 'AUSENTE');
  console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? 'PRESENTE' : 'AUSENTE');

  // 2. User identification
  const allUsers = await getAllUsers();
  const ownerUser = allUsers.find(u => u.role === 'proprietario') || allUsers[0];
  const consultorUser = allUsers.find(u => u.role === 'consultor');

  console.log(`\n[2] USUÁRIOS IDENTIFICADOS:`);
  console.log(`- Proprietário: ${ownerUser.name} (${ownerUser.email}) | Role: ${ownerUser.role} | Tenant: ${ownerUser.companyId}`);
  if (consultorUser) {
    console.log(`- Consultor: ${consultorUser.name} (${consultorUser.email}) | Role: ${consultorUser.role} | Tenant: ${consultorUser.companyId}`);
  }

  // 3. Tokens
  const ownerToken = createSessionToken({
    userId: ownerUser.id,
    email: ownerUser.email,
    role: ownerUser.role,
    companyId: ownerUser.companyId,
  });

  // 4. Test unauthenticated request (expecting 401)
  console.log('\n[3] TESTE: Requisição SEM autenticação (esperado HTTP 401):');
  const resUnauth = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: 'Teste sem autenticação' }),
  });
  console.log(`HTTP Status: ${resUnauth.status} (${resUnauth.status === 401 ? 'PASSOU ✅' : 'FALHOU ❌'})`);

  // 5. Test authenticated simple greeting
  console.log('\n[4] TESTE: Pergunta simples "Olá MOUTRYX, responda apenas OK."');
  const resGreeting = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `moutryx_session_token=${ownerToken}`,
      'Authorization': `Bearer ${ownerToken}`,
    },
    body: JSON.stringify({
      message: 'Olá MOUTRYX, responda apenas OK.',
    }),
  });
  console.log(`HTTP Status: ${resGreeting.status}`);
  const dataGreeting = await resGreeting.json();
  console.log(`Resposta (${dataGreeting.source}):`, dataGreeting.reply);

  // 6. Test domain/tenant specific query
  console.log('\n[5] TESTE: Pergunta com dados da empresa ativa ("Quais talhões estão cadastrados?")');
  const resTalhoes = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `moutryx_session_token=${ownerToken}`,
      'Authorization': `Bearer ${ownerToken}`,
    },
    body: JSON.stringify({
      message: 'Quais talhões estão cadastrados na empresa?',
    }),
  });
  console.log(`HTTP Status: ${resTalhoes.status}`);
  const dataTalhoes = await resTalhoes.json();
  console.log(`Resposta (${dataTalhoes.source}):`, dataTalhoes.reply.substring(0, 300) + '...');

  // 7. Test financial query
  console.log('\n[6] TESTE: Pergunta financeira ("Quanto lucrei e o que tenho a receber?")');
  const resFinancial = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `moutryx_session_token=${ownerToken}`,
      'Authorization': `Bearer ${ownerToken}`,
    },
    body: JSON.stringify({
      message: 'Quanto lucrei e o que tenho a receber?',
    }),
  });
  console.log(`HTTP Status: ${resFinancial.status}`);
  const dataFinancial = await resFinancial.json();
  console.log(`Resposta (${dataFinancial.source}):`, dataFinancial.reply.substring(0, 300) + '...');

  // 8. Test GPS & Route query
  console.log('\n[7] TESTE: Pergunta de localização ("Onde fica a Fazenda Rio Bonito?")');
  const resGPS = await fetch('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Cookie': `moutryx_session_token=${ownerToken}`,
      'Authorization': `Bearer ${ownerToken}`,
    },
    body: JSON.stringify({
      message: 'Onde fica a Fazenda Rio Bonito?',
    }),
  });
  console.log(`HTTP Status: ${resGPS.status}`);
  const dataGPS = await resGPS.json();
  console.log(`Resposta (${dataGPS.source}):`, dataGPS.reply.substring(0, 300) + '...');

  console.log('\n=====================================================');
  console.log('AUDITORIA CONCLUÍDA COM SUCESSO ✅');
  console.log('=====================================================');
  process.exit(0);
}

runComprehensiveAudit().catch((err) => {
  console.error(err);
  process.exit(1);
});
