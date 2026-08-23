import dotenv from 'dotenv';
dotenv.config();
import { createSessionToken } from '../src/server/auth/sessionUtils';
import { findUserByEmail, getAllUsers } from '../src/server/auth/userStore';
import { hasPermission } from '../src/server/auth/rbac';
import { GoogleGenAI } from '@google/genai';

async function runDiagnosis() {
  console.log('=== ETAPA 2: CONFIGURAÇÃO DE AMBIENTE ===');
  console.log('DATABASE_URL:', process.env.DATABASE_URL ? 'PRESENTE' : 'AUSENTE');
  console.log('SESSION_SECRET:', process.env.SESSION_SECRET ? 'PRESENTE' : 'AUSENTE');
  console.log('GEMINI_API_KEY:', process.env.GEMINI_API_KEY ? 'PRESENTE' : 'AUSENTE');

  console.log('\n=== ETAPA 4 & 5: TESTE DE AUTENTICAÇÃO E RBAC ===');
  const allUsers = await getAllUsers();
  console.log(`Total de usuários no sistema: ${allUsers.length}`);

  // Test with proprietor / owner
  const testUser = allUsers.find(u => u.email.includes('moutryx')) || allUsers[0];
  if (!testUser) {
    console.error('Nenhum usuário encontrado para teste.');
    return;
  }

  console.log(`Usuário de teste: ${testUser.name} (Role: ${testUser.role}, Company: ${testUser.companyId})`);
  const hasAiChat = hasPermission(testUser.role, 'ai.chat');
  console.log(`Permissão 'ai.chat' para role '${testUser.role}': ${hasAiChat ? 'SIM' : 'NÃO'}`);

  // Create session token
  const token = createSessionToken({
    userId: testUser.id,
    email: testUser.email,
    role: testUser.role,
    companyId: testUser.companyId,
  });

  console.log('\n=== ETAPA 4: CHAMADA REAL AO POST /api/chat ===');
  const chatPayload = {
    message: 'Olá MOUTRYX, responda apenas OK.',
    context: {
      companyId: testUser.companyId,
      companyName: 'Empresa Teste MOUTRYX',
    },
  };

  try {
    const res = await fetch('http://localhost:3000/api/chat', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Cookie': `moutryx_session_token=${token}`,
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify(chatPayload),
    });

    console.log(`HTTP Status: ${res.status}`);
    const data = await res.json();
    console.log('Resposta do backend:', JSON.stringify(data, null, 2));
  } catch (err: any) {
    console.error('Erro ao chamar POST /api/chat:', err.message);
  }

  console.log('\n=== ETAPA 6: TESTE DIRETO DO GEMINI API (@google/genai) ===');
  if (!process.env.GEMINI_API_KEY) {
    console.log('GEMINI_API_KEY está ausente no ambiente.');
  } else {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const models = ['gemini-3.7-flash', 'gemini-3.6-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
      for (const model of models) {
        try {
          console.log(`Testando modelo '${model}'...`);
          const response = await ai.models.generateContent({
            model,
            contents: [{ role: 'user', parts: [{ text: 'Responda apenas OK.' }] }],
          });
          console.log(`[SUCESSO] Modelo '${model}' respondeu: "${response.text?.trim()}"`);
          break;
        } catch (err: any) {
          console.warn(`[FALHA] Modelo '${model}': ${err.status || err.message}`);
        }
      }
    } catch (err: any) {
      console.error('Erro ao inicializar GoogleGenAI:', err.message);
    }
  }
}

runDiagnosis().catch(console.error);
