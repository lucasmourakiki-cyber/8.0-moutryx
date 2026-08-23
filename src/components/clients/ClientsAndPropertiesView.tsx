import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { Client, Property, Talhao } from '../../types';
import {
  Users,
  MapPin,
  Plus,
  Search,
  Navigation,
  Phone,
  Mail,
  Calendar,
  Layers,
  FlaskConical,
  Compass,
  FileUp,
  Copy,
  Check,
  Sprout,
  Building2,
  X,
  FileText,
  Upload,
} from 'lucide-react';

export const ClientsAndPropertiesView: React.FC = () => {
  const {
    clients,
    properties,
    talhoes,
    crops,
    addClient,
    addProperty,
    addTalhao,
    currentCompany,
    activeTab: globalTab,
  } = useApp();

  const [activeTab, setActiveTab] = useState<'clientes' | 'propriedades' | 'talhoes'>(() => {
    if (globalTab === 'propriedades' || globalTab === 'fazendas') return 'propriedades';
    if (globalTab === 'talhoes') return 'talhoes';
    return 'clientes';
  });

  useEffect(() => {
    if (globalTab === 'propriedades' || globalTab === 'fazendas') {
      setActiveTab('propriedades');
    } else if (globalTab === 'talhoes') {
      setActiveTab('talhoes');
    } else if (globalTab === 'clientes') {
      setActiveTab('clientes');
    }
  }, [globalTab]);

  const [search, setSearch] = useState('');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(clients[0]?.id || null);
  const [propertyFilter, setPropertyFilter] = useState<string>('all');
  const [cropFilter, setCropFilter] = useState<string>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Modals
  const [isNewTalhaoOpen, setIsNewTalhaoOpen] = useState(false);
  const [isNewPropertyOpen, setIsNewPropertyOpen] = useState(false);
  const [isNewClientOpen, setIsNewClientOpen] = useState(false);
  const [isImportKmlOpen, setIsImportKmlOpen] = useState(false);

  // New Talhao form state
  const [newTalhaoName, setNewTalhaoName] = useState('');
  const [newTalhaoPropId, setNewTalhaoPropId] = useState(properties[0]?.id || '');
  const [newTalhaoCrop, setNewTalhaoCrop] = useState('Milho');
  const [newTalhaoStage, setNewTalhaoStage] = useState('V6 - Vegetativo');
  const [newTalhaoArea, setNewTalhaoArea] = useState('85.0');
  const [newTalhaoLat, setNewTalhaoLat] = useState('-12.5422');
  const [newTalhaoLng, setNewTalhaoLng] = useState('-55.7214');
  const [newTalhaoNotes, setNewTalhaoNotes] = useState('');

  // New Property form state
  const [newPropName, setNewPropName] = useState('');
  const [newPropClientId, setNewPropClientId] = useState(clients[0]?.id || '');
  const [newPropManager, setNewPropManager] = useState('');
  const [newPropPhone, setNewPropPhone] = useState('');
  const [newPropCity, setNewPropCity] = useState('Sorriso');
  const [newPropState, setNewPropState] = useState('MT');
  const [newPropArea, setNewPropArea] = useState('2500');
  const [newPropLat, setNewPropLat] = useState('-12.5422');
  const [newPropLng, setNewPropLng] = useState('-55.7214');
  const [newPropNotes, setNewPropNotes] = useState('');

  // New Client form state
  const [newClientName, setNewClientName] = useState('');
  const [newClientContact, setNewClientContact] = useState('');
  const [newClientDoc, setNewClientDoc] = useState('');
  const [newClientPhone, setNewClientPhone] = useState('');
  const [newClientEmail, setNewClientEmail] = useState('');
  const [newClientCity, setNewClientCity] = useState('Sorriso');
  const [newClientState, setNewClientState] = useState('MT');
  const [newClientType, setNewClientType] = useState<'pj' | 'pf'>('pj');

  const filteredClients = clients.filter((c) => {
    const q = search.toLowerCase();
    return (
      (c.name || '').toLowerCase().includes(q) ||
      (c.contactName || '').toLowerCase().includes(q) ||
      (c.city || '').toLowerCase().includes(q)
    );
  });

  const filteredProperties = properties.filter((p) => {
    const q = search.toLowerCase();
    return (
      (p.name || '').toLowerCase().includes(q) ||
      (p.clientName || '').toLowerCase().includes(q) ||
      (p.city || '').toLowerCase().includes(q)
    );
  });

  const filteredTalhoes = talhoes.filter((t) => {
    const q = search.toLowerCase();
    const matchSearch =
      (t.name || '').toLowerCase().includes(q) ||
      (t.propertyName || '').toLowerCase().includes(q) ||
      (t.clientName || '').toLowerCase().includes(q) ||
      (t.crop || '').toLowerCase().includes(q);

    const matchProp = propertyFilter === 'all' || t.propertyId === propertyFilter;
    const matchCrop = cropFilter === 'all' || (t.crop || '').toLowerCase() === cropFilter.toLowerCase();

    return matchSearch && matchProp && matchCrop;
  });

  const selectedClient = clients.find((c) => c.id === selectedClientId) || clients[0];
  const clientProperties = properties.filter((p) => p.clientId === (selectedClient?.id || ''));

  const handleCopyCoords = (lat: number, lng: number, id: string) => {
    navigator.clipboard.writeText(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSaveTalhao = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTalhaoName) return;

    const prop = properties.find((p) => p.id === newTalhaoPropId) || properties[0];
    const lat = parseFloat(newTalhaoLat) || -12.5422;
    const lng = parseFloat(newTalhaoLng) || -55.7214;
    const area = parseFloat(newTalhaoArea) || 50;

    // Generate dummy polygon around center
    const polygon = [
      { lat: lat + 0.003, lng: lng - 0.003 },
      { lat: lat + 0.003, lng: lng + 0.003 },
      { lat: lat - 0.003, lng: lng + 0.003 },
      { lat: lat - 0.003, lng: lng - 0.003 },
    ];

    addTalhao({
      companyId: prop?.companyId || currentCompany.id,
      propertyId: prop?.id || properties[0]?.id || '',
      propertyName: prop?.name || 'Fazenda Principal',
      clientId: prop?.clientId || clients[0]?.id || '',
      clientName: prop?.clientName || 'Cliente Principal',
      name: newTalhaoName,
      areaHa: area,
      crop: newTalhaoCrop,
      cropStage: newTalhaoStage,
      lastApplicationDate: new Date().toISOString().split('T')[0],
      center: { lat, lng },
      polygon,
      notes: newTalhaoNotes || 'Talhão cadastrado via painel operacional.',
    });

    setNewTalhaoName('');
    setNewTalhaoNotes('');
    setIsNewTalhaoOpen(false);
  };

  const handleSaveProperty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPropName) return;

    const client = clients.find((c) => c.id === newPropClientId) || clients[0];
    const lat = parseFloat(newPropLat) || -12.5422;
    const lng = parseFloat(newPropLng) || -55.7214;
    const area = parseFloat(newPropArea) || 1000;

    addProperty({
      companyId: client?.companyId || currentCompany.id,
      clientId: client?.id || '',
      clientName: client?.name || 'Cliente Principal',
      name: newPropName,
      managerName: newPropManager || 'Gerente Agrícola',
      phone: newPropPhone || client?.phone || '(66) 99999-0000',
      city: newPropCity || 'Sorriso',
      state: newPropState || 'MT',
      address: `${newPropCity}/${newPropState}`,
      latitude: lat,
      longitude: lng,
      totalAreaHa: area,
      notes: newPropNotes || 'Cadastrada no sistema MOUTRYX.',
    });

    setNewPropName('');
    setIsNewPropertyOpen(false);
  };

  const handleSaveClient = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClientName) return;

    addClient({
      companyId: currentCompany.id,
      name: newClientName,
      contactName: newClientContact || newClientName,
      cpfCnpj: newClientDoc || '00.000.000/0001-00',
      phone: newClientPhone || '(66) 99999-0000',
      whatsapp: newClientPhone || '(66) 99999-0000',
      email: newClientEmail || 'contato@cliente.com.br',
      city: newClientCity || 'Sorriso',
      state: newClientState || 'MT',
      address: `${newClientCity}/${newClientState}`,
      rating: 5,
      type: newClientType,
      notes: 'Cliente cadastrado no sistema.',
    });

    setNewClientName('');
    setIsNewClientOpen(false);
  };

  const getCropColorBadge = (cropName: string) => {
    const name = (cropName || '').toLowerCase();
    if (name.includes('milho')) return 'bg-amber-100 text-amber-900 border-amber-300';
    if (name.includes('soja')) return 'bg-emerald-100 text-emerald-900 border-emerald-300';
    if (name.includes('algod')) return 'bg-sky-100 text-sky-900 border-sky-300';
    if (name.includes('cana')) return 'bg-lime-100 text-lime-900 border-lime-300';
    if (name.includes('caf')) return 'bg-orange-100 text-orange-900 border-orange-300';
    if (name.includes('past')) return 'bg-teal-100 text-teal-900 border-teal-300';
    return 'bg-slate-100 text-slate-900 border-slate-300';
  };

  return (
    <div id="clients-talhoes-view" className="space-y-6 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <MapPin className="h-6 w-6 text-[#2F6B3F]" />
            <h1 className="text-xl sm:text-2xl font-black text-[#17211C]">
              Clientes, Fazendas & Talhões
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Mapeamento de glebas, delimitação geográfica de talhões, histórico agronômico e navegação GPS
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          {activeTab === 'talhoes' && (
            <>
              <button
                id="btn-import-kml"
                onClick={() => setIsImportKmlOpen(true)}
                className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
              >
                <FileUp className="h-4 w-4 text-emerald-600" />
                Importar KML / SHP
              </button>
              <button
                id="btn-add-talhao"
                onClick={() => setIsNewTalhaoOpen(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-[#2F6B3F] hover:bg-[#245431] text-white transition-colors shadow-xs cursor-pointer border border-[#5F8F4E]/30"
              >
                <Plus className="h-4 w-4" />
                Novo Talhão / Gleba
              </button>
            </>
          )}

          {activeTab === 'propriedades' && (
            <button
              id="btn-add-property"
              onClick={() => setIsNewPropertyOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-[#2F6B3F] hover:bg-[#245431] text-white transition-colors shadow-xs cursor-pointer border border-[#5F8F4E]/30"
            >
              <Plus className="h-4 w-4" />
              Nova Fazenda / Propriedade
            </button>
          )}

          {activeTab === 'clientes' && (
            <button
              id="btn-add-client"
              onClick={() => setIsNewClientOpen(true)}
              className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-xl bg-[#2F6B3F] hover:bg-[#245431] text-white transition-colors shadow-xs cursor-pointer border border-[#5F8F4E]/30"
            >
              <Plus className="h-4 w-4" />
              Novo Cliente
            </button>
          )}
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center border-b border-slate-200 gap-6">
        <button
          id="tab-btn-clientes"
          onClick={() => setActiveTab('clientes')}
          className={`pb-3 text-xs font-black transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'clientes'
              ? 'border-[#2F6B3F] text-[#2F6B3F]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Users className="h-4 w-4" />
          Clientes ({clients.length})
        </button>

        <button
          id="tab-btn-propriedades"
          onClick={() => setActiveTab('propriedades')}
          className={`pb-3 text-xs font-black transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'propriedades'
              ? 'border-[#2F6B3F] text-[#2F6B3F]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Building2 className="h-4 w-4" />
          Fazendas & Propriedades ({properties.length})
        </button>

        <button
          id="tab-btn-talhoes"
          onClick={() => setActiveTab('talhoes')}
          className={`pb-3 text-xs font-black transition-colors border-b-2 flex items-center gap-2 cursor-pointer ${
            activeTab === 'talhoes'
              ? 'border-[#2F6B3F] text-[#2F6B3F]'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="h-4 w-4" />
          Glebas & Talhões ({talhoes.length})
        </button>
      </div>

      {/* TAB 1: CLIENTES */}
      {activeTab === 'clientes' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Client List */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                id="search-clients-input"
                type="text"
                placeholder="Buscar clientes por nome, contato ou cidade..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs focus:outline-hidden focus:border-[#2F6B3F]"
              />
            </div>

            <div className="space-y-2">
              {filteredClients.map((client) => (
                <div
                  key={client.id}
                  id={`client-card-${client.id}`}
                  onClick={() => setSelectedClientId(client.id)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedClientId === client.id
                      ? 'border-[#2F6B3F] bg-emerald-50/60 shadow-xs'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-extrabold text-sm text-[#17211C]">{client.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {client.contactName} • {client.city}/{client.state}
                      </p>
                    </div>
                    <span className="text-xs font-black text-[#2F6B3F] bg-emerald-100 px-2 py-0.5 rounded-md">
                      {client.totalHectares || 0} ha
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Client 360 Details */}
          {selectedClient && (
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
              <div className="flex justify-between items-start border-b border-slate-100 pb-4">
                <div>
                  <h3 className="font-black text-lg text-[#17211C]">{selectedClient.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Documento: {selectedClient.cpfCnpj || selectedClient.cpfCnpj} • Cadastrado em{' '}
                    {selectedClient.createdAt || '2024-01-15'}
                  </p>
                </div>

                <span className="bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full border border-emerald-200">
                  Cliente Ativo
                </span>
              </div>

              {/* Contact Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">
                    Contato Principal
                  </span>
                  <span className="font-bold text-slate-900 mt-0.5 block">
                    {selectedClient.contactName}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">
                    Telefone / WhatsApp
                  </span>
                  <span className="font-bold text-slate-900 mt-0.5 block flex items-center gap-1">
                    <Phone className="h-3 w-3 text-[#2F6B3F]" /> {selectedClient.phone || selectedClient.whatsapp}
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-500 text-[10px] uppercase font-bold block">
                    E-mail
                  </span>
                  <span className="font-bold text-slate-900 mt-0.5 block truncate flex items-center gap-1">
                    <Mail className="h-3 w-3 text-[#2F6B3F]" /> {selectedClient.email}
                  </span>
                </div>
              </div>

              {/* Linked Properties */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="font-extrabold text-sm text-[#17211C] flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-[#2F6B3F]" /> Fazendas Vinculadas ({clientProperties.length})
                  </h4>
                  <button
                    onClick={() => {
                      setNewPropClientId(selectedClient.id);
                      setIsNewPropertyOpen(true);
                    }}
                    className="text-xs font-bold text-[#2F6B3F] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" /> Adicionar Fazenda
                  </button>
                </div>

                {clientProperties.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    Nenhuma fazenda cadastrada para este cliente ainda.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {clientProperties.map((prop) => {
                      const lat = prop.latitude ?? -12.5422;
                      const lng = prop.longitude ?? -55.7214;
                      return (
                        <div
                          key={prop.id}
                          className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2 text-xs"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <span className="font-extrabold text-slate-900 text-sm">
                                {prop.name}
                              </span>
                              <p className="text-slate-500 mt-0.5">
                                {prop.city}/{prop.state} • Gerente: {prop.managerName || 'Não inf.'}
                              </p>
                            </div>
                            <span className="font-extrabold text-slate-700 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                              {prop.totalAreaHa} ha
                            </span>
                          </div>

                          <div className="flex items-center gap-2 pt-2 border-t border-slate-200">
                            <button
                              onClick={() =>
                                window.open(
                                  `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
                                  '_blank'
                                )
                              }
                              className="flex-1 flex items-center justify-center gap-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white py-1.5 font-bold"
                            >
                              <Navigation className="h-3 w-3" /> Maps
                            </button>
                            <button
                              onClick={() =>
                                window.open(
                                  `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
                                  '_blank'
                                )
                              }
                              className="flex-1 flex items-center justify-center gap-1 rounded-lg bg-cyan-600 hover:bg-cyan-700 text-white py-1.5 font-bold"
                            >
                              Waze
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PROPRIEDADES */}
      {activeTab === 'propriedades' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="relative max-w-md w-full">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Buscar fazendas por nome, cliente ou cidade..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-3 py-2 text-xs focus:outline-hidden focus:border-[#2F6B3F]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredProperties.map((prop) => {
              const lat = prop.latitude ?? -12.5422;
              const lng = prop.longitude ?? -55.7214;
              const talhoesCount = talhoes.filter((t) => t.propertyId === prop.id).length;

              return (
                <div
                  key={prop.id}
                  id={`property-card-${prop.id}`}
                  className="p-5 rounded-2xl border border-slate-200 bg-white shadow-xs space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                        {prop.clientName}
                      </span>
                      <h3 className="font-black text-base text-[#17211C]">{prop.name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {prop.city}/{prop.state}
                      </p>
                    </div>
                    <span className="bg-emerald-100 text-emerald-900 border border-emerald-200 text-xs font-black px-2.5 py-1 rounded-lg">
                      {prop.totalAreaHa} ha
                    </span>
                  </div>

                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1.5">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Responsável / Gerente:</span>
                      <span className="font-bold text-slate-800">{prop.managerName || 'Não informado'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Talhões Cadastrados:</span>
                      <span className="font-bold text-[#2F6B3F]">{talhoesCount} talhões</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Coordenadas GPS:</span>
                      <span className="font-mono text-[11px] text-slate-700">
                        {lat.toFixed(4)}, {lng.toFixed(4)}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                    <button
                      onClick={() =>
                        window.open(
                          `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
                          '_blank'
                        )
                      }
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-blue-600 hover:bg-blue-700 text-white py-2 text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <MapPin className="h-3.5 w-3.5" /> Google Maps
                    </button>
                    <button
                      onClick={() =>
                        window.open(
                          `https://waze.com/ul?ll=${lat},${lng}&navigate=yes`,
                          '_blank'
                        )
                      }
                      className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white py-2 text-xs font-bold shadow-xs transition-colors cursor-pointer"
                    >
                      <Navigation className="h-3.5 w-3.5" /> Waze
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: TALHÕES & GLEBAS COM MAPA VIRTUAL */}
      {activeTab === 'talhoes' && (
        <div className="space-y-6">
          {/* Filters Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                id="search-talhoes-input"
                type="text"
                placeholder="Buscar talhão por nome, fazenda ou cultura..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs focus:outline-hidden focus:border-[#2F6B3F]"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Property filter */}
              <select
                id="filter-property-select"
                value={propertyFilter}
                onChange={(e) => setPropertyFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700"
              >
                <option value="all">Todas as Fazendas ({properties.length})</option>
                {properties.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>

              {/* Crop filter */}
              <select
                id="filter-crop-select"
                value={cropFilter}
                onChange={(e) => setCropFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700"
              >
                <option value="all">Todas as Culturas</option>
                {crops.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Talhões Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTalhoes.map((talhao) => {
              const lat = talhao.center?.lat ?? -12.5422;
              const lng = talhao.center?.lng ?? -55.7214;
              const isCopied = copiedId === talhao.id;

              return (
                <div
                  key={talhao.id}
                  id={`talhao-card-${talhao.id}`}
                  className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-all"
                >
                  {/* Top Graphic Polygon & Info Preview */}
                  <div className="relative bg-linear-to-br from-slate-900 to-slate-800 p-4 text-white">
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] font-black uppercase text-blue-300 tracking-wider">
                          {talhao.propertyName || 'Fazenda'}
                        </span>
                        <h3 className="font-black text-base text-white mt-0.5">{talhao.name}</h3>
                        <span className="text-xs text-slate-300 block">
                          Cliente: {talhao.clientName}
                        </span>
                      </div>

                      <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 text-xs font-black px-2.5 py-1 rounded-lg backdrop-blur-xs">
                        {talhao.areaHa} ha
                      </span>
                    </div>

                    {/* Crop badge & Stage */}
                    <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-slate-700/60">
                      <span
                        className={`font-black px-2 py-0.5 rounded-md border text-[11px] ${getCropColorBadge(
                          talhao.crop
                        )}`}
                      >
                        {talhao.crop} • {talhao.cropStage || 'Fase Ativa'}
                      </span>

                      <span className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                        <Compass className="h-3 w-3 text-blue-400" />
                        {lat.toFixed(4)}, {lng.toFixed(4)}
                      </span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between text-xs">
                    <div className="space-y-2">
                      <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                        <div className="flex justify-between text-slate-600">
                          <span>Última Aplicação:</span>
                          <span className="font-bold text-slate-900">
                            {talhao.lastApplicationDate || 'Sem registro recente'}
                          </span>
                        </div>
                        {talhao.soilType && (
                          <div className="flex justify-between text-slate-600">
                            <span>Tipo de Solo / Relevo:</span>
                            <span className="font-bold text-slate-800">{talhao.soilType}</span>
                          </div>
                        )}
                        <div className="flex justify-between text-slate-600">
                          <span>Vértices do Polígono:</span>
                          <span className="font-mono text-slate-700">
                            {(talhao.polygon || []).length} pontos GPS
                          </span>
                        </div>
                      </div>

                      {talhao.notes && (
                        <p className="text-[11px] text-slate-500 italic bg-amber-50/70 p-2 rounded-lg border border-amber-100">
                          💡 {talhao.notes}
                        </p>
                      )}
                    </div>

                    {/* Action Bar */}
                    <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                      <button
                        onClick={() => handleCopyCoords(lat, lng, talhao.id)}
                        className="flex-1 flex items-center justify-center gap-1 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 py-2 text-[11px] font-bold text-slate-700 transition-colors"
                      >
                        {isCopied ? (
                          <>
                            <Check className="h-3.5 w-3.5 text-emerald-600" /> Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5 text-slate-400" /> Copiar GPS
                          </>
                        )}
                      </button>

                      <button
                        onClick={() =>
                          window.open(
                            `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`,
                            '_blank'
                          )
                        }
                        className="flex-1 flex items-center justify-center gap-1 rounded-xl bg-[#2F6B3F] hover:bg-[#245431] text-white py-2 text-[11px] font-bold shadow-xs transition-colors cursor-pointer border border-[#5F8F4E]/30"
                      >
                        <Navigation className="h-3.5 w-3.5" /> Abrir no Maps
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {filteredTalhoes.length === 0 && (
            <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
              <Layers className="h-10 w-10 text-slate-300 mx-auto" />
              <h3 className="text-base font-bold text-slate-800">Nenhum talhão encontrado</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Tente ajustar os filtros de busca ou cadastre um novo talhão / gleba para mapear a área.
              </p>
              <button
                onClick={() => setIsNewTalhaoOpen(true)}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-xl bg-[#2F6B3F] text-white hover:bg-[#245431] cursor-pointer border border-[#5F8F4E]/30"
              >
                <Plus className="h-4 w-4" /> Cadastrar Talhão
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODAL: NOVO TALHÃO */}
      {isNewTalhaoOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-slate-100 my-8">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Layers className="h-5 w-5 text-[#2F6B3F]" />
                <h3 className="font-black text-base text-[#17211C]">Novo Talhão / Gleba</h3>
              </div>
              <button
                onClick={() => setIsNewTalhaoOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTalhao} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nome do Talhão / Identificação *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Talhão 09 - Pivô Sul"
                  value={newTalhaoName}
                  onChange={(e) => setNewTalhaoName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50 focus:outline-hidden focus:border-[#2F6B3F]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Fazenda / Propriedade *</label>
                  <select
                    value={newTalhaoPropId}
                    onChange={(e) => setNewTalhaoPropId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50 font-semibold"
                  >
                    {properties.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.clientName})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Área (Hectares) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newTalhaoArea}
                    onChange={(e) => setNewTalhaoArea(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Cultura *</label>
                  <select
                    value={newTalhaoCrop}
                    onChange={(e) => setNewTalhaoCrop(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50 font-semibold"
                  >
                    {crops.map((c) => (
                      <option key={c.id} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Estádio da Cultura</label>
                  <input
                    type="text"
                    placeholder="Ex: V6 - Segunda Safra"
                    value={newTalhaoStage}
                    onChange={(e) => setNewTalhaoStage(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Latitude Central</label>
                  <input
                    type="text"
                    value={newTalhaoLat}
                    onChange={(e) => setNewTalhaoLat(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Longitude Central</label>
                  <input
                    type="text"
                    value={newTalhaoLng}
                    onChange={(e) => setNewTalhaoLng(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Observações Operacionais</label>
                <textarea
                  rows={2}
                  placeholder="Ex: Relevo plano, sem obstáculos, rede de energia na divisa oeste..."
                  value={newTalhaoNotes}
                  onChange={(e) => setNewTalhaoNotes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewTalhaoOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#2F6B3F] text-white font-black hover:bg-[#245431] shadow-xs cursor-pointer border border-[#5F8F4E]/30"
                >
                  Salvar Talhão
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NOVA PROPRIEDADE */}
      {isNewPropertyOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-slate-100 my-8">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="h-5 w-5 text-[#2F6B3F]" />
                <h3 className="font-black text-base text-[#17211C]">Nova Fazenda / Propriedade</h3>
              </div>
              <button
                onClick={() => setIsNewPropertyOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProperty} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Nome da Fazenda / Unidade *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Fazenda Boa Esperança - Gleba 2"
                  value={newPropName}
                  onChange={(e) => setNewPropName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Cliente Vinculado *</label>
                  <select
                    value={newPropClientId}
                    onChange={(e) => setNewPropClientId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50 font-semibold"
                  >
                    {clients.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Área Total (Hectares) *</label>
                  <input
                    type="number"
                    required
                    value={newPropArea}
                    onChange={(e) => setNewPropArea(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Gerente / Responsável</label>
                  <input
                    type="text"
                    placeholder="Ex: Claudemir"
                    value={newPropManager}
                    onChange={(e) => setNewPropManager(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Telefone / Rádio</label>
                  <input
                    type="text"
                    placeholder="Ex: (66) 99988-1212"
                    value={newPropPhone}
                    onChange={(e) => setNewPropPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Cidade</label>
                  <input
                    type="text"
                    value={newPropCity}
                    onChange={(e) => setNewPropCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Estado (UF)</label>
                  <input
                    type="text"
                    value={newPropState}
                    onChange={(e) => setNewPropState(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewPropertyOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#2F6B3F] text-white font-black hover:bg-[#245431] shadow-xs cursor-pointer border border-[#5F8F4E]/30"
                >
                  Salvar Fazenda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: NOVO CLIENTE */}
      {isNewClientOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-slate-100 my-8">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#2F6B3F]" />
                <h3 className="font-black text-base text-[#17211C]">Novo Cliente</h3>
              </div>
              <button
                onClick={() => setIsNewClientOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1">Razão Social / Nome Completo *</label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Grupo Agropecuário Vilela"
                  value={newClientName}
                  onChange={(e) => setNewClientName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Contato / Titular</label>
                  <input
                    type="text"
                    placeholder="Ex: Sr. Roberto Vilela"
                    value={newClientContact}
                    onChange={(e) => setNewClientContact(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">CNPJ / CPF</label>
                  <input
                    type="text"
                    placeholder="Ex: 18.490.221/0001-90"
                    value={newClientDoc}
                    onChange={(e) => setNewClientDoc(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Telefone / WhatsApp</label>
                  <input
                    type="text"
                    placeholder="Ex: (66) 99988-1212"
                    value={newClientPhone}
                    onChange={(e) => setNewClientPhone(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    placeholder="Ex: financeiro@empresa.com.br"
                    value={newClientEmail}
                    onChange={(e) => setNewClientEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Cidade</label>
                  <input
                    type="text"
                    value={newClientCity}
                    onChange={(e) => setNewClientCity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tipo</label>
                  <select
                    value={newClientType}
                    onChange={(e) => setNewClientType(e.target.value as 'pf' | 'pj')}
                    className="w-full rounded-xl border border-slate-200 p-2.5 bg-slate-50 font-semibold"
                  >
                    <option value="pj">Pessoa Jurídica (PJ)</option>
                    <option value="pf">Pessoa Física / Produtor Rural</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsNewClientOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#2F6B3F] text-white font-black hover:bg-[#245431] shadow-xs cursor-pointer border border-[#5F8F4E]/30"
                >
                  Salvar Cliente
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: IMPORTAR KML / SHP */}
      {isImportKmlOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-slate-100">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileUp className="h-5 w-5 text-emerald-600" />
                <h3 className="font-black text-base text-[#17211C]">Importar Polígonos (KML / GeoJSON / Shapefile)</h3>
              </div>
              <button
                onClick={() => setIsImportKmlOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <p className="text-slate-600">
                Importe os limites de talhões exportados do <strong>DJI Terra</strong>, <strong>Climate FieldView</strong>, <strong>Google Earth</strong> ou sistemas SIG agrícolas.
              </p>

              {/* Drag & Drop mockup */}
              <div className="border-2 border-dashed border-slate-300 hover:border-[#2F6B3F] rounded-2xl p-8 text-center bg-slate-50 transition-colors cursor-pointer space-y-3">
                <Upload className="h-10 w-10 text-[#2F6B3F] mx-auto" />
                <div>
                  <span className="font-bold text-slate-800 block">Arraste seu arquivo .KML, .KMZ ou .GeoJSON aqui</span>
                  <span className="text-slate-400 text-[11px]">ou clique para selecionar do computador</span>
                </div>
              </div>

              <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-100 text-emerald-900 space-y-1">
                <span className="font-black flex items-center gap-1">
                  <Layers className="h-3.5 w-3.5" /> Formatos Compatíveis:
                </span>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  • <strong>KML / KMZ</strong>: Polígonos de voo e talhões do Google Earth e DJI Pilot 2.<br />
                  • <strong>GeoJSON / Shapefile (.zip)</strong>: Geometrias de precisão com cálculo de área automática.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsImportKmlOpen(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 font-bold hover:bg-slate-50 cursor-pointer"
                >
                  Fechar
                </button>
                <button
                  type="button"
                  onClick={() => {
                    // Simulate import of a sample talhao
                    addTalhao({
                      companyId: properties[0]?.companyId || currentCompany.id,
                      propertyId: properties[0]?.id || '',
                      propertyName: properties[0]?.name || 'Fazenda Principal',
                      clientId: properties[0]?.clientId || '',
                      clientName: properties[0]?.clientName || 'Cliente Principal',
                      name: `Talhão KML Importado #${talhoes.length + 1}`,
                      areaHa: 94.5,
                      crop: 'Soja',
                      cropStage: 'R1 - Início Florescimento',
                      lastApplicationDate: new Date().toISOString().split('T')[0],
                      center: { lat: -12.544, lng: -55.722 },
                      polygon: [
                        { lat: -12.541, lng: -55.725 },
                        { lat: -12.54, lng: -55.718 },
                        { lat: -12.548, lng: -55.717 },
                        { lat: -12.549, lng: -55.724 },
                      ],
                      notes: 'Polígono importado com sucesso via arquivo KML/DJI Terra.',
                    });
                    setIsImportKmlOpen(false);
                  }}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white font-black hover:bg-emerald-700 shadow-xs cursor-pointer"
                >
                  Confirmar Importação de Amostra
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
