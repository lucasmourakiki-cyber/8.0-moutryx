import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Search,
  Filter,
  Sparkles,
  Download,
  Copy,
  Share2,
  Trash2,
  Copy as DuplicateIcon,
  Star,
  StarOff,
  Eye,
  Plus,
  Layers,
  Image as ImageIcon,
  Check,
  Smartphone,
  Instagram,
  Phone,
  Tag,
  Zap,
} from 'lucide-react';
import { CreativeAsset, CreativeFormat } from '../../types';

interface CreativeLibraryViewProps {
  onOpenCreateModal: () => void;
  onPreviewAsset: (asset: CreativeAsset) => void;
}

export const CreativeLibraryView: React.FC<CreativeLibraryViewProps> = ({
  onOpenCreateModal,
  onPreviewAsset,
}) => {
  const {
    creativeAssets,
    deleteCreativeAsset,
    toggleFavoriteCreative,
    duplicateCreativeAsset,
    brandKit,
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFormat, setSelectedFormat] = useState<string>('all');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredAssets = creativeAssets.filter((asset) => {
    if (onlyFavorites && !asset.isFavorite) return false;
    if (selectedFormat !== 'all' && asset.format !== selectedFormat) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = asset.title.toLowerCase().includes(q);
      const matchCrop = asset.crop.toLowerCase().includes(q);
      const matchService = asset.service.toLowerCase().includes(q);
      const matchRegion = asset.region?.toLowerCase().includes(q);
      const matchHeadline = asset.headline.toLowerCase().includes(q);
      if (!matchTitle && !matchCrop && !matchService && !matchRegion && !matchHeadline) {
        return false;
      }
    }
    return true;
  });

  const handleCopyCaption = (asset: CreativeAsset) => {
    const fullText = `${asset.caption}\n\n${asset.hashtags?.join(' ') || ''}`;
    navigator.clipboard.writeText(fullText);
    setCopiedId(asset.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleDownload = (asset: CreativeAsset) => {
    const link = document.createElement('a');
    link.href = asset.imageUrl;
    link.download = `moutryx-${asset.crop.toLowerCase()}-${asset.format}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleShareWhatsApp = (asset: CreativeAsset) => {
    const message = `*${asset.headline}*\n${asset.subtitle}\n\n${asset.caption}\n\n📲 Contato: ${brandKit.whatsapp}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Controls Bar */}
      <div className="rounded-2xl bg-white p-5 shadow-sm border border-slate-200 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por cultura, serviço, região ou frase..."
              className="w-full pl-10 rounded-xl border border-slate-200 py-2.5 text-xs text-slate-800 focus:border-[#2F6B3F] outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setOnlyFavorites(!onlyFavorites)}
              className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-colors cursor-pointer border ${
                onlyFavorites
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${onlyFavorites ? 'fill-amber-500 text-amber-500' : 'text-slate-400'}`} />
              Favoritos
            </button>

            <button
              onClick={onOpenCreateModal}
              className="flex items-center gap-2 rounded-xl bg-[#123C2A] hover:bg-[#2F6B3F] text-white px-5 py-2.5 text-xs font-black shadow-sm transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Nova Arte
            </button>
          </div>
        </div>

        {/* Format Filter Badges */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {[
            { id: 'all', label: 'Todos os Formatos' },
            { id: 'post_instagram', label: 'Post Feed' },
            { id: 'story_instagram', label: 'Stories' },
            { id: 'feed_vertical', label: 'Feed Vertical' },
            { id: 'anuncio', label: 'Anúncios' },
            { id: 'whatsapp', label: 'WhatsApp' },
            { id: 'capa_reels', label: 'Capas Reels' },
          ].map((fmt) => (
            <button
              key={fmt.id}
              onClick={() => setSelectedFormat(fmt.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                selectedFormat === fmt.id
                  ? 'bg-[#2F6B3F] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {fmt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Creative Assets */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredAssets.map((asset) => (
          <div
            key={asset.id}
            className="group rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
          >
            {/* Visual Canvas Thumbnail */}
            <div className="relative aspect-square w-full bg-slate-950 overflow-hidden">
              <img
                src={asset.thumbnailUrl || asset.imageUrl}
                alt={asset.title}
                className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
              />

              {/* Gradient Scrim */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/40 pointer-events-none" />

              {/* Top Badges */}
              <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                <span className="text-[10px] font-black uppercase tracking-wider bg-slate-900/80 backdrop-blur-md text-[#D8C7A3] px-2 py-0.5 rounded-md border border-white/10">
                  {asset.crop}
                </span>

                <button
                  onClick={() => toggleFavoriteCreative(asset.id)}
                  className="rounded-full bg-slate-900/80 backdrop-blur-md p-1.5 text-white hover:text-amber-400 transition-colors cursor-pointer"
                  title="Favoritar"
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      asset.isFavorite ? 'fill-amber-400 text-amber-400' : 'text-slate-300'
                    }`}
                  />
                </button>
              </div>

              {/* Headline on Image */}
              <div className="absolute bottom-3 left-3 right-3 space-y-1">
                <h4 className="text-xs font-black text-white line-clamp-2 leading-tight uppercase drop-shadow-md">
                  {asset.headline}
                </h4>
                <div className="flex items-center justify-between text-[10px] text-slate-300">
                  <span>{asset.service}</span>
                  <span className="font-semibold text-[#D8C7A3]">{brandKit.tradeName}</span>
                </div>
              </div>
            </div>

            {/* Content & Actions */}
            <div className="p-4 space-y-3 flex-1 flex flex-col justify-between bg-white">
              <div>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1">
                  <span className="uppercase font-bold tracking-wider text-[#2F6B3F]">
                    {asset.format.replace('_', ' ')}
                  </span>
                  <span>{new Date(asset.createdAt).toLocaleDateString('pt-BR')}</span>
                </div>
                <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                  {asset.subtitle || asset.caption}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 space-y-2">
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => onPreviewAsset(asset)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 text-[11px] font-bold transition-colors cursor-pointer"
                    title="Visualizar Detalhes"
                  >
                    <Eye className="h-3.5 w-3.5" /> Ver
                  </button>

                  <button
                    onClick={() => handleCopyCaption(asset)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 text-[11px] font-bold transition-colors cursor-pointer"
                    title="Copiar Legenda"
                  >
                    {copiedId === asset.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    {copiedId === asset.id ? 'Copiada' : 'Legenda'}
                  </button>

                  <button
                    onClick={() => handleDownload(asset)}
                    className="flex items-center justify-center gap-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 py-1.5 text-[11px] font-bold transition-colors cursor-pointer"
                    title="Baixar PNG"
                  >
                    <Download className="h-3.5 w-3.5" /> Baixar
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    onClick={() => handleShareWhatsApp(asset)}
                    className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 hover:text-emerald-700 cursor-pointer"
                  >
                    <Share2 className="h-3 w-3" /> WhatsApp
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => duplicateCreativeAsset(asset.id)}
                      className="text-slate-400 hover:text-slate-600 p-1 rounded-md transition-colors cursor-pointer"
                      title="Duplicar"
                    >
                      <DuplicateIcon className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => deleteCreativeAsset(asset.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors cursor-pointer"
                      title="Excluir"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}

        {filteredAssets.length === 0 && (
          <div className="col-span-full text-center py-16 border-2 border-dashed border-slate-200 rounded-3xl bg-white p-8">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#2F6B3F] mb-4">
              <Sparkles className="h-8 w-8 text-[#2F6B3F]" />
            </div>
            <h4 className="text-base font-bold text-slate-900">Nenhum criativo encontrado</h4>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1 mb-6">
              Comece agora criando uma peça de alta conversão para seus serviços de pulverização com drones.
            </p>
            <button
              onClick={onOpenCreateModal}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#123C2A] hover:bg-[#2F6B3F] text-white px-6 py-3 text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Criar Minha Primeira Arte
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
