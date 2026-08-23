import { ReactivationMessageTemplate } from '../types';

export const REACTIVATION_TEMPLATES: ReactivationMessageTemplate[] = [
  {
    id: 'tpl-fungicida-safrinha',
    title: '🌾 Fungicida / Inseticida (Proteção & Baixeiro)',
    category: 'fungicida',
    recommendedSeason: 'V6 a R3 (Milho, Soja e Algodão)',
    suggestedTone: 'consultivo',
    description: 'Abordagem focada na proteção da lavoura e penetração do produto no baixeiro sem amassar plantas.',
    templateText: `Olá, {NOME_CONTATO}! Tudo bem? Aqui é o {NOME_RESPONSAVEL} da {NOME_EMPRESA}.

Estava revisando nosso histórico aqui na {NOME_FAZENDA} e percebi que já fazem aproximadamente {DIAS_SEM_SERVICO} dias desde nossa última operação.

Estamos organizando nossa programação de pulverização com drones para a região de {CIDADE} e queria verificar se vocês já estão planejando alguma aplicação de {CULTURA} para os próximos dias.

Como a aplicação por drone garante penetração no baixeiro com zero amassamento e sem compactação, separamos condições especiais para sua área.

Podemos verificar nossa disponibilidade e preparar uma condição para a sua lavoura?`,
  },
  {
    id: 'tpl-dessecacao-preplantio',
    title: '🌱 Dessecação & Pré-Plantio (Zero Amassamento)',
    category: 'dessecacao',
    recommendedSeason: 'Pré-Plantio / Fechamento de Safra',
    suggestedTone: 'comercial',
    description: 'Foca no benefício econômico de economizar sacas e evitar compactação no pré-plantio.',
    templateText: `Olá, {NOME_CONTATO}! Tudo bem? Aqui é o {NOME_RESPONSAVEL} da {NOME_EMPRESA}.

Estamos iniciando o planejamento de dessecação e manejo pré-plantio na região de {CIDADE}.

Lembrando que a dessecação com nossos drones de alta capacidade ({MODELO_DRONE_PRINCIPAL}) garante cobertura uniforme de ponta a ponta sem criar rastros no solo e sem compactar sua terra.

Como você já é nosso parceiro na {NOME_FAZENDA}, separei uma condição especial por hectare para blocos programados com antecedência para sua área de {CULTURA}.

Gostaria de receber uma simulação para a sua área?`,
  },
  {
    id: 'tpl-resgate-chuva',
    title: '🌧️ Plantão Pós-Chuva / Solo Encharcado',
    category: 'plantao_chuva',
    recommendedSeason: 'Período chuvoso / Janelas críticas de pragas',
    suggestedTone: 'urgencia',
    description: 'Oferta de prontidão imediata quando os pulverizadores terrestres não conseguem entrar devido ao barro.',
    templateText: `Olá, {NOME_CONTATO}! Tudo bem? {NOME_RESPONSAVEL} da {NOME_EMPRESA} por aqui.

Com as chuvas recentes na região de {CIDADE}, sabemos que o solo úmido costuma atrasar a entrada dos tratores e a janela biológica de controle na {NOME_FAZENDA} não pode esperar.

Nossa equipe está com drones mobilizados e prontos para operar mesmo com terra encharcada, com máxima precisão e segurança agronômica para a sua lavoura de {CULTURA}.

Se tiver algum talhão precisando de socorro urgente sem atolar máquinas, me avise por aqui que encaixamos na escala de hoje/amanhã!`,
  },
  {
    id: 'tpl-cliente-antigo',
    title: '🎯 Cliente Antigo / Retomada de Histórico',
    category: 'cliente_antigo',
    recommendedSeason: 'Abertura de safra / Retomada',
    suggestedTone: 'relacionamento',
    description: 'Relembra o histórico positivo de serviços prestados e convida para uma nova rodada.',
    templateText: `Olá, {NOME_CONTATO}! Tudo bem?

{NOME_RESPONSAVEL} da {NOME_EMPRESA}. Estava revisando nosso histórico de atendimentos e lembrei das aplicações que realizamos na {NOME_FAZENDA}.

Faz aproximadamente {DIAS_SEM_SERVICO} dias desde nosso último trabalho juntos. Estamos montando o cronograma de atendimento para {CIDADE} e gostaria de saber como está o planejamento para a safra atual de {CULTURA}.

Podemos alinhar uma visita técnica ou preparar uma proposta atualizada para sua área?`,
  },
  {
    id: 'tpl-cliente-alto-valor',
    title: '💰 Cliente de Alto Valor / Condição Exclusiva',
    category: 'alto_valor',
    recommendedSeason: 'Janelas de alto volume',
    suggestedTone: 'comercial',
    description: 'Tratamento VIP para produtores com grande metragem ou histórico financeiro relevante.',
    templateText: `Olá, {NOME_CONTATO}! Tudo bem?

Aqui é o {NOME_RESPONSAVEL}, diretor de operações da {NOME_EMPRESA}.

Como a {NOME_FAZENDA} é uma conta prioritária para nós na região de {CIDADE}, estamos abrindo uma tabela de pré-reserva com condições escalonadas de desconto por hectare e prioridade máxima de frota para talhões de {CULTURA}.

Gostaria de apresentar essa condição exclusiva antes de preenchermos toda a agenda da safra. Teríamos 5 minutos para conversar hoje?`,
  },
  {
    id: 'tpl-urgencia-janela',
    title: '🔥 Urgência Comercial / Vagas Limitadas na Região',
    category: 'urgencia',
    recommendedSeason: 'Pico de pragas / Janela apertada',
    suggestedTone: 'urgencia',
    description: 'Alerta sobre vagas limitadas na escala de voo para a semana.',
    templateText: `Olá, {NOME_CONTATO}! Tudo bem?

{NOME_RESPONSAVEL} da {NOME_EMPRESA} passando rapidamente.

Estamos com nossa equipe de drones finalizando a rota na região de {CIDADE} nesta semana. Como já estamos operando perto da {NOME_FAZENDA}, conseguimos isentar a taxa de deslocamento para aplicações de {CULTURA} se confirmarmos até amanhã.

Você teria alguma área necessitando de dessecação ou fungicida nos próximos dias? Restam apenas 2 encaixes na escala.`,
  },
  {
    id: 'tpl-orcamento-aberto',
    title: '📋 Orçamento Pendente / Retomada de Proposta',
    category: 'orcamento_aberto',
    recommendedSeason: 'Follow-up de propostas',
    suggestedTone: 'consultivo',
    description: 'Reativação de orçamentos enviados anteriormente que não chegaram a virar OS.',
    templateText: `Olá, {NOME_CONTATO}! Tudo bem? Aqui é o {NOME_RESPONSAVEL} da {NOME_EMPRESA}.

Estava revisando os planejamentos que conversamos para a {NOME_FAZENDA} e queria saber se você conseguiu avaliar a proposta de pulverização para sua área de {CULTURA}.

Ajustamos nossa frota para atender ainda mais rápido na região de {CIDADE}. Caso queira recalcular algum talhão ou ajustar o cronograma, estou à sua inteira disposição!`,
  },
  {
    id: 'tpl-primeiro-contato',
    title: '🆕 Primeiro Contato / Cadastro Sem OS',
    category: 'primeiro_contato',
    recommendedSeason: 'Prospecção ativa de cadastrados',
    suggestedTone: 'consultivo',
    description: 'Abordagem para produtores cadastrados que ainda não fecharam a primeira ordem de serviço.',
    templateText: `Olá, {NOME_CONTATO}! Tudo bem?

Aqui é o {NOME_RESPONSAVEL} da {NOME_EMPRESA}. Vi que você possui cadastro conosco referente à {NOME_FAZENDA} em {CIDADE}.

Gostaria de apresentar nossa tecnologia de pulverização agrícola por drones de alta capacidade ({MODELO_DRONE_PRINCIPAL}), com taxa variável, relatório de voo com mapa de cobertura e zero perda por amassamento na lavoura de {CULTURA}.

Podemos fazer uma demonstração ou simulação de custos para a sua propriedade?`,
  },
  {
    id: 'tpl-reativacao-geral',
    title: '🔄 Reativação de Produtor Inativo',
    category: 'reativacao',
    recommendedSeason: 'Qualquer momento',
    suggestedTone: 'relacionamento',
    description: 'Mensagem leve e cordial para reaquecer contato com clientes afastados.',
    templateText: `Olá, {NOME_CONTATO}! Como estão as coisas na {NOME_FAZENDA}?

Faz algum tempo que não conversamos desde nosso último contato. Aqui na {NOME_EMPRESA} expandimos nossa capacidade operacional e trouxemos novos equipamentos de ponta para atender {CIDADE}.

Gostaria de saber como está o ciclo atual da lavoura e se podemos apoiar nos próximos manejos de {CULTURA}.

Um abraço!`,
  },
  {
    id: 'tpl-personalizado-livre',
    title: '✍️ Contato Direto Personalizado',
    category: 'personalizado',
    recommendedSeason: 'Qualquer época',
    suggestedTone: 'relacionamento',
    description: 'Estrutura direta e flexível para mensagem rápida.',
    templateText: `Olá, {NOME_CONTATO}! Tudo bem? Aqui é o {NOME_RESPONSAVEL} da {NOME_EMPRESA}.

Estava verificando as demandas para a região de {CIDADE} e gostaria de saber se a {NOME_FAZENDA} está precisando de pulverização por drones para {CULTURA} nesta semana.

Fico à disposição para preparar um orçamento rápido com condições especiais!`,
  },
];
