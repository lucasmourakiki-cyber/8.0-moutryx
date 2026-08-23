import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  X,
  Copy,
  Download,
  Share2,
  Check,
  Smartphone,
  Instagram,
  Phone,
  Sparkles,
  Zap,
  Globe,
  Tag,
  MessageCircle,
  Maximize2,
  DollarSign,
  Award,
} from 'lucide-react';
import { CreativeAsset } from '../../types';
import { exportCreativeToCanvas } from '../../utils/creativeCanvasExporter';

interface CreativePreviewModalProps {
  asset: CreativeAsset | null;
  isOpen: boolean;
  onClose: () => void;
}

export const CreativePreviewModal: React.FC<CreativePreviewModalProps> = ({
  asset,
  isOpen,
  onClose,
}) => {
  const { brandKit } = useApp();
  const [activeTab, setActiveTab] = useState<'preview' | 'instagram' | 'whatsapp'>('preview');
  const [copiedCaption, setCopiedCaption] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen || !asset) return null;

  const handleCopyCaption = () => {
    const full = `${asset.caption}\n\n${asset.hashtags?.join(' ') || ''}`;
    navigator.clipboard.writeText(full);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2000);
  };

  const handleDownload = async () => {
    setIsExporting(true);
    try {
      const dataUrl = await exportCreativeToCanvas({
        imageUrl: asset.imageUrl,
        headline: asset.headline,
        subtitle: asset.subtitle,
        cta: asset.cta,
        badgeText: asset.badgeText || asset.crop,
        format: asset.format,
        brandKit,
        overlaySettings: asset.overlaySettings || {
          showLogo: true,
          showHeadline: true,
          showSubtitle: true,
          showCta: true,
          showContact: true,
          showBadges: true,
          theme: 'bold_banner',
          textColor: '#FFFFFF',
          accentColor: brandKit.accentColor || '#D8C7A3',
          position: 'bottom',
          fontSizeScale: 'md',
          overlayOpacity: 85,
        },
      });

      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `moutryx-hd-${asset.crop.toLowerCase()}-${asset.format}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Download error:', err);
      const link = document.createElement('a');
      link.href = asset.imageUrl;
      link.download = `moutryx-${asset.crop.toLowerCase()}-${asset.format}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareWhatsApp = () => {
    const message = `*${asset.headline}*\n${asset.subtitle}\n\n${asset.caption}\n\n📲 Contato: ${brandKit.whatsapp}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123C2A] text-white shadow-xs">
              <Sparkles className="h-5 w-5 text-[#D8C7A3]" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900">{asset.title}</h3>
              <p className="text-xs text-slate-500">
                {asset.crop} • {asset.service} • {asset.format.replace('_', ' ')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex bg-slate-200/70 p-0.5 rounded-xl text-xs font-bold">
              <button
                onClick={() => setActiveTab('preview')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                  activeTab === 'preview' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                Arte Pura
              </button>
              <button
                onClick={() => setActiveTab('instagram')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                  activeTab === 'instagram' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Instagram className="h-3.5 w-3.5 text-pink-500" /> Instagram
              </button>
              <button
                onClick={() => setActiveTab('whatsapp')}
                className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                  activeTab === 'whatsapp' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <Phone className="h-3.5 w-3.5 text-emerald-500" /> WhatsApp
              </button>
            </div>

            <button
              onClick={onClose}
              className="rounded-full p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer ml-2"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            {/* Visual Canvas Simulator */}
            <div className="md:col-span-6 flex flex-col items-center justify-center">
              {activeTab === 'preview' && (
                <div className="relative w-full max-w-[380px] rounded-2xl overflow-hidden shadow-2xl bg-slate-950 border border-slate-800">
                  <img src={asset.imageUrl} alt={asset.title} className="w-full h-auto object-cover" />

                  {/* Overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-transparent to-slate-950/40 pointer-events-none" />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span
                      className="px-2 py-0.5 rounded text-[9px] font-black uppercase"
                      style={{ backgroundColor: brandKit.accentColor, color: brandKit.primaryColor }}
                    >
                      {asset.crop}
                    </span>
                    <span className="text-[10px] font-bold text-white bg-slate-900/80 px-2 py-0.5 rounded backdrop-blur-xs">
                      {brandKit.tradeName}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 right-3 space-y-2">
                    <h4 className="text-sm font-black text-white leading-tight uppercase drop-shadow-md">
                      {asset.headline}
                    </h4>
                    <p className="text-[11px] text-slate-200 line-clamp-2">{asset.subtitle}</p>

                    <div
                      className="rounded-lg p-2 flex items-center justify-between text-[10px] font-bold text-white shadow-xs"
                      style={{ backgroundColor: `${brandKit.primaryColor}EE` }}
                    >
                      <span>WhatsApp: {brandKit.whatsapp}</span>
                      <span>{brandKit.instagram}</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'instagram' && (
                <div className="w-full max-w-[360px] rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden text-xs">
                  {/* Insta Header */}
                  <div className="p-3 flex items-center justify-between border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div
                        className="h-7 w-7 rounded-full flex items-center justify-center font-bold text-white text-[10px]"
                        style={{ backgroundColor: brandKit.primaryColor }}
                      >
                        {brandKit.tradeName.substring(0, 2).toUpperCase()}
                      </div>
                      <span className="font-bold text-slate-900">{brandKit.instagram.replace('@', '')}</span>
                    </div>
                    <span className="text-slate-400 font-bold">•••</span>
                  </div>

                  {/* Insta Photo */}
                  <div className="aspect-square bg-slate-950 overflow-hidden">
                    <img src={asset.imageUrl} alt="Post" className="w-full h-full object-cover" />
                  </div>

                  {/* Insta Caption Preview */}
                  <div className="p-3 space-y-2">
                    <div className="flex items-center justify-between text-slate-700">
                      <div className="flex items-center gap-3">
                        <span className="font-bold">❤️ Curtir</span>
                        <span className="font-bold">💬 Comentar</span>
                        <span className="font-bold">↗️ Enviar</span>
                      </div>
                    </div>
                    <p className="text-[11px] text-slate-700 line-clamp-3">
                      <strong>{brandKit.instagram.replace('@', '')}</strong> {asset.caption}
                    </p>
                  </div>
                </div>
              )}

              {activeTab === 'whatsapp' && (
                <div className="w-full max-w-[360px] rounded-2xl bg-[#EFEAE2] p-4 shadow-xl border border-slate-300 space-y-2">
                  <div className="bg-white rounded-xl p-2.5 shadow-xs space-y-2 max-w-[90%]">
                    <img src={asset.imageUrl} alt="Zap" className="w-full rounded-lg object-cover aspect-video" />
                    <p className="text-xs font-bold text-slate-900">{asset.headline}</p>
                    <p className="text-[11px] text-slate-700 whitespace-pre-line">{asset.caption}</p>
                    <span className="text-[9px] text-slate-400 block text-right">10:45 ✓✓</span>
                  </div>
                </div>
              )}
            </div>

            {/* Right Details & Export Actions */}
            <div className="md:col-span-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="rounded-2xl bg-slate-50 p-4 border border-slate-200 space-y-2">
                  <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Legenda da Publicação
                  </h4>
                  <div className="rounded-xl bg-white p-3 border border-slate-200 text-xs text-slate-700 whitespace-pre-line leading-relaxed max-h-48 overflow-y-auto">
                    {asset.caption}
                    {'\n\n'}
                    <span className="text-blue-600 font-medium">{asset.hashtags?.join(' ')}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="block text-slate-400 font-bold uppercase text-[10px]">Cultura</span>
                    <span className="font-bold text-slate-800">{asset.crop}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="block text-slate-400 font-bold uppercase text-[10px]">Serviço</span>
                    <span className="font-bold text-slate-800">{asset.service}</span>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-4 border-t border-slate-100">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={handleCopyCaption}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-[#123C2A] hover:bg-[#2F6B3F] text-white py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer"
                  >
                    {copiedCaption ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                    {copiedCaption ? 'Legenda Copiada!' : 'Copiar Legenda'}
                  </button>

                  <button
                    onClick={handleDownload}
                    disabled={isExporting}
                    className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
                  >
                    <Download className="h-4 w-4" />
                    {isExporting ? 'Renderizando HD...' : 'Baixar Imagem HD (PNG)'}
                  </button>
                </div>

                <button
                  onClick={handleShareWhatsApp}
                  className="w-full flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer"
                >
                  <Share2 className="h-4 w-4" /> Compartilhar no WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
