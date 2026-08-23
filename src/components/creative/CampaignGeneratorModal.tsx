import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getAuthHeaders } from '../../context/AuthContext';
import {
  X,
  Sparkles,
  Megaphone,
  Layers,
  Target,
  Copy,
  Check,
  CheckCircle2,
  Share2,
  Download,
  Phone,
  Instagram,
  FileText,
  HelpCircle,
  TrendingUp,
  Zap,
  ArrowRight,
  RefreshCw,
} from 'lucide-react';
import { CreativeCampaign, CreativeObjective } from '../../types';

interface CampaignGeneratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCampaignCreated?: (campaign: CreativeCampaign) => void;
}

export const CampaignGeneratorModal: React.FC<CampaignGeneratorModalProps> = ({
  isOpen,
  onClose,
  onCampaignCreated,
}) => {
  const { brandKit, addCreativeCampaign, currentCompany } = useApp();

  const [title, setTitle] = useState('');
  const [objective, setObjective] = useState<CreativeObjective>('novos_clientes');
  const [service, setService] = useState('Pulverização e Dessecação');
  const [crop, setCrop] = useState('Soja');
  const [region, setRegion] = useState(brandKit.region || `${brandKit.city} - ${brandKit.state}`);
  const [offer, setOffer] = useState('');

  const [isGenerating, setIsGenerating] = useState(false);
  const [campaignResult, setCampaignResult] = useState<any>(null);
  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);

  if (!isOpen) return null;

  const handleGenerateCampaign = async () => {
    setIsGenerating(true);
    try {
      const resp = await fetch('/api/creative/campaign', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          title,
          objective,
          service,
          crop,
          region,
          offer,
          brandKit,
        }),
      });

      let data: any = {};
      const respContentType = resp.headers.get('content-type') || '';
      if (respContentType.includes('application/json')) {
        data = await resp.json();
      }
      if (data && data.success) {
        setCampaignResult(data.campaign);
      } else {
        throw new Error('Falha ao gerar campanha');
      }
    } catch (err) {
      console.error('Campaign error:', err);
      // Fallback
      setCampaignResult({
        title: title || `Campanha Safra - ${service} para ${crop}`,
        targetAudience: `Produtores rurais de ${crop} a partir de 300 ha na região de ${region}, gerentes operacionais de fazenda e consultores agronômicos.`,
        salesApproach: `Enfatizar a velocidade de aplicação imediata após as chuvas e o ganho líquido de sacas ao eliminar 100% do rastro do pulverizador terrestre.`,
        objectionHandling: `Se o produtor citar autopropelido: "O drone não amassa 1 única planta, entra no barro onde o trator atola e garante gotas finas com penetração total na saia da cultura."`,
        mainHeadline: `MAXIMIZE SUA COLHEITA DE ${crop.toUpperCase()} COM PULVERIZAÇÃO AEROAGRÍCOLA`,
        feedPostText: `🚀 Atenção produtores de ${crop} de ${region}!\n\nA frota da ${brandKit.tradeName} está com a agenda aberta para aplicações de ${service}.\n\n✅ Zero amassamento\n✅ Aplicação rápida e uniforme\n✅ Pilotos homologados ANAC e MAPA\n\n📲 Garanta sua data pelo WhatsApp: ${brandKit.whatsapp}`,
        storyHook: `Sabia que cada passada do trator pode custar até 4 sacas por hectare em soja amassada? Descubra como economizar com drones.`,
        whatsappPitch: `Olá amigo produtor! Aqui é da ${brandKit.tradeName}.\nEstamos estruturando os blocos de atendimento para a cultura de ${crop} na sua região.\nPodemos enviar uma simulação de economia e ganho de produtividade sem compromisso?`,
        variations: [
          { style: 'Mais Profissional', headline: 'TECNOLOGIA DE PONTA EM APLICAÇÃO AEROAGRÍCOLA', cta: 'FALE COM NOSSOS ESPECIALISTAS' },
          { style: 'Mais Comercial', headline: 'ELIMINE O AMASSAMENTO DA SUA LAVOURA HOJE MESMO', cta: 'SIMULE SUA ECONOMIA NO WHATSAPP' },
          { style: 'Mais Urgência', headline: 'JANELA ABERTA: ATENDIMENTO RÁPIDO PARA SUA SAFRA', cta: 'GARANTA SUA DATA ANTES QUE ESGOTE' },
        ],
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyText = (text: string, sectionKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(sectionKey);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleSaveCampaign = () => {
    if (!campaignResult) return;

    const saved = addCreativeCampaign({
      companyId: currentCompany.id,
      title: campaignResult.title || `Campanha ${service} - ${crop}`,
      objective,
      service,
      crop,
      region,
      targetAudience: campaignResult.targetAudience,
      salesApproach: campaignResult.salesApproach,
      objectionHandling: campaignResult.objectionHandling,
      mainHeadline: campaignResult.mainHeadline,
      feedPostText: campaignResult.feedPostText,
      storyHook: campaignResult.storyHook,
      whatsappPitch: campaignResult.whatsappPitch,
      variations: campaignResult.variations || [],
      assetIds: [],
      status: 'ativa',
    });

    setSavedSuccess(true);
    if (onCampaignCreated) onCampaignCreated(saved);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-5xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123C2A] text-white shadow-xs">
              <Megaphone className="h-5 w-5 text-[#D8C7A3]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-slate-900">Gerador de Campanha Completa</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-md">
                  Multi-Canal
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Gere estratégia, textos de alta conversão para Feed, Stories, WhatsApp e argumentos comerciais de venda.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-full p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {!campaignResult ? (
            /* Input Briefing Form */
            <div className="space-y-6 animate-fadeIn">
              <div className="rounded-2xl bg-emerald-50/60 p-4 border border-emerald-200 text-xs text-slate-700 leading-relaxed">
                💡 <strong>Como funciona a Campanha Completa?</strong> A IA da MOUTRYX estrutura um plano completo com público-alvo, ganchos de persuasão, quebra de objeções para sua equipe de vendas e textos prontos para publicar no Instagram e enviar aos produtores no WhatsApp.
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Nome da Campanha (Opcional)
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Ex: Campanha Dessecação de Soja Safra 2026"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:border-[#2F6B3F] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Objetivo Principal
                  </label>
                  <select
                    value={objective}
                    onChange={(e) => setObjective(e.target.value as any)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-[#2F6B3F] outline-none bg-white"
                  >
                    <option value="novos_clientes">Conseguir Novos Clientes</option>
                    <option value="divulgar_servico">Divulgar Serviço Específico</option>
                    <option value="mostrar_resultado">Mostrar Resultado & Ganho de Sacas</option>
                    <option value="divulgar_disponibilidade">Janela Imediata / Solo Molhado</option>
                    <option value="fortalecer_marca">Posicionamento Premium & CAAR</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Serviço em Foco
                  </label>
                  <select
                    value={service}
                    onChange={(e) => setService(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-[#2F6B3F] outline-none bg-white"
                  >
                    <option value="Pulverização e Dessecação">Pulverização e Dessecação</option>
                    <option value="Aplicação de Fungicida">Aplicação de Fungicida</option>
                    <option value="Aplicação de Inseticida">Aplicação de Inseticida</option>
                    <option value="Mapeamento Aéreo NDVI">Mapeamento Aéreo NDVI</option>
                    <option value="Semeadura / Adubação Foliar">Semeadura / Adubação Foliar</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Cultura Agrícola
                  </label>
                  <select
                    value={crop}
                    onChange={(e) => setCrop(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-semibold text-slate-800 focus:border-[#2F6B3F] outline-none bg-white"
                  >
                    <option value="Soja">Soja</option>
                    <option value="Milho">Milho</option>
                    <option value="Café">Café</option>
                    <option value="Algodão">Algodão</option>
                    <option value="Cana-de-açúcar">Cana-de-açúcar</option>
                    <option value="Pastagem">Pastagem</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Região de Atendimento
                  </label>
                  <input
                    type="text"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                    placeholder="Ex: Sorriso / MT"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:border-[#2F6B3F] outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Condição Especial / Oferta (Opcional)
                  </label>
                  <input
                    type="text"
                    value={offer}
                    onChange={(e) => setOffer(e.target.value)}
                    placeholder="Ex: Fechando acima de 500 ha ganhe taxa zero de deslocamento"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs text-slate-800 focus:border-[#2F6B3F] outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={handleGenerateCampaign}
                  disabled={isGenerating}
                  className="flex items-center gap-2 rounded-2xl bg-[#123C2A] hover:bg-[#2F6B3F] text-white px-8 py-3 text-sm font-black shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-50"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin text-[#D8C7A3]" /> Estruturando Campanha...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 text-[#D8C7A3]" /> Gerar Pacote de Campanha
                    </>
                  )}
                </button>
              </div>
            </div>
          ) : (
            /* Results View */
            <div className="space-y-6 animate-fadeIn">
              {/* Campaign Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 text-white p-5 rounded-2xl shadow-md">
                <div>
                  <span className="text-[10px] font-black uppercase tracking-wider text-[#D8C7A3] bg-white/10 px-2.5 py-0.5 rounded-md">
                    Campanha Estratégica
                  </span>
                  <h4 className="text-lg font-black text-white mt-1">{campaignResult.title}</h4>
                  <p className="text-xs text-slate-300">
                    {service} • {crop} • {region}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleSaveCampaign}
                    className="flex items-center gap-1.5 rounded-xl bg-[#2F6B3F] hover:bg-emerald-600 text-white px-4 py-2 text-xs font-bold shadow-xs transition-colors cursor-pointer"
                  >
                    {savedSuccess ? <CheckCircle2 className="h-4 w-4 text-emerald-200" /> : <Sparkles className="h-4 w-4 text-[#D8C7A3]" />}
                    {savedSuccess ? 'Salva em Campanhas!' : 'Salvar Campanha'}
                  </button>

                  <button
                    onClick={() => setCampaignResult(null)}
                    className="flex items-center gap-1 rounded-xl bg-white/10 hover:bg-white/20 text-white px-3 py-2 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Nova
                  </button>
                </div>
              </div>

              {/* Strategy & Sales Cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm space-y-2">
                  <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Target className="h-4 w-4 text-[#2F6B3F]" />
                    Público-Alvo Recomendado
                  </h5>
                  <p className="text-xs text-slate-700 leading-relaxed">{campaignResult.targetAudience}</p>
                </div>

                <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm space-y-2">
                  <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <TrendingUp className="h-4 w-4 text-[#2F6B3F]" />
                    Abordagem Comercial da Equipe
                  </h5>
                  <p className="text-xs text-slate-700 leading-relaxed">{campaignResult.salesApproach}</p>
                </div>
              </div>

              {/* Objection Handling */}
              <div className="rounded-2xl bg-amber-50/70 p-4 border border-amber-200 space-y-1.5">
                <h5 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                  <HelpCircle className="h-4 w-4 text-amber-700" />
                  Quebra de Objeções (Ex: Trator vs Drone)
                </h5>
                <p className="text-xs text-amber-950 leading-relaxed font-medium">{campaignResult.objectionHandling}</p>
              </div>

              {/* Copy Pack: Feed Post, Story Hook, WhatsApp */}
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                  Textos Prontos para Divulgação
                </h4>

                {/* 1. Feed Post */}
                <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Instagram className="h-4 w-4 text-pink-600" /> Texto Completo para Post de Feed
                    </span>
                    <button
                      onClick={() => handleCopyText(campaignResult.feedPostText, 'feed')}
                      className="flex items-center gap-1 text-[11px] font-bold text-[#2F6B3F] bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 cursor-pointer"
                    >
                      {copiedSection === 'feed' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedSection === 'feed' ? 'Copiado!' : 'Copiar Post'}
                    </button>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-800 whitespace-pre-line leading-relaxed border border-slate-100">
                    {campaignResult.feedPostText}
                  </div>
                </div>

                {/* 2. WhatsApp Direct Pitch */}
                <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Phone className="h-4 w-4 text-emerald-600" /> Mensagem Direta para Envio no WhatsApp
                    </span>
                    <button
                      onClick={() => handleCopyText(campaignResult.whatsappPitch, 'zap')}
                      className="flex items-center gap-1 text-[11px] font-bold text-[#2F6B3F] bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 cursor-pointer"
                    >
                      {copiedSection === 'zap' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedSection === 'zap' ? 'Copiado!' : 'Copiar Mensagem'}
                    </button>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 text-xs text-slate-800 whitespace-pre-line leading-relaxed border border-slate-100">
                    {campaignResult.whatsappPitch}
                  </div>
                </div>

                {/* 3. Story Hook */}
                <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                      <Zap className="h-4 w-4 text-amber-500" /> Gancho de Curiosidade para Stories e Vídeos
                    </span>
                    <button
                      onClick={() => handleCopyText(campaignResult.storyHook, 'story')}
                      className="flex items-center gap-1 text-[11px] font-bold text-[#2F6B3F] bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 cursor-pointer"
                    >
                      {copiedSection === 'story' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                      {copiedSection === 'story' ? 'Copiado!' : 'Copiar Gancho'}
                    </button>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-3 text-xs font-medium text-slate-800 leading-relaxed border border-slate-100">
                    "{campaignResult.storyHook}"
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
