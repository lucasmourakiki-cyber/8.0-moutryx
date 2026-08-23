import { GoogleGenAI } from '@google/genai';
import { getTemporalContext } from '../src/utils/temporalEngine';

async function testQuestions() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.error('GEMINI_API_KEY ausente');
    return;
  }
  const ai = new GoogleGenAI({ apiKey });
  const temporal = getTemporalContext();
  
  const questions = [
    'Olá MOUTRYX, responda apenas OK.',
    'Quais clientes estão cadastrados na minha empresa?',
    'Quais talhões estão cadastrados?',
    'Quanto tenho a receber?',
    'Qual foi meu faturamento neste mês?',
    'Compare este mês com o mês passado.',
    'Quais drones estão cadastrados?',
    'Onde fica uma propriedade cadastrada?',
    'Quantos foguetes espaciais temos na frota?'
  ];

  console.log('--- TESTANDO AS 9 PERGUNTAS DA FASE 9 ---');
  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const prompt = `Você é a MOUTRYX Intelligence, assistente aeroagrícola para pulverização por drones no Brasil.
Contexto: Hoje é ${temporal.todayStr} (${temporal.currentPeriodLabel}).
Pergunta: "${q}"
Responda em 1 ou 2 frases objetivas.`;

    try {
      const res = await ai.models.generateContent({
        model: 'gemini-3.7-flash',
        contents: prompt
      });
      console.log(`Q${i+1}: "${q}" -> RESPOSTA: "${res.text ? res.text.trim() : ''}"`);
    } catch (e: any) {
      console.error(`Q${i+1} erro:`, e?.message);
    }
  }
}

testQuestions().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
