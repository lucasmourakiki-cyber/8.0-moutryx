import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Megaphone,
  Plus,
  Target,
  FileText,
  Copy,
  Check,
  Trash2,
  Share2,
  HelpCircle,
  TrendingUp,
  Instagram,
  Phone,
  Zap,
} from 'lucide-react';
import { CreativeCampaign } from '../../types';

interface CampaignsListViewProps {
  onOpenCampaignGenerator: () => void;
}

export const CampaignsListView: React.FC<CampaignsListViewProps> = ({
  onOpenCampaignGenerator,
}) => {
  const { creativeCampaigns, deleteCreativeCampaign, brandKit } = useApp();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(creativeCampaigns[0]?.id || null);

  const handleCopyText = (text: string, idKey: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(idKey);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header Bar */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <Megaphone className="h-6 w-6 text-[#2F6B3F]" />
            Campanhas Estruturadas de Marketing
          </h2>
          <p className="text-xs text-slate-600 mt-1">
            Pacotes completos com público-alvo, ganchos de persuasão, quebra de objeções e cópias prontas para Feed, Stories e WhatsApp.
          </p>
        </div>

        <button
          onClick={onOpenCampaignGenerator}
          className="flex items-center gap-2 rounded-xl bg-[#123C2A] hover:bg-[#2F6B3F] text-white px-5 py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer self-start sm:self-auto"
        >
          <Plus className="h-4 w-4 text-[#D8C7A3]" />
          Nova Campanha Completa
        </button>
      </div>

      {/* Campaigns List */}
      <div className="space-y-6">
        {creativeCampaigns.map((camp) => (
          <div
            key={camp.id}
            className="rounded-3xl bg-white border border-slate-200 shadow-sm overflow-hidden transition-all"
          >
            {/* Campaign Summary Bar */}
            <div className="p-5 bg-slate-50/80 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#123C2A] text-white font-black text-sm shadow-xs shrink-0">
                  <Megaphone className="h-5 w-5 text-[#D8C7A3]" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-black text-slate-900">{camp.title}</h3>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-md">
                      {camp.crop}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {camp.service} • Região: {camp.region} • Criada em {new Date(camp.createdAt).toLocaleDateString('pt-BR')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setExpandedId(expandedId === camp.id ? null : camp.id)}
                  className="rounded-xl px-3.5 py-1.5 text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 cursor-pointer shadow-2xs"
                >
                  {expandedId === camp.id ? 'Recolher' : 'Ver Estratégia Completa'}
                </button>
                <button
                  onClick={() => deleteCreativeCampaign(camp.id)}
                  className="text-slate-400 hover:text-rose-600 p-2 rounded-lg transition-colors cursor-pointer"
                  title="Excluir campanha"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Campaign Content Details */}
            {expandedId === camp.id && (
              <div className="p-6 space-y-6 animate-fadeIn">
                {/* Headline Banner */}
                <div className="rounded-2xl p-4 text-white shadow-md bg-[#123C2A] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-bold text-[#D8C7A3] uppercase tracking-wider block">
                      Headline Principal da Campanha
                    </span>
                    <h4 className="text-sm sm:text-base font-black uppercase mt-0.5">{camp.mainHeadline}</h4>
                  </div>
                  <button
                    onClick={() => handleCopyText(camp.mainHeadline, `${camp.id}-headline`)}
                    className="flex items-center gap-1 text-xs font-bold text-[#123C2A] bg-[#D8C7A3] hover:bg-white px-3 py-1.5 rounded-lg transition-colors cursor-pointer shrink-0"
                  >
                    {copiedId === `${camp.id}-headline` ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                    {copiedId === `${camp.id}-headline` ? 'Copiada' : 'Copiar'}
                  </button>
                </div>

                {/* Strategy Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200 space-y-1.5">
                    <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Target className="h-4 w-4 text-[#2F6B3F]" />
                      Público-Alvo Estratégico
                    </h5>
                    <p className="text-xs text-slate-700 leading-relaxed">{camp.targetAudience}</p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200 space-y-1.5">
                    <h5 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <TrendingUp className="h-4 w-4 text-[#2F6B3F]" />
                      Abordagem Comercial Recomendada
                    </h5>
                    <p className="text-xs text-slate-700 leading-relaxed">{camp.salesApproach}</p>
                  </div>
                </div>

                {/* Objection Handling */}
                <div className="rounded-2xl bg-amber-50/70 p-4 border border-amber-200 space-y-1.5">
                  <h5 className="text-xs font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                    <HelpCircle className="h-4 w-4 text-amber-700" />
                    Como Responder Objeções (Argumentos de Fechamento)
                  </h5>
                  <p className="text-xs text-amber-950 leading-relaxed font-medium">{camp.objectionHandling}</p>
                </div>

                {/* Copies */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {/* Feed Post */}
                  <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                          <Instagram className="h-3.5 w-3.5 text-pink-500" /> Post de Feed
                        </span>
                        <button
                          onClick={() => handleCopyText(camp.feedPostText, `${camp.id}-feed`)}
                          className="text-[11px] font-bold text-[#2F6B3F] hover:underline cursor-pointer"
                        >
                          {copiedId === `${camp.id}-feed` ? 'Copiado!' : 'Copiar'}
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 whitespace-pre-line line-clamp-6 leading-relaxed">
                        {camp.feedPostText}
                      </p>
                    </div>
                  </div>

                  {/* WhatsApp Pitch */}
                  <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5 text-emerald-500" /> WhatsApp Direto
                        </span>
                        <button
                          onClick={() => handleCopyText(camp.whatsappPitch, `${camp.id}-zap`)}
                          className="text-[11px] font-bold text-[#2F6B3F] hover:underline cursor-pointer"
                        >
                          {copiedId === `${camp.id}-zap` ? 'Copiado!' : 'Copiar'}
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 whitespace-pre-line line-clamp-6 leading-relaxed">
                        {camp.whatsappPitch}
                      </p>
                    </div>
                  </div>

                  {/* Story Hook */}
                  <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-sm space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-slate-900 flex items-center gap-1">
                          <Zap className="h-3.5 w-3.5 text-amber-500" /> Gancho Stories
                        </span>
                        <button
                          onClick={() => handleCopyText(camp.storyHook, `${camp.id}-story`)}
                          className="text-[11px] font-bold text-[#2F6B3F] hover:underline cursor-pointer"
                        >
                          {copiedId === `${camp.id}-story` ? 'Copiado!' : 'Copiar'}
                        </button>
                      </div>
                      <p className="text-xs text-slate-700 leading-relaxed italic">
                        "{camp.storyHook}"
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

        {creativeCampaigns.length === 0 && (
          <div className="text-center py-16 border-2 border-dashed border-slate-200 rounded-3xl bg-white p-8">
            <Megaphone className="h-10 w-10 text-slate-300 mx-auto mb-3" />
            <h4 className="text-base font-bold text-slate-900">Nenhuma campanha cadastrada</h4>
            <p className="text-xs text-slate-500 mt-1 mb-4">
              Crie pacotes de marketing completos com IA para sua safra e alavanque seus contratos.
            </p>
            <button
              onClick={onOpenCampaignGenerator}
              className="inline-flex items-center gap-2 rounded-xl bg-[#123C2A] text-white px-5 py-2.5 text-xs font-bold hover:bg-[#2F6B3F] transition-colors cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Criar Primeira Campanha
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
