import React, { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Sparkles,
  Plane,
  TrendingUp,
  DollarSign,
  Layers,
  ChevronRight,
  Play,
  Bot,
  Percent,
  Calendar,
  BatteryCharging,
  ArrowUpRight,
  Palette,
  Wand2,
  Target,
  MessageCircle,
} from 'lucide-react';

interface DashboardViewProps {
  onOpenCopilot: () => void;
  onOpenIntelligence: () => void;
  onOpenNewQuote: () => void;
  onOpenNewOS: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenCopilot,
  onOpenIntelligence,
  onOpenNewQuote,
  onOpenNewOS,
}) => {
  const {
    currentCompany,
    metrics,
    droneIAScore,
    drones,
    batteries,
    serviceOrders,
    setActiveTab,
    setIsFieldMode,
  } = useApp();

  const operatingDrones = useMemo(() => drones.filter((d) => d.status === 'em_operacao'), [drones]);
  const availableDrones = useMemo(() => drones.filter((d) => d.status === 'disponivel'), [drones]);

  const todayOS = useMemo(
    () => {
      const todayStr = new Date().toISOString().split('T')[0];
      return serviceOrders
        .filter((os) => os.scheduledDate === todayStr || os.status === 'em_operacao' || os.status === 'agendado')
        .slice(0, 5);
    },
    [serviceOrders]
  );

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* 1. COMPACT HERO SUMMARY BANNER */}
      <div className="relative overflow-hidden rounded-2xl border border-[#2F6B3F]/40 bg-[#123C2A] p-5 sm:p-6 shadow-sm text-white">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-[#5F8F4E] animate-pulse" />
              <span className="text-xs font-bold text-[#D8C7A3] uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="h-3.5 w-3.5" /> MOUTRYX Gestão Aeroagrícola
              </span>
            </div>

            <h1 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
              Olá, {currentCompany.ownerName.split(' ')[0]}. Operação com{' '}
              <span className="text-[#D8C7A3]">{metrics.totalHectaresApplied.toFixed(1)} ha</span> aplicados e margem média de{' '}
              <span className="text-emerald-400">{metrics.averageMarginPercent}%</span>.
            </h1>
          </div>

          <div className="flex items-center gap-2.5 w-full md:w-auto shrink-0">
            <button
              onClick={onOpenIntelligence}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 rounded-xl bg-[#2F6B3F] hover:bg-[#245431] text-white px-4 py-2 text-xs font-bold transition-all border border-[#5F8F4E]/40 shadow-xs cursor-pointer"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#D8C7A3]" />
              <span>Análise Estratégica</span>
            </button>
            <button
              onClick={onOpenCopilot}
              className="flex-1 md:flex-none flex items-center justify-center gap-1.5 rounded-xl border border-[#2F6B3F]/40 bg-[#0B251A] hover:bg-[#2F6B3F]/25 text-slate-200 px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer"
            >
              <Bot className="h-3.5 w-3.5 text-[#D8C7A3]" />
              <span>Copiloto</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2. CORE METRICS STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Área Aplicada</span>
            <Layers className="h-4 w-4 text-[#2F6B3F]" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 tracking-tight">
            {metrics.totalHectaresApplied.toFixed(1)} <span className="text-xs text-slate-500 font-normal">ha</span>
          </p>
          <p className="mt-1 text-[11px] text-[#2F6B3F] font-bold flex items-center gap-0.5">
            <ArrowUpRight className="h-3 w-3" /> +180 ha na safra
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Faturamento</span>
            <DollarSign className="h-4 w-4 text-[#2F6B3F]" />
          </div>
          <p className="mt-2 text-xl font-black text-slate-900 tracking-tight">
            R$ {metrics.totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Ticket: R$ {metrics.ticketMedio.toLocaleString('pt-BR', { minimumFractionDigits: 0 })}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Custo Médio / ha</span>
            <TrendingUp className="h-4 w-4 text-[#C6922E]" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 tracking-tight">
            R$ {metrics.averageCostPerHa.toFixed(2)}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            Margem: R$ {metrics.averageMarginPerHa.toFixed(2)}/ha
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Frota Ativa</span>
            <Plane className="h-4 w-4 text-[#2F6B3F]" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900 tracking-tight">
            {metrics.fleetUtilizationPercent}%
          </p>
          <p className="mt-1 text-[11px] text-[#2F6B3F] font-bold">
            {operatingDrones.length} em voo • {availableDrones.length} livres
          </p>
        </div>
      </div>

      {/* 3. OPERATIONAL PIPELINE & DRONE IA SCORE */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Operational Pipeline */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-sm text-slate-900">Status dos Serviços</h2>
              <button
                onClick={() => setActiveTab('ordens_servico')}
                className="text-xs font-bold text-[#2F6B3F] hover:underline flex items-center gap-1 cursor-pointer"
              >
                Ver Todas as OS <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-slate-50 p-3 border border-slate-200">
                <span className="text-[11px] font-semibold text-slate-500">Agendados</span>
                <p className="text-xl font-black text-slate-800 mt-1">{metrics.scheduledServicesCount}</p>
                <span className="text-[10px] text-slate-400">Prontos p/ campo</span>
              </div>
              <div className="rounded-xl bg-emerald-50/70 p-3 border border-[#5F8F4E]/30">
                <span className="text-[11px] font-bold text-[#2F6B3F]">Em Operação</span>
                <p className="text-xl font-black text-[#123C2A] mt-1">{metrics.activeServicesCount}</p>
                <span className="text-[10px] text-[#2F6B3F]">Pilotos em voo</span>
              </div>
              <div className="rounded-xl bg-amber-50 p-3 border border-amber-200">
                <span className="text-[11px] font-semibold text-amber-700">Faturados</span>
                <p className="text-xl font-black text-amber-900 mt-1">
                  {serviceOrders.filter((os) => os.status === 'faturado').length}
                </p>
                <span className="text-[10px] text-amber-600">A receber</span>
              </div>
              <div className="rounded-xl bg-emerald-50 p-3 border border-emerald-200">
                <span className="text-[11px] font-semibold text-emerald-700">Pagos / Liquidados</span>
                <p className="text-xl font-black text-emerald-900 mt-1">
                  {serviceOrders.filter((os) => os.status === 'pago').length}
                </p>
                <span className="text-[10px] text-emerald-600">Comissões liberadas</span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total a receber em aberto: <strong className="text-slate-800">R$ {metrics.totalReceivablePending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong></span>
            <button
              onClick={() => setActiveTab('financeiro')}
              className="text-[#2F6B3F] font-bold hover:underline cursor-pointer"
            >
              Fluxo de Caixa →
            </button>
          </div>
        </div>

        {/* Right: MOUTRYX Score */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-bold text-[#2F6B3F] uppercase tracking-wider">Índice Operacional</span>
                <h2 className="font-black text-base text-slate-900">MOUTRYX SCORE</h2>
              </div>
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#123C2A] text-[#D8C7A3] font-black text-lg shadow-sm border border-[#2F6B3F]/40">
                {droneIAScore.overallScore}
              </div>
            </div>

            {/* Score Bars */}
            <div className="mt-4 space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between mb-0.5">
                  <span className="text-slate-600 font-medium">Produtividade</span>
                  <span className="font-bold text-slate-800">{droneIAScore.productivityScore}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-[#2F6B3F]" style={{ width: `${droneIAScore.productivityScore}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-0.5">
                  <span className="text-slate-600 font-medium">Margem Operacional</span>
                  <span className="font-bold text-slate-800">{droneIAScore.marginScore}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-[#5F8F4E]" style={{ width: `${droneIAScore.marginScore}%` }} />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-0.5">
                  <span className="text-slate-600 font-medium">Frota & Baterias</span>
                  <span className="font-bold text-slate-800">{droneIAScore.fleetUtilizationScore}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full bg-[#D8C7A3]" style={{ width: `${droneIAScore.fleetUtilizationScore}%` }} />
                </div>
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('drone_score')}
            className="mt-4 w-full rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold py-2 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Ver Detalhes do Score <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* MOUTRYX REATIVA & CREATIVE PROMO BANNERS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* REATIVA BANNER */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-950 via-slate-900 to-slate-900 p-5 text-white shadow-sm border border-emerald-500/40 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500 text-slate-950 font-black shadow-md shrink-0">
              <Target className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30">
                  REATIVAÇÃO COMERCIAL
                </span>
                <h3 className="text-sm font-black text-white">MOUTRYX REATIVA</h3>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Recupere clientes inativos na carteira com mensagens estratégicas prontas para WhatsApp oficial.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('reativa')}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-4 py-2.5 text-xs font-black transition-all cursor-pointer shadow-md"
          >
            <MessageCircle className="h-4 w-4 fill-current" /> Abrir Radar de Reativação
          </button>
        </div>

        {/* CREATIVE BANNER */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#123C2A] via-[#1b4e38] to-[#123C2A] p-5 text-white shadow-sm border border-emerald-800/40 flex flex-col justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D8C7A3] text-[#123C2A] font-black shadow-md shrink-0">
              <Palette className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#D8C7A3] bg-white/10 px-2 py-0.5 rounded">
                  MARKETING & VENDAS
                </span>
                <h3 className="text-sm font-black text-white">MOUTRYX CREATIVE</h3>
              </div>
              <p className="text-xs text-slate-200 mt-1">
                Crie artes profissionais e campanhas prontas para Instagram, Stories e WhatsApp em 2 minutos.
              </p>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('creative')}
            className="flex items-center justify-center gap-1.5 rounded-xl bg-[#D8C7A3] hover:bg-white text-[#123C2A] px-4 py-2.5 text-xs font-black transition-all cursor-pointer shadow-md"
          >
            <Wand2 className="h-4 w-4" /> Acessar Creative
          </button>
        </div>
      </div>

      {/* 4. TODAY'S FIELD OPERATIONS & FLEET STATUS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Active Operations */}
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#2F6B3F]" />
              <h2 className="font-extrabold text-sm text-slate-900">Operações do Dia</h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onOpenNewOS}
                className="rounded-xl bg-[#2F6B3F] hover:bg-[#245431] text-white text-xs font-bold px-3.5 py-1.5 transition-colors cursor-pointer border border-[#5F8F4E]/30"
              >
                + Nova OS
              </button>
              <button
                onClick={onOpenNewQuote}
                className="rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold px-3.5 py-1.5 transition-colors cursor-pointer"
              >
                + Orçamento
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {todayOS.map((os) => (
              <div
                key={os.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between rounded-xl border border-slate-200 bg-slate-50/50 p-3 hover:bg-white hover:border-slate-300 transition-all gap-2.5"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl font-bold text-xs shrink-0 ${
                      os.status === 'em_operacao'
                        ? 'bg-[#2F6B3F] text-white animate-pulse'
                        : os.status === 'concluido' || os.status === 'faturado' || os.status === 'pago'
                        ? 'bg-[#5F8F4E] text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {os.status === 'em_operacao' ? 'VOO' : 'OS'}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-xs text-slate-900">{os.osNumber}</span>
                      <span className="text-xs font-semibold text-slate-700">• {os.clientName}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                          os.status === 'em_operacao'
                            ? 'bg-emerald-100 text-emerald-800'
                            : os.status === 'faturado'
                            ? 'bg-amber-100 text-amber-800'
                            : os.status === 'pago'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {os.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500 mt-0.5">
                      {os.propertyName} • {os.crop} ({os.areaHa} ha) • Piloto: <strong>{os.pilotName}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    onClick={() => {
                      setIsFieldMode(true);
                      setActiveTab('modo_campo');
                    }}
                    className="flex items-center gap-1 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 px-2.5 py-1 text-xs font-bold transition-colors cursor-pointer"
                  >
                    <Play className="h-3 w-3" /> Modo Campo
                  </button>
                  <button
                    onClick={() => setActiveTab('ordens_servico')}
                    className="rounded-xl border border-slate-200 bg-white hover:bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
                  >
                    Detalhes
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Fleet & Battery Health */}
        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-sm text-slate-900">Drones em Campo ({drones.length})</h2>
              <button onClick={() => setActiveTab('drones')} className="text-xs text-[#2F6B3F] font-bold hover:underline cursor-pointer">
                Gerenciar
              </button>
            </div>

            <div className="space-y-2">
              {drones.map((drone) => (
                <div key={drone.id} className="flex items-center justify-between rounded-xl bg-slate-50 p-2.5 border border-slate-200">
                  <div className="flex items-center gap-2">
                    <Plane className="h-3.5 w-3.5 text-[#2F6B3F]" />
                    <span className="font-bold text-xs text-slate-900">{drone.model} ({drone.assetTag})</span>
                  </div>

                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase ${
                      drone.status === 'em_operacao'
                        ? 'bg-emerald-100 text-emerald-800'
                        : drone.status === 'em_manutencao'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}
                  >
                    {drone.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/50 p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-1.5 text-amber-900 font-bold text-xs">
                <BatteryCharging className="h-4 w-4 text-[#C6922E]" />
                <span>Ciclos de Bateria</span>
              </div>
              <button onClick={() => setActiveTab('drones')} className="text-[10px] text-amber-800 font-semibold hover:underline cursor-pointer">
                Ver todas
              </button>
            </div>

            <div className="space-y-1.5 text-xs">
              {batteries.slice(0, 2).map((bat) => (
                <div key={bat.id} className="flex items-center justify-between bg-white p-2 rounded-lg border border-amber-200">
                  <span className="font-semibold text-slate-800">{bat.identifier} ({bat.cycles} ciclos)</span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800">
                    {bat.healthPercent}% Saúde
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
