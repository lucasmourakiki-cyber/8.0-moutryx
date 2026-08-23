import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Pilot } from '../../types';
import {
  Users,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Award,
  FileCheck2,
  DollarSign,
  Phone,
  Mail,
  ShieldCheck,
  Plane,
} from 'lucide-react';

export const PilotsView: React.FC = () => {
  const { pilots, serviceOrders, pilotCommissions } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredPilots = pilots.filter((p) => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (
      search &&
      !p.name.toLowerCase().includes(search.toLowerCase()) &&
      !p.city.toLowerCase().includes(search.toLowerCase()) &&
      !p.contractType.toLowerCase().includes(search.toLowerCase())
    ) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Users className="h-6 w-6 text-[#2F6B3F]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#17211C]">Pilotos & Equipe de Campo</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Modelos de contratação (CLT, PJ, Freela, Parceria), regras de comissionamento e habilitações (CAAR / ANAC)
          </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[280px]">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Buscar por piloto, cidade, tipo de contrato..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:border-[#2F6B3F] focus:outline-hidden"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 focus:outline-hidden"
          >
            <option value="all">Todos os Status</option>
            <option value="ativo">Ativo</option>
            <option value="em_voo">Em Voo</option>
            <option value="folga">Folga</option>
            <option value="afastado">Afastado</option>
            <option value="inativo">Inativo</option>
          </select>
        </div>

        <span className="text-xs text-slate-500 font-semibold">{filteredPilots.length} pilotos listados</span>
      </div>

      {/* Pilots Grid or Empty State */}
      {filteredPilots.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 p-8 space-y-3">
          <Users className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">Nenhum piloto encontrado</p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Não foram localizados registros com os filtros atuais.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredPilots.map((pilot) => {
            const pilotOrders = serviceOrders.filter((os) => os.pilotId === pilot.id);
            const totalPaidCommissions = pilotCommissions
              .filter((c) => c.pilotId === pilot.id && c.status === 'paga')
              .reduce((sum, c) => sum + c.commissionAmount, 0);

            return (
              <div
                key={pilot.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#2F6B3F]/50 transition-all space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#2F6B3F] to-[#123C2A] text-[#D8C7A3] font-black text-sm border border-[#5F8F4E]/30">
                      {pilot.name.split(' ').map((n) => n[0]).join('').substring(0, 2)}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-[#17211C]">{pilot.name}</h3>
                      <p className="text-[11px] text-slate-500">{pilot.city}/{pilot.state}</p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                      pilot.status === 'ativo'
                        ? 'bg-emerald-100 text-emerald-800'
                        : pilot.status === 'em_voo'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {pilot.status.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Badges / Contract Type */}
                <div className="flex flex-wrap gap-1.5 text-[11px]">
                  <span className="bg-slate-100 text-slate-700 font-bold px-2 py-0.5 rounded border border-slate-200">
                    Contrato: {pilot.contractType.toUpperCase()}
                  </span>
                  <span className="bg-emerald-50 text-[#2F6B3F] font-bold px-2 py-0.5 rounded border border-emerald-200">
                    {pilot.commissionModel.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 font-semibold block text-[10px] uppercase">Hectares Aplicados</span>
                    <span className="font-black text-sm text-slate-900 mt-0.5 block">{pilot.totalHectaresSprayed} ha</span>
                  </div>

                  <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                    <span className="text-slate-500 font-semibold block text-[10px] uppercase">Comissões Pagas</span>
                    <span className="font-black text-sm text-emerald-700 mt-0.5 block">
                      R$ {totalPaidCommissions.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>

                {/* Certifications & CAAR */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 flex items-center gap-1">
                      <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Certificado CAAR:
                    </span>
                    <span className="font-bold text-slate-800">{pilot.caarNumber || 'Não informado'}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Validade CAAR:</span>
                    <span className="font-medium text-slate-700">{pilot.caarValidity || 'Não informado'}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500">
                    <span>Validade CNH:</span>
                    <span className="font-medium text-slate-700">{pilot.cnhValidity || 'Não informado'}</span>
                  </div>
                </div>

                {/* Contact info */}
                <div className="text-xs text-slate-600 space-y-1 pt-1">
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" /> {pilot.phone}
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-400" /> {pilot.email}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
