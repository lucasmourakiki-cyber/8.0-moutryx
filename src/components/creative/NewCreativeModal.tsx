import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { getAuthHeaders } from '../../context/AuthContext';
import {
  X,
  Sparkles,
  Layers,
  Target,
  FileText,
  Camera,
  Wand2,
  RefreshCw,
  Copy,
  Download,
  Share2,
  Check,
  CheckCircle2,
  Smartphone,
  Instagram,
  Phone,
  ArrowRight,
  ArrowLeft,
  Sliders,
  ShieldCheck,
  Zap,
  Award,
  AlertTriangle,
  Upload,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
  Compass,
} from 'lucide-react';
import {
  CreativeFormat,
  CreativeObjective,
  CreativeStyleTone,
  CreativeAsset,
  CreativeVisualConcept,
  QualityScoreBreakdown,
  CreativeOverlaySettings,
} from '../../types';
import { exportCreativeToCanvas } from '../../utils/creativeCanvasExporter';

interface NewCreativeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAssetCreated?: (asset: CreativeAsset) => void;
  initialFormat?: CreativeFormat;
  initialObjective?: CreativeObjective;
}

export const NewCreativeModal: React.FC<NewCreativeModalProps> = ({
  isOpen,
  onClose,
  onAssetCreated,
  initialFormat = 'post_instagram',
  initialObjective = 'novos_clientes',
}) => {
  const { brandKit, addCreativeAsset, drones, currentCompany } = useApp();

  // Primary User Briefing ("O que você quer divulgar?")
  const [briefingPrompt, setBriefingPrompt] = useState('');
  const [format, setFormat] = useState<CreativeFormat>(initialFormat);
  const [objective, setObjective] = useState<CreativeObjective>(initialObjective);

  // Optional Advanced Tuning
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [service, setService] = useState('Pulverização e Dessecação');
  const [crop, setCrop] = useState('Soja');
  const [region, setRegion] = useState(brandKit.region || `${brandKit.city} - ${brandKit.state}`);
  const [offer, setOffer] = useState('');
  const [styleTone, setStyleTone] = useState<CreativeStyleTone>('comercial');
  const [droneModel, setDroneModel] = useState<string>(drones[0]?.model || 'DJI Agras T50');
  const [useRealDrone, setUseRealDrone] = useState(false);
  const [selectedDronePhoto, setSelectedDronePhoto] = useState<string>('');

  // Generation & Art Director States
  const [isGenerating, setIsGenerating] = useState(false);
  const [generationPhase, setGenerationPhase] = useState('Diretor de Arte IA interpretando briefing...');
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [concepts, setConcepts] = useState<CreativeVisualConcept[]>([]);
  const [activeConceptIndex, setActiveConceptIndex] = useState(0);

  // Generated Creative Result in Studio
  const [generatedResult, setGeneratedResult] = useState<{
    imageUrl: string;
    headline: string;
    subtitle: string;
    cta: string;
    caption: string;
    hashtags: string[];
    leadTarget: string;
    badgeText: string;
    conceptTitle?: string;
    qualityScore?: number;
    qualityBreakdown?: QualityScoreBreakdown;
  } | null>(null);

  // Editor Dynamic Text Overrides
  const [headline, setHeadline] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [cta, setCta] = useState('SOLICITE SEU ORÇAMENTO NO WHATSAPP');
  const [badgeText, setBadgeText] = useState('AGRO DE ALTA PRECISÃO');
  const [viewMode, setViewMode] = useState<'composite' | 'pure_photo'>('composite');
  const [isRegeneratingPhoto, setIsRegeneratingPhoto] = useState(false);

  // Compositor Controls
  const [overlaySettings, setOverlaySettings] = useState<CreativeOverlaySettings>({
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
  });

  const [copiedCaption, setCopiedCaption] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isExportingCanvas, setIsExportingCanvas] = useState(false);

  if (!isOpen) return null;

  const FORMAT_OPTIONS: { id: CreativeFormat; label: string; icon: string; ratio: string; desc: string }[] = [
    { id: 'story_instagram', label: 'Story', icon: '📱', ratio: '9:16', desc: 'Vertical para Stories e WhatsApp Status' },
    { id: 'post_instagram', label: 'Feed Quadrado', icon: '📷', ratio: '1:1', desc: 'Feed Instagram e LinkedIn' },
    { id: 'feed_vertical', label: 'Feed Retrato', icon: '📐', ratio: '4:5', desc: 'Mais espaço no feed vertical' },
    { id: 'whatsapp', label: 'WhatsApp', icon: '💬', ratio: '1:1', desc: 'Card para disparo 1-a-1 e grupos' },
    { id: 'anuncio', label: 'Anúncio Ads', icon: '🚀', ratio: '1:1', desc: 'Focado em conversão e cliques' },
    { id: 'capa_reels', label: 'Capa Reels', icon: '🎬', ratio: '9:16', desc: 'Capa com título de alto impacto' },
  ];

  const OBJECTIVE_OPTIONS: { id: CreativeObjective; label: string; icon: string; desc: string }[] = [
    { id: 'novos_clientes', label: 'Conseguir Novos Clientes', icon: '🎯', desc: 'Atrair fazendas e consultores que ainda não contratam' },
    { id: 'divulgar_servico', label: 'Divulgar Serviço Específico', icon: '🧪', desc: 'Fungicida, dessecação, adubo foliar ou biológicos' },
    { id: 'mostrar_equipamento', label: 'Mostrar Frota & Tecnologia', icon: '🚁', desc: 'Drones de alta capacidade (T50, T40, T100, XAG)' },
    { id: 'mostrar_resultado', label: 'Mostrar Resultado & Economia', icon: '💰', desc: 'Foco no ganho de sacas e fim do amassamento' },
    { id: 'divulgar_disponibilidade', label: 'Janela Rápida Pós-Chuva', icon: '⚡', desc: 'Urgência quando o solo está encharcado' },
    { id: 'fortalecer_marca', label: 'Fortalecer a Marca', icon: '🏆', desc: 'Posicionamento premium e certificações CAAR/MAPA' },
  ];

  const SERVICE_OPTIONS = [
    'Pulverização e Dessecação',
    'Aplicação de Fungicida',
    'Aplicação de Inseticida',
    'Aplicação de Adubo Foliar / Micronutrientes',
    'Aplicação de Defensivos Biológicos',
    'Mapeamento Aéreo & NDVI',
    'Semeadura e Lançamento de Sementes',
    'Maturação de Lavouras',
    'Controle de Plantas Daninhas',
  ];

  const CROP_OPTIONS = [
    'Soja',
    'Milho',
    'Café',
    'Algodão',
    'Cana-de-açúcar',
    'Trigo',
    'Feijão',
    'Arroz',
    'Citrus / Laranja',
    'Pastagem',
    'Eucalipto / Silvicultura',
  ];

  // Primary Action: Execute AI Art Director Workflow
  const handleStartCreation = async () => {
    setIsGenerating(true);
    setGenerationError(null);
    setGenerationPhase('Diretor de Arte IA interpretando briefing comercial...');

    try {
      setTimeout(() => {
        setGenerationPhase('Definindo iluminação natural, enquadramento óptico e espaço negativo...');
      }, 1200);

      setTimeout(() => {
        setGenerationPhase('Compondo fotografia publicitária original por IA...');
      }, 2500);

      // Step 1: Request 3 autonomous visual concepts from AI Art Director
      const conceptsUrl = '/api/creative/concepts';
      console.log('[MOUTRYX CREATIVE] URL:', conceptsUrl);
      const conceptsResp = await fetch(conceptsUrl, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          briefingPrompt: briefingPrompt || `Quero divulgar ${service} de ${crop} em ${region} com foco em ${objective}`,
          format,
          objective,
          service,
          crop,
          region,
          offer,
          styleTone,
          droneModel,
          brandKit,
        }),
      });

      console.log('[MOUTRYX CREATIVE] STATUS:', conceptsResp.status);
      console.log('[MOUTRYX CREATIVE] CONTENT-TYPE:', conceptsResp.headers.get('content-type'));

      let rawConcepts: CreativeVisualConcept[] = [];
      const conceptsContentType = conceptsResp.headers.get('content-type') || '';
      if (conceptsContentType.includes('application/json')) {
        const conceptsData = await conceptsResp.json();
        rawConcepts = conceptsData.concepts || [];
      } else {
        const errorHtml = await conceptsResp.text();
        console.error('Server returned non-JSON response from /api/creative/concepts:', errorHtml.substring(0, 200));
        throw new Error('Não foi possível conectar ao servidor de inteligência artificial. Tente novamente.');
      }

      if (!rawConcepts || rawConcepts.length === 0) {
        throw new Error('Não foi possível gerar esta criação. Tente novamente.');
      }

      setConcepts(rawConcepts);
      setActiveConceptIndex(0);

      // Step 2: Render the photographic image for Concept 1
      const firstConcept = rawConcepts[0];
      setGenerationPhase(`Renderizando fotografia original 4K (${firstConcept.conceptTitle || 'Conceito 1'})...`);

      const generateUrl = '/api/creative/generate';
      console.log('[MOUTRYX CREATIVE] URL:', generateUrl);
      const imgResp = await fetch(generateUrl, {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          format,
          objective,
          service,
          crop,
          region,
          briefingPrompt: briefingPrompt || `Divulgação de ${service} em ${crop} para ${objective}`,
          conceptPrompt: firstConcept.imagePrompt,
          conceptTitle: firstConcept.conceptTitle,
          headline: firstConcept.headline,
          subtitle: firstConcept.subtitle,
          cta: firstConcept.cta,
          offer,
          styleTone,
          brandKit,
          droneModel,
          sourcePhoto: useRealDrone ? selectedDronePhoto : undefined,
        }),
      });

      console.log('[MOUTRYX CREATIVE] STATUS:', imgResp.status);
      console.log('[MOUTRYX CREATIVE] CONTENT-TYPE:', imgResp.headers.get('content-type'));

      let imgData: any = {};
      const imgContentType = imgResp.headers.get('content-type') || '';
      if (imgContentType.includes('application/json')) {
        imgData = await imgResp.json();
      } else {
        const textResp = await imgResp.text();
        console.error('Server returned non-JSON response from /api/creative/generate:', textResp.substring(0, 200));
        throw new Error('Não foi possível gerar a fotografia no momento. Tente novamente.');
      }

      if (!imgResp.ok || !imgData.success || !imgData.imageUrl) {
        throw new Error(imgData.error || 'Não foi possível gerar esta criação. Tente novamente.');
      }

      setGeneratedResult({
        imageUrl: imgData.imageUrl,
        headline: firstConcept.headline,
        subtitle: firstConcept.subtitle,
        cta: firstConcept.cta,
        caption: firstConcept.caption,
        hashtags: firstConcept.hashtags,
        leadTarget: `Produtores de ${crop} em ${region}`,
        badgeText: firstConcept.badgeText,
        conceptTitle: firstConcept.conceptTitle,
        qualityScore: firstConcept.qualityScore || 98,
        qualityBreakdown: firstConcept.qualityBreakdown,
      });

      setHeadline(firstConcept.headline);
      setSubtitle(firstConcept.subtitle);
      setCta(firstConcept.cta);
      setBadgeText(firstConcept.badgeText);
    } catch (err: any) {
      console.error('Art Director generation error:', err);
      setGenerationError(err?.message || 'Não foi possível gerar esta criação. Tente novamente.');
      setGeneratedResult(null);
    } finally {
      setIsGenerating(false);
    }
  };

  // Switch between the 3 distinct concepts
  const handleSelectConcept = async (index: number) => {
    if (!concepts[index]) return;
    setActiveConceptIndex(index);
    const selected = concepts[index];

    setHeadline(selected.headline);
    setSubtitle(selected.subtitle);
    setCta(selected.cta);
    setBadgeText(selected.badgeText);

    if (selected.imageUrl) {
      setGeneratedResult((prev) =>
        prev
          ? {
              ...prev,
              imageUrl: selected.imageUrl!,
              headline: selected.headline,
              subtitle: selected.subtitle,
              cta: selected.cta,
              caption: selected.caption,
              hashtags: selected.hashtags,
              badgeText: selected.badgeText,
              conceptTitle: selected.conceptTitle,
              qualityScore: selected.qualityScore,
              qualityBreakdown: selected.qualityBreakdown,
            }
          : null
      );
    } else {
      setIsGenerating(true);
      setGenerationError(null);
      try {
        const resp = await fetch('/api/creative/generate', {
          method: 'POST',
          headers: getAuthHeaders(),
          credentials: 'include',
          body: JSON.stringify({
            format,
            objective,
            service,
            crop,
            region,
            briefingPrompt: briefingPrompt || `Divulgação de ${service} em ${crop} para ${objective}`,
            conceptPrompt: selected.imagePrompt,
            conceptTitle: selected.conceptTitle,
            headline: selected.headline,
            subtitle: selected.subtitle,
            cta: selected.cta,
            offer,
            styleTone,
            brandKit,
            droneModel,
            sourcePhoto: useRealDrone ? selectedDronePhoto : undefined,
          }),
        });

        let data: any = {};
        const respContentType = resp.headers.get('content-type') || '';
        if (respContentType.includes('application/json')) {
          data = await resp.json();
        } else {
          const textResp = await resp.text();
          console.error('Server returned non-JSON response:', textResp.substring(0, 200));
          throw new Error('Não foi possível gerar a imagem no momento. Tente novamente.');
        }

        if (!resp.ok || !data.success || !data.imageUrl) {
          throw new Error(data.error || 'Não foi possível gerar esta criação. Tente novamente.');
        }

        const updated = [...concepts];
        updated[index] = { ...selected, imageUrl: data.imageUrl };
        setConcepts(updated);

        setGeneratedResult({
          imageUrl: data.imageUrl,
          headline: selected.headline,
          subtitle: selected.subtitle,
          cta: selected.cta,
          caption: selected.caption,
          hashtags: selected.hashtags,
          leadTarget: `Produtores de ${crop} em ${region}`,
          badgeText: selected.badgeText,
          conceptTitle: selected.conceptTitle,
          qualityScore: selected.qualityScore,
          qualityBreakdown: selected.qualityBreakdown,
        });
      } catch (err: any) {
        console.error('Error generating image for concept:', err);
        setGenerationError(err?.message || 'Não foi possível gerar esta criação. Tente novamente.');
      } finally {
        setIsGenerating(false);
      }
    }
  };

  // Re-generate photo with specialized AI photographic style
  const handleRegeneratePhotoWithStyle = async (styleModifier: string) => {
    if (!generatedResult) return;
    setIsRegeneratingPhoto(true);
    setGenerationError(null);
    try {
      const resp = await fetch('/api/creative/generate', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          format,
          objective,
          service,
          crop,
          region,
          conceptPrompt: `Professional commercial agribusiness photograph of heavy agricultural multirotor spraying drone ${droneModel} in active flight over lush green ${crop} field in ${region}, Brazil. Photographic aesthetic style: ${styleModifier}. Crisp natural light, realistic atomized mist spray cloud, 4K high resolution, NO text, NO logos, photorealistic.`,
          conceptTitle: `${crop} - ${styleModifier}`,
          headline,
          subtitle,
          cta,
          offer,
          styleTone,
          brandKit,
          droneModel,
        }),
      });

      let data: any = {};
      const respContentType = resp.headers.get('content-type') || '';
      if (respContentType.includes('application/json')) {
        data = await resp.json();
      } else {
        const textResp = await resp.text();
        console.error('Server returned non-JSON response:', textResp.substring(0, 200));
        throw new Error('Não foi possível gerar a imagem no momento. Tente novamente.');
      }

      if (!resp.ok || !data.success || !data.imageUrl) {
        throw new Error(data.error || 'Não foi possível gerar esta criação. Tente novamente.');
      }

      setGeneratedResult({
        ...generatedResult,
        imageUrl: data.imageUrl,
        qualityScore: 99,
      });

      if (concepts[activeConceptIndex]) {
        const updated = [...concepts];
        updated[activeConceptIndex] = { ...updated[activeConceptIndex], imageUrl: data.imageUrl };
        setConcepts(updated);
      }
    } catch (err: any) {
      console.error('Error regenerating photo:', err);
      setGenerationError(err?.message || 'Não foi possível gerar esta criação. Tente novamente.');
    } finally {
      setIsRegeneratingPhoto(false);
    }
  };

  // Handle manual upload from farm
  const handleUploadFarmPhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !generatedResult) return;
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result as string;
      setGeneratedResult({
        ...generatedResult,
        imageUrl: base64,
      });
      if (concepts[activeConceptIndex]) {
        const updated = [...concepts];
        updated[activeConceptIndex] = { ...updated[activeConceptIndex], imageUrl: base64 };
        setConcepts(updated);
      }
    };
    reader.readAsDataURL(file);
  };

  // Export & Action Handlers
  const handleSaveToLibrary = () => {
    if (!generatedResult) return;

    const newAsset = addCreativeAsset({
      companyId: currentCompany.id,
      title: `${service} - ${crop} (${format.replace('_', ' ')})`,
      format,
      objective,
      service,
      crop,
      region,
      headline,
      subtitle,
      cta,
      caption: generatedResult.caption,
      hashtags: generatedResult.hashtags,
      imageUrl: generatedResult.imageUrl,
      thumbnailUrl: generatedResult.imageUrl,
      styleTone,
      leadTarget: generatedResult.leadTarget,
      isFavorite: false,
      droneModel,
      usedRealPhoto: useRealDrone,
      qualityScore: generatedResult.qualityScore || 98,
      qualityBreakdown: generatedResult.qualityBreakdown,
      conceptTitle: generatedResult.conceptTitle,
      overlaySettings,
    });

    setSavedSuccess(true);
    if (onAssetCreated) onAssetCreated(newAsset);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleCopyCaption = () => {
    if (!generatedResult?.caption) return;
    const fullText = `${generatedResult.caption}\n\n${generatedResult.hashtags?.join(' ')}`;
    navigator.clipboard.writeText(fullText);
    setCopiedCaption(true);
    setTimeout(() => setCopiedCaption(false), 2500);
  };

  const handleShareWhatsApp = () => {
    if (!generatedResult) return;
    const message = `*${headline}*\n${subtitle}\n\n${generatedResult.caption}\n\n📲 Contato: ${brandKit.whatsapp}`;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleDownloadPurePhoto = () => {
    if (!generatedResult?.imageUrl) return;
    const link = document.createElement('a');
    link.href = generatedResult.imageUrl;
    link.download = `moutryx-foto-ia-${crop.toLowerCase()}-${Date.now()}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadHighResCanvas = async () => {
    if (!generatedResult?.imageUrl) return;
    setIsExportingCanvas(true);
    try {
      const dataUrl = await exportCreativeToCanvas({
        imageUrl: generatedResult.imageUrl,
        headline,
        subtitle,
        cta,
        badgeText,
        format,
        brandKit,
        overlaySettings,
      });

      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `moutryx-hd-${crop.toLowerCase()}-${format}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Canvas export error:', err);
      const link = document.createElement('a');
      link.href = generatedResult.imageUrl;
      link.download = `moutryx-${crop.toLowerCase()}-${format}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsExportingCanvas(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-6xl rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto flex flex-col max-h-[94vh]">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50/90">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#123C2A] text-white shadow-xs">
              <Wand2 className="h-5 w-5 text-[#D8C7A3]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-slate-900">MOUTRYX CREATIVE</h3>
                <span className="text-[10px] font-bold uppercase tracking-wider bg-[#123C2A]/10 text-[#123C2A] px-2 py-0.5 rounded-md flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-[#2F6B3F]" /> Diretor de Arte IA Especializado
                </span>
              </div>
              <p className="text-xs text-slate-500">
                {!generatedResult && !isGenerating && 'Crie peças publicitárias fotorrealistas e copies a partir de um briefing simples'}
                {isGenerating && generationPhase}
                {generatedResult && !isGenerating && 'Studio Criativo & MOUTRYX Compositor em Tempo Real'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-full p-2 text-slate-400 hover:bg-slate-200 hover:text-slate-700 transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* STATE 1: BRIEFING INPUT & AUTONOMOUS TRIGGER (Before Generation) */}
          {!generatedResult && !isGenerating && (
            <div className="space-y-6 animate-fadeIn max-w-4xl mx-auto">
              {/* Error Banner if prior generation failed */}
              {generationError && (
                <div className="rounded-2xl bg-amber-50 border border-amber-300 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-amber-100 text-amber-800">
                      <AlertTriangle className="h-5 w-5" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-amber-900">Falha na geração com IA</h5>
                      <p className="text-xs text-amber-800 mt-0.5">{generationError}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleStartCreation}
                    className="flex items-center gap-2 bg-[#123C2A] text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-[#2F6B3F] transition-all cursor-pointer whitespace-nowrap"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Tentar Novamente
                  </button>
                </div>
              )}

              {/* Main Hero Input: "O que você quer divulgar?" */}
              <div className="rounded-3xl bg-slate-900 text-white p-6 sm:p-8 shadow-xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <label className="text-base sm:text-lg font-black text-white flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-[#D8C7A3]" />
                    O que você quer divulgar?
                  </label>
                  <span className="text-[11px] font-bold text-[#D8C7A3] bg-white/10 px-2.5 py-1 rounded-full">
                    Linguagem Natural
                  </span>
                </div>

                <div className="relative">
                  <textarea
                    rows={3}
                    value={briefingPrompt}
                    onChange={(e) => setBriefingPrompt(e.target.value)}
                    placeholder="Ex: Quero divulgar pulverização de soja em Sorriso para conseguir novos clientes."
                    className="w-full rounded-2xl bg-slate-800/90 border border-white/20 px-4 py-3.5 text-sm text-white placeholder-slate-400 focus:border-[#D8C7A3] focus:ring-2 focus:ring-[#D8C7A3]/30 outline-none resize-none font-medium leading-relaxed"
                  />
                </div>

                <p className="text-xs text-slate-400">
                  💡 O Diretor de Arte IA extrai automaticamente a cultura, a dor comercial, a iluminação e os ângulos da fotografia original.
                </p>
              </div>

              {/* FORMAT SELECTOR PILLS */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  1. Formato da Arte
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5">
                  {FORMAT_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setFormat(f.id)}
                      className={`p-3 rounded-2xl border-2 text-left transition-all cursor-pointer flex flex-col justify-between h-24 ${
                        format === f.id
                          ? 'border-[#2F6B3F] bg-emerald-50/60 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xl">{f.icon}</span>
                        <span className="text-[9px] font-bold text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                          {f.ratio}
                        </span>
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{f.label}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* OBJECTIVE SELECTOR PILLS */}
              <div className="space-y-2.5">
                <label className="block text-xs font-bold text-slate-800 uppercase tracking-wider">
                  2. Objetivo Comercial
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
                  {OBJECTIVE_OPTIONS.map((obj) => (
                    <button
                      key={obj.id}
                      type="button"
                      onClick={() => setObjective(obj.id)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer flex items-start gap-3 ${
                        objective === obj.id
                          ? 'border-[#2F6B3F] bg-emerald-50/60 shadow-xs'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <span className="text-2xl">{obj.icon}</span>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{obj.label}</div>
                        <div className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">{obj.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* COLLAPSIBLE ADVANCED SETTINGS & OWN EQUIPMENT */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowAdvanced(!showAdvanced)}
                  className="w-full flex items-center justify-between p-4 text-xs font-bold text-slate-700 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Sliders className="h-4 w-4 text-[#2F6B3F]" />
                    <span>Ajustes Avançados & Equipamento Próprio (Opcional)</span>
                  </div>
                  {showAdvanced ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                </button>

                {showAdvanced && (
                  <div className="p-4 pt-0 border-t border-slate-200/80 grid grid-cols-1 md:grid-cols-3 gap-4 animate-fadeIn">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Cultura</label>
                      <select
                        value={crop}
                        onChange={(e) => setCrop(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white text-slate-800"
                      >
                        {CROP_OPTIONS.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Serviço</label>
                      <select
                        value={service}
                        onChange={(e) => setService(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white text-slate-800"
                      >
                        {SERVICE_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Região</label>
                      <input
                        type="text"
                        value={region}
                        onChange={(e) => setRegion(e.target.value)}
                        placeholder="Ex: Sorriso / MT"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white text-slate-800"
                      >
                      </input>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Modelo do Drone</label>
                      <select
                        value={droneModel}
                        onChange={(e) => setDroneModel(e.target.value)}
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white text-slate-800"
                      >
                        <option value="DJI Agras T50">DJI Agras T50</option>
                        <option value="DJI Agras T40">DJI Agras T40</option>
                        <option value="DJI Agras T100">DJI Agras T100</option>
                        <option value="XAG P100 Pro">XAG P100 Pro</option>
                      </select>
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">Oferta Especial (Opcional)</label>
                      <input
                        type="text"
                        value={offer}
                        onChange={(e) => setOffer(e.target.value)}
                        placeholder="Ex: Acima de 500 ha ganhe mapeamento NDVI gratuito"
                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-white text-slate-800"
                      />
                    </div>

                    {/* Usar Meu Equipamento Checkbox & Image Picker */}
                    <div className="md:col-span-3 rounded-xl bg-white p-3.5 border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between">
                        <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={useRealDrone}
                            onChange={(e) => setUseRealDrone(e.target.checked)}
                            className="rounded accent-[#2F6B3F] h-4 w-4"
                          />
                          <span>Usar foto do meu drone como referência geométrica</span>
                        </label>
                        <span className="text-[10px] text-slate-500">Opcional</span>
                      </div>

                      {useRealDrone && (brandKit.referenceImages || []).length > 0 && (
                        <div className="pt-2 border-t border-slate-100">
                          <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1.5">
                            Selecione a foto da galeria da sua empresa:
                          </label>
                          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                            {(brandKit.referenceImages || []).map((img) => (
                              <button
                                key={img.id}
                                type="button"
                                onClick={() => setSelectedDronePhoto(img.url)}
                                className={`relative rounded-lg overflow-hidden aspect-video border-2 transition-all cursor-pointer ${
                                  selectedDronePhoto === img.url ? 'border-[#2F6B3F] ring-2 ring-[#2F6B3F]/40' : 'border-transparent'
                                }`}
                              >
                                <img src={img.url} alt={img.title} className="h-full w-full object-cover" />
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* PRIMARY CALL TO ACTION BUTTON */}
              <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <ShieldCheck className="h-4 w-4 text-[#2F6B3F]" />
                  <span>Branding vinculado: <strong>{brandKit.tradeName || brandKit.companyName}</strong></span>
                </div>

                <button
                  type="button"
                  onClick={handleStartCreation}
                  className="w-full sm:w-auto flex items-center justify-center gap-2.5 rounded-2xl bg-[#123C2A] hover:bg-[#2F6B3F] text-white px-8 py-4 text-sm font-black shadow-lg hover:shadow-xl transition-all cursor-pointer"
                >
                  <Sparkles className="h-4 w-4 text-[#D8C7A3]" />
                  CRIAR CAMPANHA (DIRETOR DE ARTE IA)
                  <ArrowRight className="h-4 w-4 ml-1" />
                </button>
              </div>
            </div>
          )}

          {/* STATE 2: LOADING SCREEN */}
          {isGenerating && (
            <div className="py-20 text-center space-y-6 animate-fadeIn">
              <div className="relative mx-auto flex h-28 w-28 items-center justify-center">
                <div className="absolute inset-0 rounded-full border-4 border-[#123C2A]/20 border-t-[#2F6B3F] animate-spin" />
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#123C2A] text-white shadow-xl">
                  <Wand2 className="h-10 w-10 text-[#D8C7A3] animate-pulse" />
                </div>
              </div>

              <div className="space-y-2 max-w-md mx-auto">
                <h4 className="text-xl font-black text-slate-900">Diretor de Arte IA em Ação</h4>
                <p className="text-sm font-bold text-[#2F6B3F] animate-pulse">{generationPhase}</p>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Gerando fotografia original em alta resolução, compondo copy publicitária e aplicando branding determinístico no espaço negativo.
                </p>
              </div>
            </div>
          )}

          {/* STATE 3: STUDIO & LIVE COMPOSITOR (After Successful AI Generation) */}
          {!isGenerating && generatedResult && (
            <div className="space-y-6 animate-fadeIn">
              {/* Concept Switcher Tabs (3 Distinct AI Art Director Concepts) */}
              {concepts.length > 0 && (
                <div className="rounded-2xl bg-slate-900 text-white p-4 shadow-md space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-2">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-[#D8C7A3]" />
                      <span className="text-xs font-black uppercase tracking-wider text-[#D8C7A3]">
                        3 Conceitos Criados pelo Diretor de Arte IA
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-300">
                      Alterne entre abordagens visuais e copies distintas
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {concepts.map((conc, idx) => (
                      <button
                        key={conc.id}
                        onClick={() => handleSelectConcept(idx)}
                        className={`rounded-xl p-3 text-left transition-all cursor-pointer border flex flex-col justify-between ${
                          activeConceptIndex === idx
                            ? 'bg-emerald-950/80 border-[#D8C7A3] ring-1 ring-[#D8C7A3]'
                            : 'bg-slate-800/60 border-white/10 hover:bg-slate-800'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-[10px] font-black uppercase text-emerald-400">
                              Conceito {idx + 1}
                            </span>
                            <span className="text-[10px] font-bold bg-white/10 text-[#D8C7A3] px-2 py-0.5 rounded-full">
                              Score {conc.qualityScore || 98}%
                            </span>
                          </div>
                          <h5 className="text-xs font-bold text-white line-clamp-1">{conc.conceptTitle}</h5>
                          <p className="text-[10px] text-slate-300 mt-1 line-clamp-2">
                            {conc.perspective} • {conc.lightingAndAtmosphere}
                          </p>
                        </div>

                        <div className="mt-2 flex items-center justify-between text-[10px] font-bold text-[#D8C7A3]">
                          <span>{activeConceptIndex === idx ? '● Ativo no Studio' : 'Selecionar'}</span>
                          <ArrowRight className="h-3 w-3" />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 2-Column Layout: Left Preview Stage, Right Compositor & Copy */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column (Col 1-7): Canvas & Photo Controls */}
                <div className="lg:col-span-7 flex flex-col items-center">
                  {/* Quality Meter Bar */}
                  <div className="w-full max-w-[420px] mb-3 flex flex-col sm:flex-row items-center justify-between gap-2 bg-emerald-50/80 px-3.5 py-2 rounded-xl border border-emerald-200">
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4 text-emerald-700 shrink-0" />
                      <span className="text-xs font-bold text-emerald-900">
                        Score IA: <strong>{generatedResult.qualityScore || 98}%</strong>
                      </span>
                      <span className="bg-white text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded shadow-2xs">
                        Fotografia 100% IA
                      </span>
                    </div>

                    {/* View Mode Switcher */}
                    <div className="flex items-center bg-white p-0.5 rounded-lg border border-emerald-300">
                      <button
                        type="button"
                        onClick={() => setViewMode('composite')}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                          viewMode === 'composite'
                            ? 'bg-[#123C2A] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Arte com Branding
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('pure_photo')}
                        className={`px-2.5 py-1 text-[10px] font-bold rounded-md transition-all cursor-pointer ${
                          viewMode === 'pure_photo'
                            ? 'bg-[#123C2A] text-white shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        Foto Pura
                      </button>
                    </div>
                  </div>

                  {/* Main Visual Preview Frame */}
                  <div
                    className={`relative w-full overflow-hidden rounded-3xl shadow-2xl bg-slate-950 flex flex-col justify-between border-4 border-slate-900 transition-all ${
                      format === 'story_instagram' || format === 'capa_reels'
                        ? 'max-w-[340px] aspect-[9/16]'
                        : format === 'feed_vertical'
                        ? 'max-w-[380px] aspect-[4/5]'
                        : 'max-w-[420px] aspect-square'
                    }`}
                  >
                    {/* Pure Photographic Background (No AI Text in Image) */}
                    <img
                      src={generatedResult.imageUrl}
                      alt="Fotografia Gerada por IA"
                      className="absolute inset-0 h-full w-full object-cover"
                    />

                    {/* Deterministic MOUTRYX Text & Branding Compositor */}
                    {viewMode === 'composite' && (
                      <>
                        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-transparent to-slate-950/90 pointer-events-none" />

                        {/* Top Bar (Badge & Logo) */}
                        <div className="relative z-10 p-4 flex items-start justify-between">
                          {overlaySettings.showBadges && (
                            <span
                              className="px-2.5 py-1 rounded-md text-[10px] font-black uppercase tracking-wider shadow-md"
                              style={{
                                backgroundColor: brandKit.accentColor || '#D8C7A3',
                                color: brandKit.primaryColor || '#123C2A',
                              }}
                            >
                              {badgeText || 'ALTA PRECISÃO'}
                            </span>
                          )}

                          {overlaySettings.showLogo && (
                            <div className="flex items-center gap-2 bg-slate-950/70 backdrop-blur-md px-2.5 py-1 rounded-lg border border-white/20">
                              {brandKit.logoUrl ? (
                                <img src={brandKit.logoUrl} alt="Logo" className="h-5 w-auto object-contain" />
                              ) : (
                                <span className="text-xs font-black text-white">{brandKit.tradeName || brandKit.companyName}</span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Bottom Content & CTA Footer */}
                        <div className="relative z-10 p-4 sm:p-5 space-y-3">
                          <div className="space-y-1.5">
                            {overlaySettings.showHeadline && (
                              <h2 className="text-lg sm:text-xl font-black text-white leading-tight drop-shadow-md uppercase tracking-tight">
                                {headline}
                              </h2>
                            )}
                            {overlaySettings.showSubtitle && (
                              <p className="text-xs text-slate-100 font-medium leading-relaxed drop-shadow-xs line-clamp-2">
                                {subtitle}
                              </p>
                            )}
                          </div>

                          {overlaySettings.showCta && (
                            <div>
                              <div
                                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider shadow-lg"
                                style={{
                                  backgroundColor: brandKit.accentColor || '#D8C7A3',
                                  color: brandKit.primaryColor || '#123C2A',
                                }}
                              >
                                <Zap className="h-3.5 w-3.5" />
                                {cta}
                              </div>
                            </div>
                          )}

                          {overlaySettings.showContact && (
                            <div
                              className="rounded-xl p-2.5 flex items-center justify-between text-[11px] font-bold text-white shadow-md backdrop-blur-sm"
                              style={{
                                backgroundColor: `${brandKit.primaryColor || '#123C2A'}F0`,
                                borderBottom: `2px solid ${brandKit.accentColor || '#D8C7A3'}`,
                              }}
                            >
                              <div className="flex items-center gap-1.5">
                                <Phone className="h-3.5 w-3.5 text-emerald-400" />
                                <span>{brandKit.whatsapp || '(66) 99655-2244'}</span>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Instagram className="h-3.5 w-3.5 text-pink-400" />
                                <span>{brandKit.instagram || '@empresa'}</span>
                              </div>
                            </div>
                          )}
                        </div>
                      </>
                    )}

                    {viewMode === 'pure_photo' && (
                      <div className="absolute bottom-3 right-3 z-10">
                        <button
                          type="button"
                          onClick={handleDownloadPurePhoto}
                          className="flex items-center gap-1.5 bg-black/70 hover:bg-black/90 backdrop-blur-md text-white text-[11px] font-bold px-3 py-1.5 rounded-lg border border-white/20 transition-all cursor-pointer"
                        >
                          <Download className="h-3.5 w-3.5" /> Baixar Foto Original
                        </button>
                      </div>
                    )}
                  </div>

                  {/* AI Style Modifiers & Farm Photo Replacement Sub-Panel */}
                  <div className="w-full max-w-[420px] mt-4 rounded-2xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 uppercase tracking-wider">
                        <ImageIcon className="h-4 w-4 text-[#2F6B3F]" />
                        <span>Variações Fotográficas por IA</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { label: '🌅 Amanhecer Dourado', desc: 'Luz rasante quente no dossel' },
                        { label: '📐 Aéreo 45° Isométrico', desc: 'Linhas perfeitas de plantio' },
                        { label: '💧 Névoa Micronizada Densa', desc: 'Destaque no leque de pulverização' },
                        { label: '🌙 Noturno com Holofotes LED', desc: 'Aplicação noturna de precisão' },
                        { label: '🔬 Macro Foliar com Orvalho', desc: 'Gotas em alta resolução' },
                        { label: '⚡ Voo Rasante Alta Velocidade', desc: 'Dinâmica de ar e movimento' },
                      ].map((mod) => (
                        <button
                          key={mod.label}
                          type="button"
                          disabled={isRegeneratingPhoto}
                          onClick={() => handleRegeneratePhotoWithStyle(mod.label)}
                          className="text-left p-2 rounded-xl bg-white hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <div className="text-[11px] font-bold text-slate-900">{mod.label}</div>
                          <div className="text-[9px] text-slate-500">{mod.desc}</div>
                        </button>
                      ))}
                    </div>

                    {isRegeneratingPhoto && (
                      <div className="flex items-center justify-center gap-2 text-xs font-bold text-[#2F6B3F] py-1 animate-pulse">
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                        Compondo nova fotografia original com IA...
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-200">
                      <label className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-slate-300 hover:border-[#2F6B3F] p-2 text-center cursor-pointer bg-white transition-colors">
                        <Upload className="h-3.5 w-3.5 text-[#2F6B3F]" />
                        <span className="text-[11px] font-bold text-slate-700">Usar foto enviada da minha fazenda</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleUploadFarmPhoto}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Right Column (Col 8-12): Compositor Controls & Copy */}
                <div className="lg:col-span-5 space-y-4">
                  {/* Compositor Controls Card */}
                  <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-3">
                    <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                      <Sliders className="h-3.5 w-3.5 text-[#2F6B3F]" />
                      Textos & Chamadas da Marca
                    </h4>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                        Título Principal (Headline)
                      </label>
                      <input
                        type="text"
                        value={headline}
                        onChange={(e) => setHeadline(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-900 outline-none focus:border-[#2F6B3F]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                        Subtítulo
                      </label>
                      <input
                        type="text"
                        value={subtitle}
                        onChange={(e) => setSubtitle(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2F6B3F]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                          Botão (CTA)
                        </label>
                        <input
                          type="text"
                          value={cta}
                          onChange={(e) => setCta(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2F6B3F]"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-600 uppercase mb-1">
                          Selo Superior
                        </label>
                        <input
                          type="text"
                          value={badgeText}
                          onChange={(e) => setBadgeText(e.target.value)}
                          className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-800 outline-none focus:border-[#2F6B3F]"
                        />
                      </div>
                    </div>

                    {/* Visibility Checkboxes */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs text-slate-700">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={overlaySettings.showLogo}
                          onChange={(e) =>
                            setOverlaySettings({ ...overlaySettings, showLogo: e.target.checked })
                          }
                          className="rounded accent-[#2F6B3F]"
                        />
                        Logo
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={overlaySettings.showContact}
                          onChange={(e) =>
                            setOverlaySettings({ ...overlaySettings, showContact: e.target.checked })
                          }
                          className="rounded accent-[#2F6B3F]"
                        />
                        Contatos
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={overlaySettings.showBadges}
                          onChange={(e) =>
                            setOverlaySettings({ ...overlaySettings, showBadges: e.target.checked })
                          }
                          className="rounded accent-[#2F6B3F]"
                        />
                        Selo
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={overlaySettings.showCta}
                          onChange={(e) =>
                            setOverlaySettings({ ...overlaySettings, showCta: e.target.checked })
                          }
                          className="rounded accent-[#2F6B3F]"
                        />
                        Botão CTA
                      </label>
                    </div>
                  </div>

                  {/* Caption Ready for Social Networks */}
                  <div className="rounded-2xl bg-white p-4 border border-slate-200 shadow-xs space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                        <FileText className="h-3.5 w-3.5 text-[#2F6B3F]" />
                        Legenda Pronta para Redes Sociais
                      </h4>
                      <button
                        onClick={handleCopyCaption}
                        className="flex items-center gap-1 text-[11px] font-bold text-[#2F6B3F] hover:text-[#123C2A] bg-emerald-50 px-2 py-1 rounded-md border border-emerald-200 cursor-pointer"
                      >
                        {copiedCaption ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                        {copiedCaption ? 'Copiada!' : 'Copiar Legenda'}
                      </button>
                    </div>

                    <div className="rounded-xl bg-slate-50 p-3 border border-slate-200 max-h-36 overflow-y-auto text-xs text-slate-700 whitespace-pre-line font-sans leading-relaxed">
                      {generatedResult.caption}
                      {'\n\n'}
                      <span className="text-blue-600 font-medium">
                        {generatedResult.hashtags?.join(' ')}
                      </span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="space-y-2 pt-1">
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        onClick={handleSaveToLibrary}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-[#123C2A] hover:bg-[#2F6B3F] text-white py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer"
                      >
                        {savedSuccess ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Sparkles className="h-4 w-4 text-[#D8C7A3]" />}
                        {savedSuccess ? 'Salvo na Biblioteca!' : 'Salvar na Biblioteca'}
                      </button>

                      <button
                        onClick={handleDownloadHighResCanvas}
                        disabled={isExportingCanvas}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white py-2.5 text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
                      >
                        <Download className="h-4 w-4" />
                        {isExportingCanvas ? 'Renderizando HD...' : 'Baixar Arte HD (PNG)'}
                      </button>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <button
                        onClick={handleDownloadPurePhoto}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white py-2 text-xs font-bold shadow-xs transition-all cursor-pointer"
                      >
                        <Camera className="h-3.5 w-3.5 text-[#D8C7A3]" /> Baixar Foto
                      </button>

                      <button
                        onClick={handleShareWhatsApp}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white py-2 text-xs font-bold shadow-xs transition-all cursor-pointer"
                      >
                        <Share2 className="h-3.5 w-3.5" /> WhatsApp
                      </button>

                      <button
                        onClick={() => {
                          setGeneratedResult(null);
                          setConcepts([]);
                        }}
                        className="flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 text-xs font-bold transition-all cursor-pointer"
                      >
                        Nova Arte
                      </button>
                    </div>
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
