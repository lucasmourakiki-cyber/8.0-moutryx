import React, { useState, useMemo, useEffect } from 'react';
import {
  Target,
  Users,
  Flame,
  MessageCircle,
  Sparkles,
  BarChart3,
  BookOpen,
  Filter,
  RefreshCw,
  TrendingUp,
  DollarSign,
  Send,
  HelpCircle,
  ShieldCheck,
  Grid,
  LineChart,
  Layers,
  Calendar,
  HeartHandshake,
  TrendingDown,
  Compass,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  ReactivationClientSummary,
  ReactivationCampaign,
  ReactivationFunnelStage,
  Prospect,
  CommercialOpportunity,
  FollowUpItem,
  PostSaleRecord,
  ReferralItem,
  CommercialFunnelStage,
  LostReason,
} from '../../types';
import {
  buildClientReactivationSummary,
  calculateReactivationMetrics,
  generateSeedProspects,
  generateSeedOpportunities,
  generateSeedFollowUps,
  generateSeedPostSales,
  generateSeedReferrals,
} from '../../utils/reactivationEngine';
import { CommercialRadarTodayView } from './CommercialRadarTodayView';
import { ProspectsManagementView } from './ProspectsManagementView';
import { CommercialKanbanView } from './CommercialKanbanView';
import { FollowUpsAndRisksView } from './FollowUpsAndRisksView';
import { PostSalesAndReferralsView } from './PostSalesAndReferralsView';
import { CommercialLossReportView } from './CommercialLossReportView';
import { ReactivationRadarView } from './ReactivationRadarView';
import { ReactivationCampaignsView } from './ReactivationCampaignsView';
import { ReactivationKanbanFunnel } from './ReactivationKanbanFunnel';
import { ReactivationTemplatesLibrary } from './ReactivationTemplatesLibrary';
import { ReactivationDirectModal } from './ReactivationDirectModal';
import { ReactivationCampaignModal } from './ReactivationCampaignModal';
import { WhoToContactTodayModal } from './WhoToContactTodayModal';
import { CommercialOpportunityMatrix } from './CommercialOpportunityMatrix';
import { CommercialResultsDashboard } from './CommercialResultsDashboard';

interface MoutryxReativaViewProps {
  onOpenNewQuote?: (
    clientId?: string,
    quoteData?: {
      crop?: string;
      areaHa?: number;
      pricePerHa?: number;
      serviceType?: string;
      notes?: string;
    }
  ) => void;
}

export type ReativaSubTab =
  | 'radar_hoje'
  | 'prospeccao'
  | 'radar_clientes'
  | 'funil_pipeline'
  | 'campanhas'
  | 'followups'
  | 'pos_venda'
  | 'perdas'
  | 'matriz'
  | 'templates'
  | 'resultados';

