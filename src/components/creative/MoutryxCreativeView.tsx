import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Plus,
  Palette,
  Megaphone,
  Layers,
  Image as ImageIcon,
  TrendingUp,
  Camera,
  Wand2,
  Share2,
  CheckCircle2,
  Eye,
  Sliders,
  Award,
} from 'lucide-react';
import { CreativeLibraryView } from './CreativeLibraryView';
import { BrandKitView } from './BrandKitView';
import { CampaignsListView } from './CampaignsListView';
import { NewCreativeModal } from './NewCreativeModal';
import { CampaignGeneratorModal } from './CampaignGeneratorModal';
import { CreativePreviewModal } from './CreativePreviewModal';
import { CreativeAsset, CreativeCampaign } from '../../types';

export const MoutryxCreativeView: React.FC = () => {
  const { creativeAssets, creativeCampaigns, brandKit } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'library' | 'campaigns' | 'brandkit'>('library');
  const [isNewCreativeOpen, setIsNewCreativeOpen] = useState(false);
  const [isCampaignGeneratorOpen, setIsCampaignGeneratorOpen] = useState(false);
  const [previewAsset, setPreviewAsset] = useState<CreativeAsset | null>(null);

  const totalAssets = creativeAssets.length;
  const totalCampaigns = creativeCampaigns.length;
  const totalPhotos = brandKit.referenceImages?.length || 0;
  const favoriteCount = creativeAssets.filter((a) => a.isFavorite).length;

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl bg-gradient-to-br from-[#123C2A] via-[#1a4a35] to-[#0d2a1d] text-white p-6 sm:p-8 shadow-xl border border-emerald-800/40 overflow-hidden">
        {/* Background Subtle Tech Rings */}
        <div className="absolute right-0 top-0 -mr-16 -mt-16 h-80 w-80 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute right-20 bottom-0 h-40 w-40 rounded-full bg-[#D8C7A3]/10 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-bold text-[#D8C7A3] tracking-wide uppercase">
              <Sparkles className="h-3.5 w-3.5" /> MOUTRYX CREATIVE • MARKETING DE PRECISÃO
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Transforme seu trabalho no campo em conteúdo profissional para vender mais.
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Crie peças publicitárias de alto impacto para Instagram, Stories, WhatsApp e Anúncios usando automaticamente os dados e a identidade visual da <strong>{brandKit.tradeName}</strong>.
            </p>
          </div>

          {/* Direct CTA Buttons */}
          <div className="flex flex-wrap sm:flex-nowrap items-center gap-3 shrink-0">
            <button
              onClick={() => setIsNewCreativeOpen(true)}
              className="flex items-center gap-2 rounded-2xl bg-[#D8C7A3] hover:bg-white text-[#123C2A] px-5 py-3 text-xs font-black shadow-lg hover:shadow-xl transition-all cursor-pointer"
            >
              <Wand2 className="h-4 w-4 text-[#123C2A]" />
              Criar Nova Arte
            </button>

            <button
              onClick={() => setIsCampaignGeneratorOpen(true)}
              className="flex items-center gap-2 rounded-2xl bg-white/15 hover:bg-white/25 text-white border border-white/20 px-5 py-3 text-xs font-bold shadow-md transition-all cursor-pointer backdrop-blur-sm"
            >
              <Megaphone className="h-4 w-4 text-[#D8C7A3]" />
              Criar Campanha
            </button>
          </div>
        </div>

        {/* Quick Stats Grid Inside Hero */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-6 mt-6 border-t border-white/10">
          <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
            <span className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">Criativos Prontos</span>
            <div className="text-xl font-black text-white mt-0.5">{totalAssets}</div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
            <span className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">Campanhas Ativas</span>
            <div className="text-xl font-black text-[#D8C7A3] mt-0.5">{totalCampaigns}</div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
            <span className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">Fotos do Equipamento</span>
            <div className="text-xl font-black text-white mt-0.5">{totalPhotos}</div>
          </div>

          <div className="p-3 rounded-2xl bg-white/5 backdrop-blur-sm border border-white/10">
            <span className="text-[10px] uppercase font-bold text-slate-300 tracking-wider">Identidade da Marca</span>
            <div className="text-xs font-bold text-emerald-400 mt-1 flex items-center gap-1">
              <CheckCircle2 className="h-3.5 w-3.5" /> 100% Configurada
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center justify-between border-b border-slate-200 pb-1">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-thin">
          <button
            onClick={() => setActiveSubTab('library')}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'library'
                ? 'border-[#2F6B3F] text-[#123C2A] font-black'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <ImageIcon className="h-4 w-4" /> Meus Criativos ({totalAssets})
          </button>

          <button
            onClick={() => setActiveSubTab('campaigns')}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'campaigns'
                ? 'border-[#2F6B3F] text-[#123C2A] font-black'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Megaphone className="h-4 w-4" /> Campanhas de Venda ({totalCampaigns})
          </button>

          <button
            onClick={() => setActiveSubTab('brandkit')}
            className={`flex items-center gap-2 px-5 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
              activeSubTab === 'brandkit'
                ? 'border-[#2F6B3F] text-[#123C2A] font-black'
                : 'border-transparent text-slate-500 hover:text-slate-900'
            }`}
          >
            <Palette className="h-4 w-4" /> Minha Identidade Visual (Brand Kit)
          </button>
        </div>
      </div>

      {/* Sub-Tab Contents */}
      {activeSubTab === 'library' && (
        <CreativeLibraryView
          onOpenCreateModal={() => setIsNewCreativeOpen(true)}
          onPreviewAsset={(asset) => setPreviewAsset(asset)}
        />
      )}

      {activeSubTab === 'campaigns' && (
        <CampaignsListView onOpenCampaignGenerator={() => setIsCampaignGeneratorOpen(true)} />
      )}

      {activeSubTab === 'brandkit' && <BrandKitView />}

      {/* Generation Wizard Modal */}
      <NewCreativeModal
        isOpen={isNewCreativeOpen}
        onClose={() => setIsNewCreativeOpen(false)}
        onAssetCreated={() => {
          setActiveSubTab('library');
        }}
      />

      {/* Campaign Generator Modal */}
      <CampaignGeneratorModal
        isOpen={isCampaignGeneratorOpen}
        onClose={() => setIsCampaignGeneratorOpen(false)}
        onCampaignCreated={() => {
          setActiveSubTab('campaigns');
        }}
      />

      {/* Fullscreen Preview Modal */}
      <CreativePreviewModal
        isOpen={!!previewAsset}
        asset={previewAsset}
        onClose={() => setPreviewAsset(null)}
      />
    </div>
  );
};
