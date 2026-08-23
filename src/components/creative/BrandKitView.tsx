import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import moutryxAppIcon from '../../assets/images/moutryx_app_icon_1787273620938.jpg';
import {
  Palette,
  Upload,
  Plus,
  Trash2,
  CheckCircle2,
  Building,
  Phone,
  Instagram,
  Globe,
  MapPin,
  Sparkles,
  Plane,
  Users,
  Sprout,
  Wrench,
  Camera,
  Image as ImageIcon,
  Check,
} from 'lucide-react';
import { ReferenceImage } from '../../types';

export const BrandKitView: React.FC = () => {
  const { brandKit, updateBrandKit, addBrandReferenceImage, deleteBrandReferenceImage, drones } = useApp();
  const [activeRefCategory, setActiveRefCategory] = useState<'all' | 'drone' | 'equipe' | 'operacao' | 'lavoura' | 'equipamento'>('all');
  const [isAddingRef, setIsAddingRef] = useState(false);
  const [refTitle, setRefTitle] = useState('');
  const [refCategory, setRefCategory] = useState<'drone' | 'equipe' | 'operacao' | 'lavoura' | 'equipamento'>('drone');
  const [refDroneModel, setRefDroneModel] = useState(drones[0]?.model || 'DJI Agras T50');
  const [refUrl, setRefUrl] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Form state
  const [companyName, setCompanyName] = useState(brandKit.companyName || '');
  const [tradeName, setTradeName] = useState(brandKit.tradeName || '');
  const [slogan, setSlogan] = useState(brandKit.slogan || '');
  const [primaryColor, setPrimaryColor] = useState(brandKit.primaryColor || '#123C2A');
  const [secondaryColor, setSecondaryColor] = useState(brandKit.secondaryColor || '#2F6B3F');
  const [accentColor, setAccentColor] = useState(brandKit.accentColor || '#D8C7A3');
  const [whatsapp, setWhatsapp] = useState(brandKit.whatsapp || '');
  const [phone, setPhone] = useState(brandKit.phone || '');
  const [instagram, setInstagram] = useState(brandKit.instagram || '');
  const [website, setWebsite] = useState(brandKit.website || '');
  const [city, setCity] = useState(brandKit.city || '');
  const [state, setState] = useState(brandKit.state || '');
  const [region, setRegion] = useState(brandKit.region || '');
  const [logoUrl, setLogoUrl] = useState(brandKit.logoUrl || '');

  const handleSaveBrandKit = (e: React.FormEvent) => {
    e.preventDefault();
    updateBrandKit({
      companyName,
      tradeName,
      slogan,
      primaryColor,
      secondaryColor,
      accentColor,
      whatsapp,
      phone,
      instagram,
      website,
      city,
      state,
      region,
      logoUrl,
    });
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleAddRefImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!refUrl && !refTitle) return;

    addBrandReferenceImage({
      title: refTitle || `Foto de ${refCategory}`,
      category: refCategory,
      url: refUrl || 'https://images.unsplash.com/photo-1508614589041-895b88991e3e?auto=format&fit=crop&w=1200&q=80',
      droneModel: refCategory === 'drone' ? refDroneModel : undefined,
    });

    setRefTitle('');
    setRefUrl('');
    setIsAddingRef(false);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, isLogo: boolean = false) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (uploadEvent) => {
      const base64 = uploadEvent.target?.result as string;
      if (isLogo) {
        setLogoUrl(base64);
      } else {
        setRefUrl(base64);
      }
    };
    reader.readAsDataURL(file);
  };

  const filteredReferences = (brandKit.referenceImages || []).filter((img) => {
    if (activeRefCategory === 'all') return true;
    return img.category === activeRefCategory;
  });

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Header Info */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#123C2A] text-white shadow-md">
              <Palette className="h-6 w-6 text-[#D8C7A3]" />
            </div>
            <div>
              <h2 className="text-xl font-black text-slate-900">Minha Identidade Visual</h2>
              <p className="text-sm text-slate-600 mt-0.5">
                Configure as cores, logotipos e fotos reais do seu equipamento. A IA da MOUTRYX usará essas informações automaticamente em todas as criações.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {saveSuccess && (
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-lg border border-emerald-200 animate-fadeIn">
                <CheckCircle2 className="h-4 w-4" /> Identidade Salva!
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Brand Form */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSaveBrandKit} className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200 space-y-6">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2 border-b border-slate-100 pb-3">
              <Building className="h-4 w-4 text-[#2F6B3F]" />
              Dados da Empresa & Slogan Comercial
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Nome Fantasia (Marca Principal)
                </label>
                <input
                  type="text"
                  value={tradeName}
                  onChange={(e) => setTradeName(e.target.value)}
                  placeholder="Ex: AeroAgro Drones"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold text-slate-900 focus:border-[#2F6B3F] focus:ring-1 focus:ring-[#2F6B3F] outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Razão Social Completa
                </label>
                <input
                  type="text"
                  value={companyName}
                  onChange={(e) => setCompanyName(e.target.value)}
                  placeholder="Ex: AeroAgro Pulverização de Precisão Ltda"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-700 focus:border-[#2F6B3F] focus:ring-1 focus:ring-[#2F6B3F] outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Slogan / Frase de Impacto da Empresa
              </label>
              <input
                type="text"
                value={slogan}
                onChange={(e) => setSlogan(e.target.value)}
                placeholder="Ex: Alta tecnologia e máxima precisão para sua lavoura."
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#2F6B3F] focus:ring-1 focus:ring-[#2F6B3F] outline-none"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                A IA pode utilizar este slogan em artes institucionais e banners de divulgação.
              </p>
            </div>

            {/* Colors */}
            <div className="border-t border-slate-100 pt-5">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Palette className="h-3.5 w-3.5 text-[#2F6B3F]" />
                Paleta de Cores da Marca
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-bold text-slate-700">Cor Primária</span>
                    <span className="text-[11px] text-slate-500">{primaryColor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={primaryColor}
                      onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-transparent"
                    />
                    <div className="h-6 w-6 rounded-md shadow-xs" style={{ backgroundColor: primaryColor }} />
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-bold text-slate-700">Cor Secundária</span>
                    <span className="text-[11px] text-slate-500">{secondaryColor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={secondaryColor}
                      onChange={(e) => setSecondaryColor(e.target.value)}
                      className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-transparent"
                    />
                    <div className="h-6 w-6 rounded-md shadow-xs" style={{ backgroundColor: secondaryColor }} />
                  </div>
                </div>

                <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 flex items-center justify-between">
                  <div>
                    <span className="block text-xs font-bold text-slate-700">Cor de Destaque</span>
                    <span className="text-[11px] text-slate-500">{accentColor}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={accentColor}
                      onChange={(e) => setAccentColor(e.target.value)}
                      className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-transparent"
                    />
                    <div className="h-6 w-6 rounded-md shadow-xs" style={{ backgroundColor: accentColor }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Contacts */}
            <div className="border-t border-slate-100 pt-5">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Phone className="h-3.5 w-3.5 text-[#2F6B3F]" />
                Contatos Comerciais (Exibidos nos Criativos)
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">WhatsApp Comercial</label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(e.target.value)}
                      placeholder="(66) 99655-2244"
                      className="w-full pl-9 rounded-xl border border-slate-200 py-2 text-sm text-slate-800 focus:border-[#2F6B3F] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Instagram da Empresa</label>
                  <div className="relative">
                    <Instagram className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={instagram}
                      onChange={(e) => setInstagram(e.target.value)}
                      placeholder="@aeroagrodrones.mt"
                      className="w-full pl-9 rounded-xl border border-slate-200 py-2 text-sm text-slate-800 focus:border-[#2F6B3F] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Cidade / UF Base</label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Sorriso / MT"
                      className="w-full pl-9 rounded-xl border border-slate-200 py-2 text-sm text-slate-800 focus:border-[#2F6B3F] outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">Região de Atuação</label>
                  <div className="relative">
                    <Globe className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      placeholder="Médio-Norte MT (Sorriso, Sinop, Lucas)"
                      className="w-full pl-9 rounded-xl border border-slate-200 py-2 text-sm text-slate-800 focus:border-[#2F6B3F] outline-none"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Logo */}
            <div className="border-t border-slate-100 pt-5">
              <div className="flex items-center justify-between mb-3">
                <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                  Logotipo da Empresa
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setLogoUrl(moutryxAppIcon);
                    setTradeName('MOUTRYX');
                    setCompanyName('MOUTRYX Tecnologia e Gestão Aeroagrícola Ltda');
                    setSlogan('Gestão Aeroagrícola de Alta Performance: Drones, Operações e Inteligência.');
                  }}
                  className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-300 transition-colors cursor-pointer"
                >
                  <Sparkles className="h-3 w-3 text-emerald-600" />
                  Usar Logotipo Oficial MOUTRYX
                </button>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="h-20 w-20 rounded-xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center overflow-hidden shrink-0 shadow-xs">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="h-full w-full object-cover p-0.5 rounded-lg" />
                  ) : (
                    <Building className="h-8 w-8 text-slate-300" />
                  )}
                </div>

                <div className="flex-1 w-full">
                  <input
                    type="text"
                    value={logoUrl}
                    onChange={(e) => setLogoUrl(e.target.value)}
                    placeholder="URL do Logotipo (PNG transparente) ou envie o arquivo"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-xs text-slate-700 outline-none mb-2"
                  />
                  <label className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
                    <Upload className="h-3.5 w-3.5 text-slate-600" />
                    Enviar Logotipo do Computador
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, true)} />
                  </label>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="flex items-center gap-2 rounded-xl bg-[#123C2A] hover:bg-[#2F6B3F] text-white px-6 py-2.5 text-sm font-bold shadow-sm transition-all cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#D8C7A3]" />
                Salvar Identidade Visual
              </button>
            </div>
          </form>
        </div>

        {/* Right 1 Col: Live Brand Badge Simulation */}
        <div className="space-y-6">
          <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#2F6B3F]" />
              Simulação de Aplicação de Marca
            </h3>

            {/* Simulated Watermark / Badge */}
            <div
              className="rounded-2xl p-5 text-white shadow-lg space-y-4 relative overflow-hidden"
              style={{
                backgroundColor: primaryColor,
                borderBottom: `4px solid ${accentColor}`,
              }}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  {logoUrl ? (
                    <img src={logoUrl} alt="Logo" className="h-9 w-9 rounded-lg bg-white/20 p-1 object-contain" />
                  ) : (
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-lg font-black text-sm text-white"
                      style={{ backgroundColor: secondaryColor }}
                    >
                      {tradeName.substring(0, 2).toUpperCase() || 'MT'}
                    </div>
                  )}
                  <div>
                    <h4 className="font-black text-sm leading-tight text-white">{tradeName || 'Nome da Empresa'}</h4>
                    <span className="text-[10px] font-semibold text-white/75">{city || 'Sua Cidade'}</span>
                  </div>
                </div>

                <span
                  className="text-[9px] font-black uppercase px-2 py-0.5 rounded-md tracking-wider shadow-xs"
                  style={{ backgroundColor: accentColor, color: primaryColor }}
                >
                  CAAR / ANAC
                </span>
              </div>

              <p className="text-xs text-white/90 italic border-l-2 pl-2" style={{ borderColor: accentColor }}>
                "{slogan || 'Alta tecnologia e máxima precisão para sua lavoura.'}"
              </p>

              <div className="pt-2 border-t border-white/15 flex items-center justify-between text-[11px] font-medium text-white/80">
                <span>WhatsApp: {whatsapp || '(66) 99655-2244'}</span>
                <span>{instagram || '@empresa'}</span>
              </div>
            </div>

            <p className="text-xs text-slate-500 mt-4 leading-relaxed">
              Esta barra de rodapé e logotipo serão inseridos com elegância e alta definição nas artes publicitárias geradas.
            </p>
          </div>
        </div>
      </div>

      {/* Reference Library (Drones, Team, Operations) */}
      <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-200 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Camera className="h-5 w-5 text-[#2F6B3F]" />
              Biblioteca de Fotos Reais para Referência de IA
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Cadastre fotografias reais dos seus drones, caminhonetes de apoio, pilotos e lavouras. A IA usará essas imagens na função <strong>"Usar meu equipamento"</strong>.
            </p>
          </div>

          <button
            onClick={() => setIsAddingRef(true)}
            className="flex items-center gap-2 rounded-xl bg-[#2F6B3F] hover:bg-[#123C2A] text-white px-4 py-2 text-xs font-bold shadow-xs transition-all cursor-pointer self-start sm:self-auto"
          >
            <Plus className="h-4 w-4" />
            Adicionar Foto Real
          </button>
        </div>

        {/* Categories Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-thin">
          {[
            { id: 'all', label: 'Todas as Fotos' },
            { id: 'drone', label: 'Drones & Equipamento' },
            { id: 'operacao', label: 'Operações em Campo' },
            { id: 'lavoura', label: 'Lavouras & Resultados' },
            { id: 'equipe', label: 'Equipe & Pilotos' },
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveRefCategory(cat.id as any)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                activeRefCategory === cat.id
                  ? 'bg-[#123C2A] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Add Modal / Section */}
        {isAddingRef && (
          <form onSubmit={handleAddRefImage} className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-4 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-200 pb-2">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Cadastrar Nova Foto de Referência</h4>
              <button
                type="button"
                onClick={() => setIsAddingRef(false)}
                className="text-xs text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Título da Imagem</label>
                <input
                  type="text"
                  value={refTitle}
                  onChange={(e) => setRefTitle(e.target.value)}
                  placeholder="Ex: Foto do DJI T50 no pátio da fazenda"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Categoria</label>
                <select
                  value={refCategory}
                  onChange={(e) => setRefCategory(e.target.value as any)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 outline-none bg-white"
                >
                  <option value="drone">Drone / Equipamento</option>
                  <option value="operacao">Operação de Pulverização</option>
                  <option value="lavoura">Lavoura Aplicada</option>
                  <option value="equipe">Equipe / Piloto</option>
                </select>
              </div>

              {refCategory === 'drone' && (
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">Modelo do Drone</label>
                  <select
                    value={refDroneModel}
                    onChange={(e) => setRefDroneModel(e.target.value)}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 outline-none bg-white"
                  >
                    <option value="DJI Agras T50">DJI Agras T50</option>
                    <option value="DJI Agras T40">DJI Agras T40</option>
                    <option value="DJI Agras T100">DJI Agras T100</option>
                    <option value="XAG P100 Pro">XAG P100 Pro</option>
                    <option value="Outro Modelo">Outro Modelo</option>
                  </select>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3">
              <input
                type="text"
                value={refUrl}
                onChange={(e) => setRefUrl(e.target.value)}
                placeholder="Cole a URL da imagem ou envie do seu celular/computador"
                className="flex-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-800 outline-none"
              />

              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 text-xs font-bold text-slate-700 cursor-pointer">
                <Upload className="h-3.5 w-3.5 text-slate-600" />
                Upload Arquivo
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, false)} />
              </label>

              <button
                type="submit"
                className="rounded-lg bg-[#123C2A] text-white px-4 py-2 text-xs font-bold shadow-xs hover:bg-[#2F6B3F] transition-colors cursor-pointer"
              >
                Salvar Foto
              </button>
            </div>
          </form>
        )}

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {filteredReferences.map((ref) => (
            <div key={ref.id} className="group relative rounded-xl border border-slate-200 overflow-hidden bg-slate-900 shadow-xs">
              <div className="aspect-video w-full overflow-hidden">
                <img
                  src={ref.url}
                  alt={ref.title}
                  className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>

              <div className="p-3 bg-white space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#2F6B3F] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100">
                    {ref.category === 'drone' ? (ref.droneModel || 'Drone') : ref.category}
                  </span>
                  <button
                    onClick={() => deleteBrandReferenceImage(ref.id)}
                    className="text-slate-400 hover:text-rose-600 p-1 rounded-md transition-colors cursor-pointer"
                    title="Excluir foto"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
                <h5 className="text-xs font-bold text-slate-800 line-clamp-1">{ref.title}</h5>
                <span className="text-[10px] text-slate-400 block">Adicionada em {ref.dateAdded}</span>
              </div>
            </div>
          ))}

          {filteredReferences.length === 0 && (
            <div className="col-span-full text-center py-10 border-2 border-dashed border-slate-200 rounded-xl">
              <ImageIcon className="h-8 w-8 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold text-slate-600">Nenhuma foto cadastrada nesta categoria</p>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Clique em "Adicionar Foto Real" para carregar fotos do seu drone ou equipe.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
