import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { AccountReceivable, AccountPayable } from '../../types';
import {
  Wallet,
  DollarSign,
  TrendingUp,
  TrendingDown,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Plus,
  Search,
  Filter,
  Check,
  Percent,
  Sparkles,
  Plane,
  Users,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const FinancialView: React.FC = () => {
  const {
    accountsReceivable,
    accountsPayable,
    settleAccountReceivable,
    settleAccountPayable,
    serviceOrders,
    drones,
    clients,
    metrics,
    currentCompany,
    activeTab: globalTab,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'visao_geral' | 'receber' | 'pagar' | 'rentabilidade'>(() => {
    if (globalTab === 'pagar' || globalTab === 'contas_pagar') return 'pagar';
    if (globalTab === 'receber' || globalTab === 'contas_receber') return 'receber';
    if (globalTab === 'rentabilidade') return 'rentabilidade';
    return 'visao_geral';
  });

  React.useEffect(() => {
    if (globalTab === 'pagar' || globalTab === 'contas_pagar') setActiveTab('pagar');
    else if (globalTab === 'receber' || globalTab === 'contas_receber') setActiveTab('receber');
    else if (globalTab === 'rentabilidade') setActiveTab('rentabilidade');
    else if (globalTab === 'financeiro') setActiveTab('visao_geral');
  }, [globalTab]);

  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [search, setSearch] = useState<string>('');

  const filteredReceivables = accountsReceivable.filter((r) => {
    if (filterStatus !== 'all' && r.status !== filterStatus) return false;
    if (
      search &&
      !r.clientName.toLowerCase().includes(search.toLowerCase()) &&
      !r.osNumber.toLowerCase().includes(search.toLowerCase()) &&
      !r.description.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const filteredPayables = accountsPayable.filter((p) => {
    if (filterStatus !== 'all' && p.status !== filterStatus) return false;
    if (
      search &&
      !p.supplierName.toLowerCase().includes(search.toLowerCase()) &&
      !p.description.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  const handleSettleReceivable = (id: string, clientName: string) => {
    settleAccountReceivable(id, 'PIX');
    confetti({ particleCount: 80, spread: 70, origin: { y: 0.6 } });
  };

  const handleSettlePayable = (id: string) => {
    settleAccountPayable(id);
    confetti({ particleCount: 50, spread: 60, origin: { y: 0.7 } });
  };

  // Dynamic profitability by Drone
  const droneProfitability = React.useMemo(() => {
    return drones.map((d) => {
      const droneOS = serviceOrders.filter((os) => os.droneId === d.id && os.status !== 'cancelado');
      const totalHa = droneOS.reduce((acc, os) => acc + (os.actualAreaSprayedHa || os.areaHa || 0), 0);
      const revenue = droneOS.reduce((acc, os) => acc + (os.finalAmount || 0), 0);
      const cost = droneOS.reduce((acc, os) => acc + (os.estimatedCost || 0), 0);
      const net = revenue - cost;
      const marginPerHa = totalHa > 0 ? net / totalHa : 0;
      return {
        id: d.id,
        model: d.model,
        code: d.serialNumber || d.model,
        totalHa,
        flightHours: d.flightHours || 0,
        revenue,
        marginPerHa,
        marginPercent: revenue > 0 ? (net / revenue) * 100 : 0,
      };
    });
  }, [drones, serviceOrders]);

  // Dynamic profitability by Client
  const clientProfitability = React.useMemo(() => {
    return clients.map((c) => {
      const clientOS = serviceOrders.filter((os) => os.clientId === c.id && os.status !== 'cancelado');
      const totalHa = clientOS.reduce((acc, os) => acc + (os.actualAreaSprayedHa || os.areaHa || 0), 0);
      const revenue = clientOS.reduce((acc, os) => acc + (os.finalAmount || 0), 0);
      const cost = clientOS.reduce((acc, os) => acc + (os.estimatedCost || 0), 0);
      const net = revenue - cost;
      const marginPercent = revenue > 0 ? (net / revenue) * 100 : 0;
      return {
        id: c.id,
        name: c.name,
        city: c.city || 'Regional',
        state: c.state || 'BR',
        totalHa,
        revenue,
        marginPercent,
      };
    }).sort((a, b) => b.revenue - a.revenue);
  }, [clients, serviceOrders]);

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Wallet className="h-6 w-6 text-[#2F6B3F]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#17211C]">Módulo Financeiro & Contas</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Controle de contas a receber, contas a pagar e rentabilidade operacional consolidada
          </p>
        </div>
      </div>

      {/* Financial Summary Bento */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-2xl border border-emerald-200 bg-white shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Total Recebido</span>
            <TrendingUp className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-xl font-black text-emerald-700">
            R$ {metrics.totalReceived.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[10px] text-slate-500">Liquidado na conta</span>
        </div>

        <div className="p-4 rounded-2xl border border-[#5F8F4E]/30 bg-white shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Contas a Receber</span>
            <Clock className="h-4 w-4 text-[#2F6B3F]" />
          </div>
          <p className="mt-2 text-xl font-black text-[#2F6B3F]">
            R$ {metrics.totalReceivablePending.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[10px] text-slate-500">A vencer nos próximos dias</span>
        </div>

        <div className="p-4 rounded-2xl border border-rose-200 bg-rose-50/40 shadow-xs">
          <div className="flex items-center justify-between text-xs text-rose-700 font-semibold">
            <span>Vencidos (Inadimplência)</span>
            <AlertTriangle className="h-4 w-4 text-rose-600" />
          </div>
          <p className="mt-2 text-xl font-black text-rose-700">
            R$ {metrics.totalReceivableOverdue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
          <span className="text-[10px] text-rose-600">Ação de cobrança recomendada</span>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="flex items-center justify-between text-xs text-slate-500 font-semibold">
            <span>Margem Líquida</span>
            <Percent className="h-4 w-4 text-[#2F6B3F]" />
          </div>
          <p className="mt-2 text-xl font-black text-[#17211C]">
            {metrics.averageMarginPercent > 0 ? `${metrics.averageMarginPercent}%` : '0%'}
          </p>
          <span className="text-[10px] text-slate-500">
            {metrics.averageMarginPerHa > 0 ? `R$ ${metrics.averageMarginPerHa.toFixed(2)}/ha margem` : 'Sem dados de margem'}
          </span>
        </div>
      </div>

      {/* Sub-tabs Navigation */}
      <div className="flex items-center border-b border-slate-200 gap-4 overflow-x-auto">
        <button
          onClick={() => {
            setActiveTab('visao_geral');
            setFilterStatus('all');
          }}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'visao_geral' ? 'border-[#2F6B3F] text-[#2F6B3F]' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Visão Geral & Fluxo
        </button>

        <button
          onClick={() => {
            setActiveTab('receber');
            setFilterStatus('all');
          }}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'receber' ? 'border-[#2F6B3F] text-[#2F6B3F]' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          A Receber ({accountsReceivable.length})
        </button>

        <button
          onClick={() => {
            setActiveTab('pagar');
            setFilterStatus('all');
          }}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'pagar' ? 'border-[#2F6B3F] text-[#2F6B3F]' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          A Pagar ({accountsPayable.length})
        </button>

        <button
          onClick={() => setActiveTab('rentabilidade')}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 whitespace-nowrap cursor-pointer ${
            activeTab === 'rentabilidade' ? 'border-[#2F6B3F] text-[#2F6B3F]' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Rentabilidade por Drone & Cliente
        </button>
      </div>

      {/* TAB 0: VISÃO GERAL */}
      {activeTab === 'visao_geral' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Próximos Recebimentos */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-emerald-600" />
                  <h3 className="font-extrabold text-sm text-[#17211C]">Próximos Recebimentos</h3>
                </div>
                <button
                  onClick={() => setActiveTab('receber')}
                  className="text-xs font-bold text-[#2F6B3F] hover:underline cursor-pointer"
                >
                  Ver todos ({accountsReceivable.filter(r => r.status !== 'pago').length}) →
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {accountsReceivable.filter(r => r.status !== 'pago').slice(0, 4).map((rec) => (
                  <div key={rec.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-800">{rec.clientName}</p>
                      <p className="text-[11px] text-slate-500">{rec.osNumber} • Vencimento: {rec.dueDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-[#2F6B3F]">
                        R$ {rec.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                      <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${
                        rec.status === 'vencido' ? 'bg-rose-100 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {rec.status}
                      </span>
                    </div>
                  </div>
                ))}
                {accountsReceivable.filter(r => r.status !== 'pago').length === 0 && (
                  <p className="py-4 text-xs text-slate-500 text-center">Nenhum recebimento pendente no momento.</p>
                )}
              </div>
            </div>

            {/* Próximos Pagamentos */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <TrendingDown className="h-5 w-5 text-rose-600" />
                  <h3 className="font-extrabold text-sm text-[#17211C]">Próximos Pagamentos & Despesas</h3>
                </div>
                <button
                  onClick={() => setActiveTab('pagar')}
                  className="text-xs font-bold text-[#2F6B3F] hover:underline cursor-pointer"
                >
                  Ver todos ({accountsPayable.filter(p => p.status !== 'pago').length}) →
                </button>
              </div>

              <div className="divide-y divide-slate-100">
                {accountsPayable.filter(p => p.status !== 'pago').slice(0, 4).map((pay) => (
                  <div key={pay.id} className="py-3 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-slate-800">{pay.supplierName}</p>
                      <p className="text-[11px] text-slate-500">{pay.description} • Vencimento: {pay.dueDate}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-black text-rose-700">
                        R$ {pay.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                      </p>
                      <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        {pay.category}
                      </span>
                    </div>
                  </div>
                ))}
                {accountsPayable.filter(p => p.status !== 'pago').length === 0 && (
                  <p className="py-4 text-xs text-slate-500 text-center">Nenhum pagamento pendente no momento.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 1: CONTAS A RECEBER */}
      {activeTab === 'receber' && (
        <div className="space-y-4">
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-[#2F6B3F]" />
              <span>
                <strong>Automação MOUTRYX:</strong> Ao clicar em <strong>"Dar Baixa"</strong> no recebimento de uma OS, a comissão do respectivo piloto é automaticamente liberada para aprovação e repasse!
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-bold uppercase text-[10px]">
                  <th className="py-3 px-4">Cliente / Descrição</th>
                  <th className="py-3 px-4">OS Vinculada</th>
                  <th className="py-3 px-4">Vencimento</th>
                  <th className="py-3 px-4">Valor Total</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredReceivables.map((rec) => (
                  <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-extrabold text-slate-900 block">{rec.clientName}</span>
                      <span className="text-[11px] text-slate-500">{rec.description}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="font-bold text-[#2F6B3F]">{rec.osNumber}</span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {rec.dueDate}
                    </td>

                    <td className="py-3.5 px-4 font-black text-sm text-slate-900">
                      R$ {rec.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${
                          rec.status === 'pago'
                            ? 'bg-emerald-100 text-emerald-800'
                            : rec.status === 'vencido'
                            ? 'bg-rose-100 text-rose-800 animate-pulse'
                            : 'bg-emerald-50 text-[#2F6B3F] border border-emerald-200'
                        }`}
                      >
                        {rec.status === 'pago' ? 'Recebido' : rec.status === 'vencido' ? 'Vencido' : 'Pendente'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {rec.status !== 'pago' ? (
                        <button
                          onClick={() => handleSettleReceivable(rec.id, rec.clientName)}
                          className="rounded-lg bg-[#2F6B3F] hover:bg-[#245431] text-white font-bold px-3 py-1.5 text-xs transition-colors shadow-xs cursor-pointer border border-[#5F8F4E]/30"
                        >
                          Dar Baixa (Recebido)
                        </button>
                      ) : (
                        <span className="text-emerald-700 font-bold text-xs flex items-center justify-end gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Baixado em {rec.paymentDate || 'hoje'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CONTAS A PAGAR */}
      {activeTab === 'pagar' && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-bold uppercase text-[10px]">
                  <th className="py-3 px-4">Fornecedor / Favorecido</th>
                  <th className="py-3 px-4">Categoria / Centro de Custo</th>
                  <th className="py-3 px-4">Vencimento</th>
                  <th className="py-3 px-4">Valor</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredPayables.map((pay) => (
                  <tr key={pay.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-extrabold text-slate-900 block">{pay.supplierName}</span>
                      <span className="text-[11px] text-slate-500">{pay.description}</span>
                    </td>

                    <td className="py-3.5 px-4">
                      <span className="bg-slate-100 px-2 py-0.5 rounded text-[11px] font-semibold text-slate-700 border border-slate-200">
                        {pay.category.toUpperCase()} • {pay.costCenter}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-slate-700 font-medium">
                      {pay.dueDate}
                    </td>

                    <td className="py-3.5 px-4 font-black text-sm text-slate-900">
                      R$ {pay.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </td>

                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-black uppercase ${
                          pay.status === 'pago' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {pay.status === 'pago' ? 'Pago' : 'Pendente'}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right">
                      {pay.status !== 'pago' ? (
                        <button
                          onClick={() => handleSettlePayable(pay.id)}
                          className="rounded-lg bg-[#2F6B3F] hover:bg-[#245431] text-white font-bold px-3 py-1.5 text-xs transition-colors shadow-xs cursor-pointer border border-[#5F8F4E]/30"
                        >
                          Registrar Pagamento
                        </button>
                      ) : (
                        <span className="text-emerald-700 font-bold text-xs">✓ Pago em {pay.paymentDate || 'hoje'}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: RENTABILIDADE POR DRONE & CLIENTE */}
      {activeTab === 'rentabilidade' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Plane className="h-5 w-5 text-[#2F6B3F]" />
              <h3 className="font-extrabold text-sm text-[#17211C]">Rentabilidade por Drone</h3>
            </div>
            <div className="space-y-3 text-xs">
              {droneProfitability.map((dp) => (
                <div key={dp.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-800">{dp.model} ({dp.code})</p>
                    <p className="text-slate-500">{dp.totalHa.toFixed(1)} ha aplicados • {dp.flightHours}h voo</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-emerald-700">
                      {dp.marginPerHa > 0 ? `R$ ${dp.marginPerHa.toFixed(2)}/ha margem` : 'R$ 0,00/ha'}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Faturamento: R$ {dp.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#2F6B3F]" />
              <h3 className="font-extrabold text-sm text-[#17211C]">Top Clientes por Volume & Margem</h3>
            </div>
            <div className="space-y-3 text-xs">
              {clientProfitability.slice(0, 5).map((cp) => (
                <div key={cp.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center">
                  <div>
                    <p className="font-bold text-slate-800">{cp.name}</p>
                    <p className="text-slate-500">{cp.city}/{cp.state} • {cp.totalHa.toFixed(1)} ha totais</p>
                  </div>
                  <div className="text-right">
                    <p className="font-black text-[#2F6B3F]">
                      R$ {cp.revenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </p>
                    <span className="text-[10px] text-emerald-700 font-bold bg-emerald-100 px-2 py-0.5 rounded">
                      {cp.marginPercent > 0 ? `${cp.marginPercent.toFixed(1)}% margem` : '0% margem'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