export const MoutryxReativaView: React.FC<MoutryxReativaViewProps> = ({
  onOpenNewQuote,
}) => {
  const {
    clients,
    serviceOrders,
    quotes,
    properties,
    currentCompany,
    currentUserName,
    setActiveTab,
    logAction,
    addClient,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<ReativaSubTab>('radar_hoje');
  const [clientsViewMode, setClientsViewMode] = useState<'lista' | 'matriz'>('lista');
  const [pipelineViewMode, setPipelineViewMode] = useState<'kanban' | 'perdas'>('kanban');
  const [campaignsViewMode, setCampaignsViewMode] = useState<'campanhas' | 'pos_venda' | 'templates' | 'metricas'>('campanhas');

  // Modal "Quem Contatar Hoje"
  const [isWhoToContactModalOpen, setIsWhoToContactModalOpen] = useState(false);

  // Helper loader functions per tenant
  const loadCustomFunnelStages = (compId: string): Record<string, ReactivationFunnelStage> => {
    try {
      const saved = localStorage.getItem(`moutryx_reactiva_funnel_${compId}`);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  };

  const loadProspects = (compId: string): Prospect[] => {
    try {
      const saved = localStorage.getItem(`moutryx_reactiva_prospects_${compId}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    return generateSeedProspects(compId);
  };

  const loadOpportunities = (compId: string): CommercialOpportunity[] => {
    try {
      const saved = localStorage.getItem(`moutryx_reactiva_opps_${compId}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    return generateSeedOpportunities(compId);
  };

  const loadFollowUps = (compId: string): FollowUpItem[] => {
    try {
      const saved = localStorage.getItem(`moutryx_reactiva_followups_${compId}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    return generateSeedFollowUps(compId);
  };

  const loadPostSales = (compId: string): PostSaleRecord[] => {
    try {
      const saved = localStorage.getItem(`moutryx_reactiva_postsales_${compId}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    return generateSeedPostSales(compId);
  };

  const loadReferrals = (compId: string): ReferralItem[] => {
    try {
      const saved = localStorage.getItem(`moutryx_reactiva_referrals_${compId}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    return generateSeedReferrals(compId);
  };

  const loadCampaigns = (compId: string): ReactivationCampaign[] => {
    try {
      const saved = localStorage.getItem(`moutryx_reactiva_campaigns_${compId}`);
      if (saved) return JSON.parse(saved);
    } catch {}
    if (compId === 'comp-1') {
      return [
        {
          id: 'camp-sample-1',
          companyId: 'comp-1',
          title: '🌱 Janela de Fungicida e Dessecação Safrinha 2026',
          objective: 'Resgate de clientes inativos entre 60 e 120 dias com histórico de milho e soja',
          targetCrop: 'Milho Safrinha / Soja',
          targetRegion: 'Sorriso / Médio-Norte MT',
          templateId: 'tpl-fungicida-safrinha',
          templateTitle: '🌾 Janela de Fungicida / Inseticida',
          baseMessage: '',
          clients: [
            {
              clientId: 'client-5',
              clientName: 'Fazenda Boa Esperança / Agro Guimarães',
              contactName: 'Rogério Guimarães',
              whatsapp: '(66) 99822-4411',
              city: 'Ipiranga do Norte',
              lastCrop: 'Milho',
              daysInactive: 75,
              reactivationScore: 88,
              funnelStage: 'contatado',
            },
            {
              clientId: 'client-6',
              clientName: 'Fazenda Vale do Cerrado / Irmãos Zanatta',
              contactName: 'Marcos Zanatta',
              whatsapp: '(66) 99933-7766',
              city: 'Tapurah',
              lastCrop: 'Soja',
              daysInactive: 110,
              reactivationScore: 82,
              funnelStage: 'selecionado',
            },
            {
              clientId: 'client-7',
              clientName: 'Sementes & Grãos Alvorada',
              contactName: 'Renato Teles',
              whatsapp: '(66) 99655-2233',
              city: 'Sorriso',
              lastCrop: 'Soja',
              daysInactive: 145,
              reactivationScore: 68,
              funnelStage: 'selecionado',
            },
          ],
          createdAt: '2026-08-14T10:00:00Z',
          updatedAt: '2026-08-14T10:00:00Z',
          status: 'em_andamento',
          totalSelected: 3,
          totalContacted: 1,
          totalInterested: 0,
          totalQuotes: 0,
          totalReactivated: 0,
          estimatedPotentialValue: 41200,
          recoveredValue: 0,
        },
      ];
    }
    return [];
  };

  // Track currently loaded company ID in state
  const loadedCompanyIdRef = React.useRef<string>(currentCompany.id);

  // Custom client funnel overrides persisted in localStorage
  const [customFunnelStages, setCustomFunnelStages] = useState<Record<string, ReactivationFunnelStage>>(() =>
    loadCustomFunnelStages(currentCompany.id)
  );

  // Prospects State
  const [prospects, setProspects] = useState<Prospect[]>(() => loadProspects(currentCompany.id));

  // Commercial Opportunities State
  const [opportunities, setOpportunities] = useState<CommercialOpportunity[]>(() => loadOpportunities(currentCompany.id));

  // Follow-ups State
  const [followUps, setFollowUps] = useState<FollowUpItem[]>(() => loadFollowUps(currentCompany.id));

  // Post-Sale Records State
  const [postSales, setPostSales] = useState<PostSaleRecord[]>(() => loadPostSales(currentCompany.id));

  // Referrals State
  const [referrals, setReferrals] = useState<ReferralItem[]>(() => loadReferrals(currentCompany.id));

  // Campaigns persisted in localStorage
  const [campaigns, setCampaigns] = useState<ReactivationCampaign[]>(() => loadCampaigns(currentCompany.id));

  // Switch company handler - safely reload states strictly for the new tenant
  useEffect(() => {
    if (loadedCompanyIdRef.current !== currentCompany.id) {
      loadedCompanyIdRef.current = currentCompany.id;
      setCustomFunnelStages(loadCustomFunnelStages(currentCompany.id));
      setProspects(loadProspects(currentCompany.id));
      setOpportunities(loadOpportunities(currentCompany.id));
      setFollowUps(loadFollowUps(currentCompany.id));
      setPostSales(loadPostSales(currentCompany.id));
      setReferrals(loadReferrals(currentCompany.id));
      setCampaigns(loadCampaigns(currentCompany.id));
    }
  }, [currentCompany.id]);

  // LocalStorage Sync - Guarded so state from one company is never written into another company's key
  useEffect(() => {
    if (loadedCompanyIdRef.current === currentCompany.id) {
      try {
        localStorage.setItem(`moutryx_reactiva_funnel_${currentCompany.id}`, JSON.stringify(customFunnelStages));
      } catch {}
    }
  }, [customFunnelStages, currentCompany.id]);

  useEffect(() => {
    if (loadedCompanyIdRef.current === currentCompany.id) {
      try {
        localStorage.setItem(`moutryx_reactiva_prospects_${currentCompany.id}`, JSON.stringify(prospects));
      } catch {}
    }
  }, [prospects, currentCompany.id]);

  useEffect(() => {
    if (loadedCompanyIdRef.current === currentCompany.id) {
      try {
        localStorage.setItem(`moutryx_reactiva_opps_${currentCompany.id}`, JSON.stringify(opportunities));
      } catch {}
    }
  }, [opportunities, currentCompany.id]);

  useEffect(() => {
    if (loadedCompanyIdRef.current === currentCompany.id) {
      try {
        localStorage.setItem(`moutryx_reactiva_followups_${currentCompany.id}`, JSON.stringify(followUps));
      } catch {}
    }
  }, [followUps, currentCompany.id]);

  useEffect(() => {
    if (loadedCompanyIdRef.current === currentCompany.id) {
      try {
        localStorage.setItem(`moutryx_reactiva_postsales_${currentCompany.id}`, JSON.stringify(postSales));
      } catch {}
    }
  }, [postSales, currentCompany.id]);

  useEffect(() => {
    if (loadedCompanyIdRef.current === currentCompany.id) {
      try {
        localStorage.setItem(`moutryx_reactiva_referrals_${currentCompany.id}`, JSON.stringify(referrals));
      } catch {}
    }
  }, [referrals, currentCompany.id]);

  useEffect(() => {
    if (loadedCompanyIdRef.current === currentCompany.id) {
      try {
        localStorage.setItem(`moutryx_reactiva_campaigns_${currentCompany.id}`, JSON.stringify(campaigns));
      } catch {}
    }
  }, [campaigns, currentCompany.id]);

  // Direct WhatsApp Modal State
  const [selectedClientForWhatsApp, setSelectedClientForWhatsApp] =
    useState<ReactivationClientSummary | null>(null);

  // Campaign Creation Modal State
  const [isCampaignModalOpen, setIsCampaignModalOpen] = useState(false);
  const [selectedClientsForCampaign, setSelectedClientsForCampaign] = useState<
    ReactivationClientSummary[]
  >([]);

  // Compute all client summaries reactively
  const clientSummaries: ReactivationClientSummary[] = useMemo(() => {
    const compClients = clients.filter((c) => c.companyId === currentCompany.id);
    return compClients.map((client) =>
      buildClientReactivationSummary(
        client,
        serviceOrders,
        quotes,
        properties,
        customFunnelStages
      )
    );
  }, [clients, serviceOrders, quotes, properties, currentCompany.id, customFunnelStages]);

  // Compute overall metrics
  const metrics = useMemo(() => {
    return calculateReactivationMetrics(clientSummaries);
  }, [clientSummaries]);

  // Handlers
  const handleUpdateFunnelStage = (clientId: string, newStage: ReactivationFunnelStage, messageSent?: string) => {
    setCustomFunnelStages((prev) => ({
      ...prev,
      [clientId]: newStage,
    }));

    const client = clientSummaries.find((c) => c.clientId === clientId);
    if (client) {
      logAction(
        'Atualizou Funil de Reativação',
        'Reativação Comercial',
        clientId,
        `Cliente "${client.clientName}" movido para estágio: [${newStage}]`
      );
    }
  };

  const handleOpenDirectWhatsApp = (
    clientOrPhone: ReactivationClientSummary | string,
    messageText?: string
  ) => {
    if (typeof clientOrPhone === 'string') {
      const cleanPhone = clientOrPhone.replace(/\D/g, '');
      const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(messageText || '')}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      setSelectedClientForWhatsApp(clientOrPhone);
    }
  };

  const handleOpenCreateCampaignModal = (selectedClients: ReactivationClientSummary[]) => {
    setSelectedClientsForCampaign(selectedClients.length > 0 ? selectedClients : clientSummaries.filter(c => c.daysSinceLastService >= 30));
    setIsCampaignModalOpen(true);
  };

  const handleCreateCampaign = (
    newCampaignData: Omit<ReactivationCampaign, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const newCamp: ReactivationCampaign = {
      ...newCampaignData,
      id: `camp-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setCampaigns((prev) => [newCamp, ...prev]);
    setActiveSubTab('campanhas');
    logAction(
      'Criou Campanha de Reativação',
      'Reativação Comercial',
      newCamp.id,
      `Campanha "${newCamp.title}" com ${newCamp.clients.length} produtores selecionados`
    );
  };

  const handleDeleteCampaign = (id: string) => {
    setCampaigns((prev) => prev.filter((c) => c.id !== id));
  };

  const handleUpdateCampaignStatus = (
    id: string,
    status: ReactivationCampaign['status']
  ) => {
    setCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status, updatedAt: new Date().toISOString() } : c))
    );
  };

  const handleUpdateCampaignClientStage = (
    campaignId: string,
    clientId: string,
    newStage: ReactivationFunnelStage,
    customMessage?: string
  ) => {
    const nowIso = new Date().toISOString();
    setCampaigns((prev) =>
      prev.map((camp) => {
        if (camp.id !== campaignId) return camp;
        const updatedClients = camp.clients.map((cli) => {
          if (cli.clientId !== clientId) return cli;
          return {
            ...cli,
            funnelStage: newStage,
            ...(customMessage ? { customMessage } : {}),
            ...(newStage === 'whatsapp_aberto' ? { whatsappOpenedAt: nowIso } : {}),
            ...(newStage === 'contatado' ? { contactedAt: nowIso } : {}),
            ...(newStage === 'declinado' ? { isIgnored: true } : {}),
          };
        });
        return {
          ...camp,
          clients: updatedClients,
          totalContacted: updatedClients.filter((c) => c.funnelStage !== 'selecionado' && c.funnelStage !== 'whatsapp_aberto' && !c.isIgnored).length,
          totalInterested: updatedClients.filter((c) => c.funnelStage === 'interessado' || c.funnelStage === 'orcamento' || c.funnelStage === 'reativado_contratado').length,
          totalQuotes: updatedClients.filter((c) => c.funnelStage === 'orcamento' || c.funnelStage === 'reativado_contratado').length,
          totalReactivated: updatedClients.filter((c) => c.funnelStage === 'reativado_contratado').length,
          updatedAt: nowIso,
        };
      })
    );
    handleUpdateFunnelStage(clientId, newStage, customMessage);
  };

  const handleGenerateQuoteForClient = (clientId: string, quoteData?: any) => {
    handleUpdateFunnelStage(clientId, 'orcamento');
    const client = clientSummaries.find((c) => c.clientId === clientId);
    if (onOpenNewQuote) {
      onOpenNewQuote(clientId, {
        crop: quoteData?.crop || client?.lastCrop || 'Soja',
        areaHa: quoteData?.areaHa || client?.totalHectares || 150,
        pricePerHa: quoteData?.pricePerHa || 65,
        serviceType: quoteData?.serviceType || (client?.lastCrop?.toLowerCase().includes('milho')
          ? 'Pulverização de Fungicida + Inseticida'
          : 'Dessecação Pré-Plantio / Fungicida'),
        notes: quoteData?.notes || `Proposta comercial gerada via MOUTRYX REATIVA para ${client?.clientName || 'Produtor'}.`,
      });
    } else {
      setActiveTab('orcamentos');
    }
  };

  // Prospect Handlers
  const handleAddProspect = (newProspect: Prospect) => {
    const prospectWithCompany: Prospect = {
      ...newProspect,
      companyId: currentCompany.id,
    };
    setProspects((prev) => [prospectWithCompany, ...prev]);
    logAction(
      'Cadastrou Novo Prospecto',
      'Reativação Comercial',
      prospectWithCompany.id,
      `Lead "${prospectWithCompany.producerName}" (${prospectWithCompany.farmName}) cadastrado no CRM`
    );
  };

  const handleUpdateProspect = (id: string, updates: Partial<Prospect>) => {
    setProspects((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates, updatedAt: new Date().toISOString().split('T')[0] } : p))
    );
  };

  const handleDeleteProspect = (id: string) => {
    setProspects((prev) => prev.filter((p) => p.id !== id));
  };

  const handleConvertToClient = (prospect: Prospect) => {
    const createdClient = addClient({
      companyId: currentCompany.id,
      name: prospect.producerName,
      document: '',
      phone: prospect.phone,
      email: '',
      city: prospect.city,
      state: prospect.state,
      responsibleName: prospect.producerName,
      notes: `Convertido de lead do CRM MOUTRYX REATIVA. Fazenda: ${prospect.farmName}. Culturas: ${prospect.crops.join(', ')}. Origem: ${prospect.leadSource}`,
      status: 'ativo',
    });

    handleUpdateProspect(prospect.id, {
      status: 'convertido',
      stage: 'fechado',
    });

    logAction(
      'Converteu Lead em Cliente',
      'Reativação Comercial',
      prospect.id,
      `Lead "${prospect.producerName}" convertido com sucesso em cliente oficial da base`
    );
  };

  // Opportunity Handlers
  const handleAddOpportunity = (newOpp: Partial<CommercialOpportunity>) => {
    const opp: CommercialOpportunity = {
      id: newOpp.id || `opp-${Date.now()}`,
      companyId: currentCompany.id,
      entityType: newOpp.entityType || 'cliente',
      clientId: newOpp.clientId,
      prospectId: newOpp.prospectId,
      title: newOpp.title || 'Nova Oportunidade',
      producerName: newOpp.producerName || 'Produtor',
      farmName: newOpp.farmName || 'Fazenda',
      phone: newOpp.phone || '(66) 99999-0000',
      whatsapp: newOpp.whatsapp || '(66) 99999-0000',
      city: newOpp.city || currentCompany.city || 'Sorriso',
      state: newOpp.state || currentCompany.state || 'MT',
      crop: newOpp.crop || 'Soja',
      serviceType: newOpp.serviceType || 'Pulverização com Drone',
      areaHa: newOpp.areaHa || 250,
      estimatedPotentialValue: newOpp.estimatedPotentialValue || 15000,
      stage: newOpp.stage || 'interesse',
      opportunityScore: newOpp.opportunityScore || 80,
      nextBestAction: newOpp.nextBestAction || 'Apresentar proposta de voo',
      nextBestActionReason: newOpp.nextBestActionReason || 'Oportunidade gerada pelo sistema',
      responsibleName: currentUserName || 'Lucas Moura',
      createdAt: new Date().toISOString().split('T')[0],
      updatedAt: new Date().toISOString().split('T')[0],
      isAtRisk: false,
    };

    setOpportunities((prev) => [opp, ...prev]);
    setActiveSubTab('funil_pipeline');
  };

  const handleUpdateOpportunityStage = (
    id: string,
    newStage: CommercialFunnelStage,
    lostReason?: LostReason,
    lostReasonDetails?: string
  ) => {
    setOpportunities((prev) =>
      prev.map((o) =>
        o.id === id
          ? {
              ...o,
              stage: newStage,
              ...(lostReason ? { lostReason, lostReasonDetails } : {}),
              updatedAt: new Date().toISOString().split('T')[0],
            }
          : o
      )
    );
  };

  const handleUpdateProspectStage = (
    id: string,
    newStage: CommercialFunnelStage,
    lostReason?: LostReason,
    lostReasonDetails?: string
  ) => {
    setProspects((prev) =>
      prev.map((p) =>
        p.id === id
          ? {
              ...p,
              stage: newStage,
              ...(newStage === 'perdido' ? { status: 'descartado' as const, lostReason, lostReasonDetails } : {}),
              updatedAt: new Date().toISOString().split('T')[0],
            }
          : p
      )
    );
  };

  // Follow-up Handlers
  const handleAddFollowUp = (item: FollowUpItem) => {
    const followUpWithCompany: FollowUpItem = {
      ...item,
      companyId: currentCompany.id,
    };
    setFollowUps((prev) => [followUpWithCompany, ...prev]);
  };

  const handleUpdateFollowUp = (id: string, updates: Partial<FollowUpItem>) => {
    setFollowUps((prev) => prev.map((f) => (f.id === id ? { ...f, ...updates } : f)));
  };

  const handleDeleteFollowUp = (id: string) => {
    setFollowUps((prev) => prev.filter((f) => f.id !== id));
  };

  // Post-Sale & Referral Handlers
  const handleAddPostSale = (record: PostSaleRecord) => {
    const recordWithCompany: PostSaleRecord = {
      ...record,
      companyId: currentCompany.id,
    };
    setPostSales((prev) => [recordWithCompany, ...prev]);
  };

  const handleAddReferral = (item: ReferralItem) => {
    const referralWithCompany: ReferralItem = {
      ...item,
      companyId: currentCompany.id,
    };
    setReferrals((prev) => [referralWithCompany, ...prev]);
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl relative overflow-hidden">
        <div className="space-y-1.5 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-black tracking-wide bg-gradient-to-r from-emerald-500 to-teal-400 text-slate-950 shadow-md shadow-emerald-500/20">
              MOUTRYX REATIVA 2.0
            </span>
            <span className="text-xs text-slate-400 font-medium flex items-center gap-1">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Motor Comercial Vertical para Drones Agrícolas • 100% WhatsApp Oficial
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Motor Comercial e CRM de Drones Agrícolas
          </h1>

          <p className="text-xs sm:text-sm text-slate-400 max-w-3xl leading-relaxed">
            Responda diariamente: quem contatar, o que oferecer, qual a próxima ação, quanto dinheiro está em jogo e feche mais áreas de pulverização com zero atrito.
          </p>
        </div>

        {/* Global Summary Badge */}
        <div className="flex items-center gap-3 bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <TrendingUp className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[11px] text-slate-400 block font-medium">Recuperável em Jogo</span>
            <strong className="text-base font-black text-emerald-400">
              R$ {metrics.estimatedRecoverableRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
            </strong>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs Bar */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveSubTab('radar_hoje')}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'radar_hoje'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Flame className="w-4 h-4" />
          <span>Radar Comercial (Hoje)</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('prospeccao')}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'prospeccao'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Prospecção & Leads</span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-slate-900/50 text-white font-bold ml-0.5">
            {prospects.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('funil_pipeline')}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'funil_pipeline'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Pipeline Comercial</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('radar_clientes')}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'radar_clientes'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Target className="w-4 h-4" />
          <span>Base & Reativação</span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-slate-900/50 text-white font-bold ml-0.5">
            {metrics.totalInactiveClients}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('followups')}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'followups'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Follow-ups & Riscos</span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-slate-900/50 text-white font-bold ml-0.5">
            {followUps.filter((f) => f.status === 'pendente').length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('campanhas')}
          className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-bold text-xs transition-all whitespace-nowrap cursor-pointer ${
            activeSubTab === 'campanhas'
              ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800'
          }`}
        >
          <Send className="w-4 h-4" />
          <span>Campanhas & Pós-Venda</span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] bg-slate-900/50 text-white font-bold ml-0.5">
            {campaigns.length}
          </span>
        </button>
      </div>

      {/* Main Tab Content Switching */}
      {activeSubTab === 'radar_hoje' && (
        <CommercialRadarTodayView
          clientSummaries={clientSummaries}
          prospects={prospects}
          opportunities={opportunities}
          followUps={followUps}
          company={currentCompany}
          responsibleName={currentUserName || 'Lucas Moura'}
          onNavigateToTab={(tab) => {
            if (tab === 'matriz') {
              setActiveSubTab('radar_clientes');
              setClientsViewMode('matriz');
            } else if (tab === 'perdas') {
              setActiveSubTab('funil_pipeline');
              setPipelineViewMode('perdas');
            } else if (tab === 'pos_venda') {
              setActiveSubTab('campanhas');
              setCampaignsViewMode('pos_venda');
            } else if (tab === 'templates') {
              setActiveSubTab('campanhas');
              setCampaignsViewMode('templates');
            } else {
              setActiveSubTab(tab as ReativaSubTab);
            }
          }}
          onOpenDirectWhatsApp={handleOpenDirectWhatsApp}
          onGenerateQuote={handleGenerateQuoteForClient}
        />
      )}

      {activeSubTab === 'prospeccao' && (
        <ProspectsManagementView
          prospects={prospects}
          company={currentCompany}
          responsibleName={currentUserName || 'Lucas Moura'}
          onAddProspect={handleAddProspect}
          onUpdateProspect={handleUpdateProspect}
          onDeleteProspect={handleDeleteProspect}
          onConvertToClient={handleConvertToClient}
          onGenerateQuote={handleGenerateQuoteForClient}
        />
      )}

      {activeSubTab === 'radar_clientes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Target className="w-4 h-4 text-emerald-400" />
              <span>Modo de Visualização:</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => setClientsViewMode('lista')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  clientsViewMode === 'lista'
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Lista & Score
              </button>
              <button
                type="button"
                onClick={() => setClientsViewMode('matriz')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  clientsViewMode === 'matriz'
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Matriz Estratégica 2x2
              </button>
            </div>
          </div>

          {clientsViewMode === 'lista' ? (
            <ReactivationRadarView
              clientSummaries={clientSummaries}
              metrics={metrics}
              company={currentCompany}
              onOpenDirectWhatsApp={handleOpenDirectWhatsApp}
              onOpenCreateCampaign={handleOpenCreateCampaignModal}
              onUpdateFunnelStage={handleUpdateFunnelStage}
              onGenerateQuote={handleGenerateQuoteForClient}
              onOpenWhoToContactModal={() => setIsWhoToContactModalOpen(true)}
            />
          ) : (
            <CommercialOpportunityMatrix
              clientSummaries={clientSummaries}
              onOpenDirectWhatsApp={handleOpenDirectWhatsApp}
              onGenerateQuote={handleGenerateQuoteForClient}
            />
          )}
        </div>
      )}

      {activeSubTab === 'funil_pipeline' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300">
              <Layers className="w-4 h-4 text-emerald-400" />
              <span>Visão do Funil:</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800">
              <button
                type="button"
                onClick={() => setPipelineViewMode('kanban')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  pipelineViewMode === 'kanban'
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Quadro Kanban
              </button>
              <button
                type="button"
                onClick={() => setPipelineViewMode('perdas')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  pipelineViewMode === 'perdas'
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Relatório de Perdas
              </button>
            </div>
          </div>

          {pipelineViewMode === 'kanban' ? (
            <CommercialKanbanView
              opportunities={opportunities}
              prospects={prospects}
              clientSummaries={clientSummaries}
              company={currentCompany}
              responsibleName={currentUserName || 'Lucas Moura'}
              onUpdateOpportunityStage={handleUpdateOpportunityStage}
              onUpdateProspectStage={handleUpdateProspectStage}
              onOpenDirectWhatsApp={(phone, text) => {
                const url = `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
                window.open(url, '_blank', 'noopener,noreferrer');
              }}
              onGenerateQuote={handleGenerateQuoteForClient}
            />
          ) : (
            <CommercialLossReportView
              opportunities={opportunities}
              prospects={prospects}
            />
          )}
        </div>
      )}

      {activeSubTab === 'followups' && (
        <FollowUpsAndRisksView
          followUps={followUps}
          opportunities={opportunities}
          company={currentCompany}
          responsibleName={currentUserName || 'Lucas Moura'}
          onAddFollowUp={handleAddFollowUp}
          onUpdateFollowUp={handleUpdateFollowUp}
          onDeleteFollowUp={handleDeleteFollowUp}
        />
      )}

      {activeSubTab === 'campanhas' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 overflow-x-auto">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 whitespace-nowrap">
              <Send className="w-4 h-4 text-emerald-400" />
              <span>Módulo:</span>
            </div>
            <div className="flex items-center gap-1.5 bg-slate-950 p-1 rounded-lg border border-slate-800 whitespace-nowrap">
              <button
                type="button"
                onClick={() => setCampaignsViewMode('campanhas')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  campaignsViewMode === 'campanhas'
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Disparos em Massa
              </button>
              <button
                type="button"
                onClick={() => setCampaignsViewMode('pos_venda')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  campaignsViewMode === 'pos_venda'
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Pós-Venda & Indicações
              </button>
              <button
                type="button"
                onClick={() => setCampaignsViewMode('templates')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  campaignsViewMode === 'templates'
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Mensagens & Scripts
              </button>
              <button
                type="button"
                onClick={() => setCampaignsViewMode('metricas')}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all cursor-pointer ${
                  campaignsViewMode === 'metricas'
                    ? 'bg-emerald-500 text-slate-950 shadow-xs'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Resultados & ROI
              </button>
            </div>
          </div>

          {campaignsViewMode === 'campanhas' && (
            <ReactivationCampaignsView
              campaigns={campaigns}
              clientSummaries={clientSummaries}
              company={currentCompany}
              responsibleName={currentUserName || 'Lucas Moura'}
              onOpenCreateCampaignModal={() => handleOpenCreateCampaignModal([])}
              onDeleteCampaign={handleDeleteCampaign}
              onUpdateCampaignStatus={handleUpdateCampaignStatus}
              onOpenDirectWhatsApp={handleOpenDirectWhatsApp}
              onUpdateCampaignClientStage={handleUpdateCampaignClientStage}
              onGenerateQuote={handleGenerateQuoteForClient}
            />
          )}

          {campaignsViewMode === 'pos_venda' && (
            <PostSalesAndReferralsView
              postSales={postSales}
              referrals={referrals}
              clientSummaries={clientSummaries}
              company={currentCompany}
              responsibleName={currentUserName || 'Lucas Moura'}
              onAddPostSale={handleAddPostSale}
              onAddReferral={handleAddReferral}
              onCreateOpportunity={handleAddOpportunity}
            />
          )}

          {campaignsViewMode === 'templates' && (
            <ReactivationTemplatesLibrary
              company={currentCompany}
              responsibleName={currentUserName || 'Lucas Moura'}
            />
          )}

          {campaignsViewMode === 'metricas' && (
            <CommercialResultsDashboard
              metrics={metrics}
              clientSummaries={clientSummaries}
              campaigns={campaigns}
            />
          )}
        </div>
      )}

      {/* Direct WhatsApp Modal */}
      <ReactivationDirectModal
        isOpen={!!selectedClientForWhatsApp}
        onClose={() => setSelectedClientForWhatsApp(null)}
        client={selectedClientForWhatsApp}
        company={currentCompany}
        responsibleName={currentUserName || 'Lucas Moura'}
        onUpdateFunnelStage={handleUpdateFunnelStage}
        onGenerateQuote={handleGenerateQuoteForClient}
      />

      {/* Who To Contact Today Modal */}
      <WhoToContactTodayModal
        isOpen={isWhoToContactModalOpen}
        onClose={() => setIsWhoToContactModalOpen(false)}
        clientSummaries={clientSummaries}
        company={currentCompany}
        responsibleName={currentUserName || 'Lucas Moura'}
        onOpenDirectWhatsApp={handleOpenDirectWhatsApp}
        onGenerateQuote={handleGenerateQuoteForClient}
        onUpdateFunnelStage={handleUpdateFunnelStage}
      />

      {/* Create Campaign Modal */}
      <ReactivationCampaignModal
        isOpen={isCampaignModalOpen}
        onClose={() => setIsCampaignModalOpen(false)}
        selectedClients={selectedClientsForCampaign}
        companyId={currentCompany.id}
        company={currentCompany}
        responsibleName={currentUserName || 'Lucas Moura'}
        onCreateCampaign={handleCreateCampaign}
      />
    </div>
  );
};
