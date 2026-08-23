import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Drone, Battery, MaintenanceRecord } from '../../types';
import {
  Plane,
  BatteryCharging,
  Wrench,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Zap,
  TrendingUp,
  X,
} from 'lucide-react';

export const FleetManagementView: React.FC = () => {
  const { drones, batteries, droneMaintenances, addMaintenanceRecord, updateBatteryCycles, activeTab: globalTab } = useApp();

  const [activeTab, setActiveTab] = useState<'drones' | 'baterias' | 'manutencoes'>(() => {
    if (globalTab === 'baterias') return 'baterias';
    if (globalTab === 'manutencao' || globalTab === 'manutencoes') return 'manutencoes';
    return 'drones';
  });

  React.useEffect(() => {
    if (globalTab === 'baterias') setActiveTab('baterias');
    else if (globalTab === 'manutencao' || globalTab === 'manutencoes') setActiveTab('manutencoes');
    else if (globalTab === 'drones') setActiveTab('drones');
  }, [globalTab]);
  const [isAddMaintenanceOpen, setIsAddMaintenanceOpen] = useState(false);
  const [selectedDroneId, setSelectedDroneId] = useState(drones[0]?.id || '');
  const [maintType, setMaintType] = useState<'preventiva' | 'corretiva' | 'inspecao' | 'troca_peca'>('preventiva');
  const [maintCost, setMaintCost] = useState(650);
  const [maintDesc, setMaintDesc] = useState('');
  const [maintProvider, setMaintProvider] = useState('Oficina Autorizada DJI Agro');

  const handleSaveMaintenance = (e: React.FormEvent) => {
    e.preventDefault();
    const drone = drones.find((d) => d.id === selectedDroneId);
    if (!drone) return;

    addMaintenanceRecord({
      droneId: selectedDroneId,
      droneModel: drone.model,
      date: new Date().toISOString().split('T')[0],
      type: maintType,
      cost: maintCost,
      flightHoursAtService: drone.flightHours,
      description: maintDesc || `Manutenção ${maintType} preventiva realizada`,
      provider: maintProvider,
      partsReplaced: ['Hélices CCW', 'Bicos Pulverizadores cerâmicos'],
    });

    setIsAddMaintenanceOpen(false);
    setMaintDesc('');
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Plane className="h-6 w-6 text-[#2F6B3F]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#17211C]">Gestão de Frota, Baterias & Manutenções</h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Controle de horas de voo, histórico de manutenções, saúde de células e ciclos de baterias
          </p>
        </div>

        <button
          onClick={() => setIsAddMaintenanceOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#2F6B3F] hover:bg-[#245431] text-white px-4 py-2.5 text-xs font-bold transition-colors shadow-md cursor-pointer border border-[#5F8F4E]/30"
        >
          <Wrench className="h-4 w-4" /> Registrar Manutenção
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center border-b border-slate-200 gap-4">
        <button
          onClick={() => setActiveTab('drones')}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeTab === 'drones' ? 'border-[#2F6B3F] text-[#2F6B3F]' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Drones ({drones.length})
        </button>

        <button
          onClick={() => setActiveTab('baterias')}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeTab === 'baterias' ? 'border-[#2F6B3F] text-[#2F6B3F]' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Baterias & Ciclos ({batteries.length})
        </button>

        <button
          onClick={() => setActiveTab('manutencoes')}
          className={`pb-3 text-xs font-bold transition-colors border-b-2 cursor-pointer ${
            activeTab === 'manutencoes' ? 'border-[#2F6B3F] text-[#2F6B3F]' : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          Histórico de Manutenções ({droneMaintenances.length})
        </button>
      </div>

      {/* TAB 1: DRONES */}
      {activeTab === 'drones' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {drones.map((drone) => (
            <div
              key={drone.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-[#2F6B3F]/50 transition-all space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">{drone.manufacturer}</span>
                  <h3 className="font-black text-base text-[#17211C]">{drone.model}</h3>
                  <span className="text-xs font-mono font-bold text-[#2F6B3F]">{drone.assetTag}</span>
                </div>

                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                    drone.status === 'em_operacao'
                      ? 'bg-emerald-100 text-[#2F6B3F] border border-emerald-200'
                      : drone.status === 'em_manutencao'
                      ? 'bg-amber-100 text-[#C6922E] border border-amber-200'
                      : 'bg-slate-100 text-slate-700 border border-slate-200'
                  }`}
                >
                  {drone.status.replace('_', ' ')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-semibold block text-[10px] uppercase">Horas de Voo</span>
                  <span className="font-black text-sm text-slate-900 mt-0.5 block">{drone.flightHours}h</span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-semibold block text-[10px] uppercase">Hectares Totais</span>
                  <span className="font-black text-sm text-[#2F6B3F] mt-0.5 block">{drone.accumulatedHectares} ha</span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-semibold block text-[10px] uppercase">Capacidade Tanque</span>
                  <span className="font-bold text-slate-800 mt-0.5 block">{drone.tankCapacityLiters} Litros</span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-slate-500 font-semibold block text-[10px] uppercase">Registro ANAC</span>
                  <span className="font-mono text-slate-800 mt-0.5 block truncate">{drone.anacRegistration}</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span>Próx. Revisão: {drone.nextMaintenanceHours}h</span>
                <span>Faltam {drone.nextMaintenanceHours - drone.flightHours}h</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: BATERIAS */}
      {activeTab === 'baterias' && (
        <div className="space-y-4">
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />
            <span>
              <strong>Alerta de Ciclos:</strong> Baterias com mais de 350 ciclos ou saúde abaixo de 80% devem ser monitoradas de perto para evitar perdas de sustentação em voo.
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {batteries.map((bat) => (
              <div
                key={bat.id}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">{bat.manufacturer}</span>
                    <h3 className="font-black text-base text-[#17211C]">{bat.identifier}</h3>
                    <span className="text-xs text-slate-500">{bat.model}</span>
                  </div>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                      bat.condition === 'excelente'
                        ? 'bg-emerald-100 text-emerald-800'
                        : bat.condition === 'boa'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {bat.condition.replace('_', ' ')}
                  </span>
                </div>

                {/* Battery Cycles & Health Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-600">Ciclos de Carga</span>
                    <span className="text-slate-900 font-bold">{bat.cycles} / {bat.maxRecommendedCycles}</span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${
                        bat.cycles > 300 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min((bat.cycles / bat.maxRecommendedCycles) * 100, 100)}%` }}
                    />
                  </div>

                  <div className="flex justify-between text-xs pt-1">
                    <span className="text-slate-500">Saúde Estimada:</span>
                    <span className="font-bold text-slate-800">{bat.healthPercent}%</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <span className="text-slate-500">Simular ciclo:</span>
                  <button
                    onClick={() => updateBatteryCycles(bat.id, bat.cycles + 1)}
                    className="rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold px-2.5 py-1 text-xs transition-colors"
                  >
                    +1 Ciclo de Voo
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: HISTÓRICO DE MANUTENÇÕES */}
      {activeTab === 'manutencoes' && (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-bold uppercase text-[10px]">
                <th className="py-3 px-4">Data</th>
                <th className="py-3 px-4">Equipamento</th>
                <th className="py-3 px-4">Tipo de Serviço</th>
                <th className="py-3 px-4">Descrição</th>
                <th className="py-3 px-4">Oficina / Técnico</th>
                <th className="py-3 px-4 text-right">Custo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {droneMaintenances.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-4 font-semibold text-slate-700">{m.date}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">{m.droneModel}</td>
                  <td className="py-3.5 px-4">
                    <span className="bg-slate-100 px-2 py-0.5 rounded text-[10px] font-bold text-slate-700 uppercase border border-slate-200">
                      {m.type.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 max-w-xs truncate">{m.description}</td>
                  <td className="py-3.5 px-4 text-slate-600">{m.provider}</td>
                  <td className="py-3.5 px-4 text-right font-black text-slate-900">
                    R$ {m.cost.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* MODAL: REGISTRAR MANUTENÇÃO */}
      {isAddMaintenanceOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl space-y-4 text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-[#2F6B3F] font-black text-sm">
                <Wrench className="h-5 w-5" /> Registrar Manutenção de Drone
              </div>
              <button onClick={() => setIsAddMaintenanceOpen(false)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveMaintenance} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Drone</label>
                <select
                  value={selectedDroneId}
                  onChange={(e) => setSelectedDroneId(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 font-bold focus:border-[#2F6B3F] focus:outline-hidden"
                >
                  {drones.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.model} ({d.assetTag}) - {d.flightHours}h
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Tipo</label>
                  <select
                    value={maintType}
                    onChange={(e) => setMaintType(e.target.value as 'preventiva' | 'corretiva' | 'inspecao' | 'troca_peca')}
                    className="w-full rounded-xl border border-slate-300 p-2.5 font-semibold focus:border-[#2F6B3F] focus:outline-hidden"
                  >
                    <option value="preventiva">Preventiva</option>
                    <option value="corretiva">Corretiva</option>
                    <option value="inspecao">Inspeção de Rotina</option>
                    <option value="troca_peca">Troca de Peça/Bicos</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Custo (R$)</label>
                  <input
                    type="number"
                    value={maintCost}
                    onChange={(e) => setMaintCost(parseFloat(e.target.value) || 0)}
                    className="w-full rounded-xl border border-slate-300 p-2.5 font-bold focus:border-[#2F6B3F] focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Oficina / Provedor</label>
                <input
                  type="text"
                  value={maintProvider}
                  onChange={(e) => setMaintProvider(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 focus:border-[#2F6B3F] focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Descrição dos Serviços Realizados</label>
                <textarea
                  rows={3}
                  value={maintDesc}
                  onChange={(e) => setMaintDesc(e.target.value)}
                  placeholder="Ex: Troca de hélices, limpeza dos motores e teste em bancada..."
                  className="w-full rounded-xl border border-slate-300 p-2.5 focus:border-[#2F6B3F] focus:outline-hidden"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddMaintenanceOpen(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#2F6B3F] hover:bg-[#245431] text-white px-4 py-2 text-xs font-bold shadow-md cursor-pointer border border-[#5F8F4E]/30"
                >
                  Salvar Registro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
