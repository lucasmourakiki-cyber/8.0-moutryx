import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { OccurrenceType } from '../../types';
import { MoutryxLogo } from '../common/MoutryxLogo';
import {
  Smartphone,
  Navigation,
  Play,
  Pause,
  CheckCircle,
  AlertTriangle,
  Camera,
  MapPin,
  Clock,
  Wind,
  Droplets,
  Thermometer,
  ShieldCheck,
  Plane,
  Layers,
  FileCheck2,
  X,
  ExternalLink,
  Receipt,
} from 'lucide-react';
import confetti from 'canvas-confetti';

export const FieldModeView: React.FC = () => {
  const {
    serviceOrders,
    updateServiceOrderStatus,
    registerFieldOccurrence,
    currentCompany,
    setIsFieldMode,
    setActiveTab,
  } = useApp();

  // Active / current service for pilot in field
  const currentOS =
    serviceOrders.find((os) => os.status === 'em_operacao') ||
    serviceOrders.find((os) => os.status === 'agendado') ||
    serviceOrders[0];

  const [operationState, setOperationState] = useState<'idle' | 'running' | 'paused' | 'finished'>(
    currentOS?.status === 'em_operacao' ? 'running' : 'idle'
  );

  const [checklist, setChecklist] = useState({
    bateriasCarregadas: true,
    calibracaoBicos: true,
    radarAtivado: true,
    areaLivreObstaculos: true,
    caldaHomogeneizada: true,
    ventoAbaixo10kmh: true,
  });

  const [isOccurrenceModalOpen, setIsOccurrenceModalOpen] = useState(false);
  const [occType, setOccType] = useState<'chuva' | 'vento_forte' | 'problema_tecnico' | 'falta_produto' | 'acesso_dificil' | 'outro'>('vento_forte');
  const [occDescription, setOccDescription] = useState('');
  const [occPhoto, setOccPhoto] = useState('');

  const [isCompletionModalOpen, setIsCompletionModalOpen] = useState(false);
  const [completedHectares, setCompletedHectares] = useState(currentOS?.areaHa || 86.42);
  const [completionNotes, setCompletionNotes] = useState('Aplicação concluída com excelente uniformidade de gota e sem deriva.');

  if (!currentOS) {
    return (
      <div className="p-8 text-center max-w-lg mx-auto space-y-4">
        <Smartphone className="h-12 w-12 text-[#2F6B3F] mx-auto" />
        <h2 className="text-xl font-bold text-[#17211C]">Nenhum Serviço Atribuído Hoje</h2>
        <p className="text-xs text-slate-500">Você não possui ordens de serviço pendentes para o dia de hoje.</p>
      </div>
    );
  }

  // Direct External GPS Navigation Links
  const openGoogleMaps = () => {
    const lat = currentOS.propertyCoords?.lat || -12.5422;
    const lng = currentOS.propertyCoords?.lng || -55.7214;
    window.open(`https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`, '_blank');
  };

  const openWaze = () => {
    const lat = currentOS.propertyCoords?.lat || -12.5422;
    const lng = currentOS.propertyCoords?.lng || -55.7214;
    window.open(`https://waze.com/ul?ll=${lat},${lng}&navigate=yes`, '_blank');
  };

  const handleStartService = () => {
    setOperationState('running');
    updateServiceOrderStatus(currentOS.id, 'em_operacao');
  };

  const handlePauseService = () => {
    setOperationState('paused');
    updateServiceOrderStatus(currentOS.id, 'pausado');
  };

  const handleResumeService = () => {
    setOperationState('running');
    updateServiceOrderStatus(currentOS.id, 'em_operacao');
  };

  const handleFinishService = () => {
    setIsCompletionModalOpen(true);
  };

  const handleConfirmCompletion = () => {
    updateServiceOrderStatus(currentOS.id, 'concluido', {
      actualAreaSprayedHa: completedHectares,
      notes: completionNotes,
      completedDate: new Date().toISOString().split('T')[0],
    });
    setOperationState('finished');
    setIsCompletionModalOpen(false);
    confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
  };

  const handleSaveOccurrence = () => {
    if (!occDescription.trim()) return;
    registerFieldOccurrence({
      companyId: currentOS.companyId,
      osId: currentOS.id,
      osNumber: currentOS.osNumber,
      pilotId: currentOS.pilotId,
      pilotName: currentOS.pilotName,
      type: occType,
      description: occDescription,
      photoUrl: occPhoto || undefined,
    });
    setIsOccurrenceModalOpen(false);
    setOccDescription('');
    setOccPhoto('');
  };

  return (
    <div className="p-3 sm:p-6 max-w-2xl mx-auto space-y-4">
      {/* Mobile Top Bar Badge */}
      <div className="flex items-center justify-between rounded-2xl bg-[#123C2A] p-4 text-white shadow-lg border border-[#5F8F4E]/30">
        <div className="flex items-center gap-3">
          <MoutryxLogo variant="icon" size="md" />
          <div>
            <h2 className="font-extrabold text-sm text-white">MODO CAMPO • OPERAÇÃO</h2>
            <p className="text-[11px] text-[#D8C7A3]">{currentCompany.tradeName || currentCompany.name}</p>
          </div>
        </div>

        <button
          onClick={() => setIsFieldMode(false)}
          className="rounded-lg border border-slate-700 bg-slate-800/80 px-2.5 py-1 text-xs text-slate-300 hover:text-white cursor-pointer"
        >
          Sair do Campo
        </button>
      </div>

      {/* SERVIÇO DE HOJE CARD */}
      <div className="rounded-2xl border-2 border-[#5F8F4E]/40 bg-white p-5 shadow-md space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <span className="text-[10px] font-black uppercase tracking-wider text-[#2F6B3F]">Serviço de Hoje</span>
            <h3 className="font-black text-lg text-[#17211C]">{currentOS.osNumber}</h3>
          </div>
          <span
            className={`rounded-full px-3 py-1 text-xs font-black uppercase ${
              operationState === 'running'
                ? 'bg-[#2F6B3F] text-white animate-pulse'
                : operationState === 'paused'
                ? 'bg-amber-500 text-white'
                : operationState === 'finished'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-200 text-slate-800'
            }`}
          >
            {operationState === 'running'
              ? 'EM VOO'
              : operationState === 'paused'
              ? 'PAUSADO'
              : operationState === 'finished'
              ? 'CONCLUÍDO'
              : 'AGENDADO'}
          </span>
        </div>

        {/* Structured Info Grid */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Cliente</span>
            <span className="font-extrabold text-slate-900 block mt-0.5">{currentOS.clientName}</span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Propriedade & Talhão</span>
            <span className="font-extrabold text-slate-900 block mt-0.5">
              {currentOS.propertyName} ({currentOS.talhaoName})
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Cultura & Área</span>
            <span className="font-extrabold text-slate-900 block mt-0.5">
              {currentOS.crop} • {currentOS.areaHa} ha
            </span>
          </div>

          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-500 font-bold uppercase block">Drone & Piloto</span>
            <span className="font-extrabold text-slate-900 block mt-0.5">
              {currentOS.droneModel} • {currentOS.pilotName}
            </span>
          </div>
        </div>

        {/* Live Weather Conditions Bar */}
        <div className="flex items-center justify-around rounded-xl bg-[#123C2A] p-3 text-white text-xs border border-[#5F8F4E]/30">
          <div className="flex items-center gap-1.5">
            <Thermometer className="h-4 w-4 text-amber-400" />
            <span>{currentOS.weatherConditions?.temperature ? `${currentOS.weatherConditions.temperature} °C` : 'Temp: Em medição'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Wind className="h-4 w-4 text-[#D8C7A3]" />
            <span>{currentOS.weatherConditions?.windSpeedKmh ? `${currentOS.weatherConditions.windSpeedKmh} km/h` : 'Vento: Calmo'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Droplets className="h-4 w-4 text-[#5F8F4E]" />
            <span>{currentOS.weatherConditions?.humidity ? `${currentOS.weatherConditions.humidity}% UR` : 'UR: Ideal'}</span>
          </div>
        </div>

        {/* Fitossanitário Products List */}
        <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-200 text-xs space-y-2">
          <span className="font-bold text-emerald-900 text-[11px] block">
            Produtos Vinculados à Calda (Base AGROFIT/MAPA):
          </span>
          {currentOS.products && currentOS.products.length > 0 ? (
            currentOS.products.map((p, idx) => (
              <div key={idx} className="flex justify-between bg-white p-2 rounded-lg border border-emerald-200 text-slate-800 font-medium">
                <span>{p.commercialName} ({p.activeIngredient})</span>
                <span className="font-bold text-emerald-800">{p.dosePerHa} {p.unit} (Total: {p.plannedTotalQty} L)</span>
              </div>
            ))
          ) : (
            <p className="text-slate-500 italic">Calda padrão conforme orientação agronômica do produtor.</p>
          )}
        </div>

        {/* GPS NAVIGATION BUTTONS: GOOGLE MAPS & WAZE */}
        <div className="grid grid-cols-2 gap-2 pt-1">
          <button
            onClick={openGoogleMaps}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#2F6B3F] hover:bg-[#245431] text-white py-3 text-xs font-bold shadow-xs transition-colors cursor-pointer border border-[#5F8F4E]/30"
          >
            <MapPin className="h-4 w-4" /> Google Maps
          </button>
          <button
            onClick={openWaze}
            className="flex items-center justify-center gap-2 rounded-xl bg-[#123C2A] hover:bg-[#0B251A] text-[#D8C7A3] py-3 text-xs font-bold shadow-xs transition-colors cursor-pointer border border-[#5F8F4E]/40"
          >
            <Navigation className="h-4 w-4" /> Abrir no Waze
          </button>
        </div>

        {/* PRE-FLIGHT CHECKLIST */}
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2">
          <span className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-[#2F6B3F]" /> Checklist de Segurança Pré-Voo
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <label className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={checklist.bateriasCarregadas}
                onChange={(e) => setChecklist({ ...checklist, bateriasCarregadas: e.target.checked })}
                className="h-4 w-4 text-[#2F6B3F] rounded"
              />
              Baterias 100% carregadas
            </label>
            <label className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={checklist.calibracaoBicos}
                onChange={(e) => setChecklist({ ...checklist, calibracaoBicos: e.target.checked })}
                className="h-4 w-4 text-[#2F6B3F] rounded"
              />
              Bicos calibrados / Vazão OK
            </label>
            <label className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={checklist.radarAtivado}
                onChange={(e) => setChecklist({ ...checklist, radarAtivado: e.target.checked })}
                className="h-4 w-4 text-[#2F6B3F] rounded"
              />
              Radar e desvio de obstáculo OK
            </label>
            <label className="flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={checklist.ventoAbaixo10kmh}
                onChange={(e) => setChecklist({ ...checklist, ventoAbaixo10kmh: e.target.checked })}
                className="h-4 w-4 text-[#2F6B3F] rounded"
              />
              Vento e clima adequados
            </label>
          </div>
        </div>

        {/* PRIMARY OPERATION ACTION BUTTONS */}
        <div className="space-y-2 pt-2">
          {operationState === 'idle' && (
            <button
              onClick={handleStartService}
              className="w-full flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#2F6B3F] to-[#5F8F4E] text-white py-4 text-sm font-black shadow-lg hover:opacity-95 transition-all cursor-pointer"
            >
              <Play className="h-5 w-5 fill-current" /> INICIAR SERVIÇO NO CAMPO
            </button>
          )}

          {operationState === 'running' && (
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handlePauseService}
                className="flex items-center justify-center gap-2 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white py-3.5 text-xs font-black shadow-md transition-colors cursor-pointer"
              >
                <Pause className="h-4 w-4 fill-current" /> PAUSAR OPERAÇÃO
              </button>
              <button
                onClick={handleFinishService}
                className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 text-xs font-black shadow-md transition-colors cursor-pointer"
              >
                <CheckCircle className="h-4 w-4" /> FINALIZAR SERVIÇO
              </button>
            </div>
          )}

          {operationState === 'paused' && (
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleResumeService}
                className="flex items-center justify-center gap-2 rounded-2xl bg-[#2F6B3F] hover:bg-[#245431] text-white py-3.5 text-xs font-black shadow-md transition-colors cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" /> RETOMAR VOO
              </button>
              <button
                onClick={handleFinishService}
                className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white py-3.5 text-xs font-black shadow-md transition-colors"
              >
                <CheckCircle className="h-4 w-4" /> FINALIZAR
              </button>
            </div>
          )}

          {operationState === 'finished' && (
            <div className="p-3 bg-emerald-100 text-emerald-900 rounded-xl text-center font-bold text-xs">
              ✓ Serviço Finalizado com Sucesso! Relatório e comissão encaminhados para validação.
            </div>
          )}

          {/* OCORRÊNCIA BUTTON */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              onClick={() => setIsOccurrenceModalOpen(true)}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-rose-300 bg-rose-50 hover:bg-rose-100 text-rose-800 py-2.5 text-xs font-bold transition-colors"
            >
              <AlertTriangle className="h-4 w-4 text-rose-600" /> Registrar Ocorrência
            </button>
            <button
              onClick={() => {
                setIsFieldMode(false);
                setActiveTab('notinhas');
              }}
              className="w-full flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 text-amber-900 py-2.5 text-xs font-bold transition-colors"
            >
              <Receipt className="h-4 w-4 text-amber-600" /> Foto da Notinha / Combustível
            </button>
          </div>
        </div>
      </div>

      {/* MODAL: REGISTRAR OCORRÊNCIA */}
      {isOccurrenceModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl space-y-4 text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-rose-700 font-black text-sm">
                <AlertTriangle className="h-5 w-5" /> Registrar Ocorrência em Campo
              </div>
              <button onClick={() => setIsOccurrenceModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Tipo de Ocorrência</label>
                <select
                  value={occType}
                  onChange={(e) => setOccType(e.target.value as OccurrenceType)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 font-semibold text-slate-800 focus:outline-hidden"
                >
                  <option value="vento_forte">Vento Forte / Rajadas (&gt; 12 km/h)</option>
                  <option value="chuva">Chuva / Umidade Excessiva</option>
                  <option value="problema_tecnico">Problema Técnico no Drone / Bateria</option>
                  <option value="falta_produto">Falta de Produto / Calda</option>
                  <option value="acesso_dificil">Problema de Acesso ao Talhão</option>
                  <option value="alteracao_area">Alteração de Área pelo Produtor</option>
                  <option value="outro">Outra Ocorrência</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Descrição Detalhada</label>
                <textarea
                  rows={3}
                  placeholder="Relate o que ocorreu no campo e as ações tomadas..."
                  value={occDescription}
                  onChange={(e) => setOccDescription(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-800 placeholder-slate-400 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Link ou Registro Fotográfico</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="URL da foto ou anexo..."
                    value={occPhoto}
                    onChange={(e) => setOccPhoto(e.target.value)}
                    className="flex-1 rounded-xl border border-slate-300 p-2.5 text-xs"
                  />
                  <button
                    type="button"
                    className="rounded-xl border border-slate-300 p-2.5 text-slate-600 hover:bg-slate-50"
                  >
                    <Camera className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsOccurrenceModalOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveOccurrence}
                className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-bold shadow-md"
              >
                Salvar Ocorrência
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: COMPROVAÇÃO DE EXECUÇÃO / FINALIZAÇÃO */}
      {isCompletionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="relative w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl space-y-4 text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2 text-emerald-700 font-black text-sm">
                <CheckCircle className="h-5 w-5" /> Comprovação de Execução do Serviço
              </div>
              <button onClick={() => setIsCompletionModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Hectares Efetivamente Realizados</label>
                <input
                  type="number"
                  step="0.01"
                  value={completedHectares}
                  onChange={(e) => setCompletedHectares(parseFloat(e.target.value) || 0)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 font-bold text-slate-800"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Observações Operacionais Finais</label>
                <textarea
                  rows={3}
                  value={completionNotes}
                  onChange={(e) => setCompletionNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-slate-800"
                />
              </div>

              <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-[11px] text-emerald-900">
                Ao confirmar a execução, a OS será marcada como concluída e enviada para faturamento. Sua comissão será liberada quando o cliente efetuar o pagamento.
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setIsCompletionModalOpen(false)}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-600"
              >
                Voltar
              </button>
              <button
                onClick={handleConfirmCompletion}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 text-xs font-bold shadow-md"
              >
                Confirmar e Finalizar OS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
