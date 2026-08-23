import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { getTemporalContext, getBrazilDateParts } from '../utils/temporalEngine';
import { getAuthHeaders } from './AuthContext';
import {
  Company,
  UserProfile,
  UserRole,
  Pilot,
  Drone,
  Battery,
  BatteryStatus,
  MaintenanceRecord,
  Client,
  Property,
  Talhao,
  Crop,
  FitossanitarioProduct,
  ServiceOrder,
  Quote,
  AccountReceivable,
  AccountPayable,
  PaymentMethod,
  PilotCommissionRecord,
  Occurrence,
  AuditLog,
  DocumentRecord,
  DroneIAScoreMetrics,
  AIRecommendation,
  ReceiptNote,
  ReceiptCategory,
  PilotMonthlyExpenseSummary,
  BrandIdentityKit,
  ReferenceImage,
  CreativeAsset,
  CreativeCampaign,
} from '../types';
import {
  INITIAL_COMPANIES,
  INITIAL_PILOTS,
  INITIAL_DRONES,
  INITIAL_BATTERIES,
  INITIAL_MAINTENANCE_RECORDS,
  INITIAL_CLIENTS,
  INITIAL_PROPERTIES,
  INITIAL_TALHOES,
  INITIAL_CROPS,
  INITIAL_PRODUCTS,
  INITIAL_SERVICE_ORDERS,
  INITIAL_QUOTES,
  INITIAL_ACCOUNTS_RECEIVABLE,
  INITIAL_ACCOUNTS_PAYABLE,
  INITIAL_PILOT_COMMISSIONS,
  INITIAL_DOCUMENTS,
  INITIAL_AUDIT_LOGS,
  INITIAL_AI_RECOMMENDATIONS,
  INITIAL_RECEIPT_NOTES,
  INITIAL_BRAND_KITS,
  INITIAL_CREATIVE_ASSETS,
  INITIAL_CREATIVE_CAMPAIGNS,
} from '../data/initialData';

interface AppContextType {
  // Current Tenant & Role
  currentCompany: Company;
  setCurrentCompanyId: (id: string) => void;
  companies: Company[];
  currentUserRole: UserRole;
  setCurrentUserRole: (role: UserRole) => void;
  currentUserId: string;
  currentUserName: string;

  // Active View & Navigation
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isFieldMode: boolean;
  setIsFieldMode: (val: boolean) => void;

  // Global Search
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;

  // Data Collections
  pilots: Pilot[];
  drones: Drone[];
  batteries: Battery[];
  maintenanceRecords: MaintenanceRecord[];
  droneMaintenances: MaintenanceRecord[];
  clients: Client[];
  properties: Property[];
  talhoes: Talhao[];
  crops: Crop[];
  products: FitossanitarioProduct[];
  serviceOrders: ServiceOrder[];
  quotes: Quote[];
  accountsReceivable: AccountReceivable[];
  accountsPayable: AccountPayable[];
  pilotCommissions: PilotCommissionRecord[];
  occurrences: Occurrence[];
  documents: DocumentRecord[];
  auditLogs: AuditLog[];
  aiRecommendations: AIRecommendation[];
  receiptNotes: ReceiptNote[];

  // Operational & Financial Metrics
  metrics: {
    totalHectaresApplied: number;
    totalRevenue: number;
    totalReceived: number;
    totalReceivablePending: number;
    totalReceivableOverdue: number;
    totalPayable: number;
    totalCost: number;
    netResult: number;
    averageMarginPercent: number;
    averageCostPerHa: number;
    averageMarginPerHa: number;
    fleetUtilizationPercent: number;
    activeServicesCount: number;
    completedServicesCount: number;
    scheduledServicesCount: number;
    ticketMedio: number;
    totalFlightHours: number;
    totalReceiptsSpent: number;
    totalReimbursementsPending: number;
  };

  // Drone IA Score
  droneIAScore: DroneIAScoreMetrics;

  // Actions
  addQuote: (quote: Omit<Quote, 'id' | 'createdAt' | 'quoteNumber'>) => Quote;
  updateQuoteStatus: (quoteId: string, status: Quote['status']) => void;
  convertQuoteToOS: (quoteId: string) => ServiceOrder;

  addServiceOrder: (os: Omit<ServiceOrder, 'id' | 'osNumber'>) => ServiceOrder;
  updateServiceOrderStatus: (osId: string, status: ServiceOrder['status'], extra?: Partial<ServiceOrder>) => void;
  registerFieldOccurrence: (occurrence: Omit<Occurrence, 'id' | 'timestamp'>) => void;

  addClient: (client: Omit<Client, 'id' | 'createdAt' | 'totalRevenue' | 'totalHectares'>) => Client;
  addProperty: (property: Omit<Property, 'id'>) => Property;
  addTalhao: (talhao: Omit<Talhao, 'id'>) => Talhao;

  addDrone: (drone: Omit<Drone, 'id' | 'flightHours' | 'accumulatedHectares'>) => Drone;
  updateDroneStatus: (droneId: string, status: Drone['status']) => void;
  addBattery: (battery: Omit<Battery, 'id'>) => Battery;
  updateBatteryCycles: (batteryId: string, newCycles: number) => void;
  addMaintenanceRecord: (record: Omit<MaintenanceRecord, 'id'>) => void;

  addPilot: (pilot: Omit<Pilot, 'id' | 'totalHectaresSprayed' | 'flightHours'>) => Pilot;
  updatePilot: (pilotId: string, updates: Partial<Pilot>) => void;

  addAccountReceivable: (rec: Omit<AccountReceivable, 'id'>) => void;
  settleAccountReceivable: (recId: string, paymentMethod: string) => void;
  addAccountPayable: (pay: Omit<AccountPayable, 'id'>) => void;
  settleAccountPayable: (payId: string) => void;
  payAccountPayable: (payId: string) => void;

  updateCommissionStatus: (commissionId: string, status: PilotCommissionRecord['status']) => void;

  addProduct: (product: Omit<FitossanitarioProduct, 'id' | 'lastUpdated'>) => FitossanitarioProduct;
  updateProduct: (productId: string, updates: Partial<FitossanitarioProduct>) => void;
  toggleProductStatus: (productId: string) => void;
  addDocument: (doc: Omit<DocumentRecord, 'id' | 'uploadDate'>) => void;

  // Receipt Notes Actions
  addReceiptNote: (note: Omit<ReceiptNote, 'id' | 'createdAt'>) => ReceiptNote;
  updateReceiptNote: (id: string, updates: Partial<ReceiptNote>) => void;
  deleteReceiptNote: (id: string) => void;
  approveReceiptReimbursement: (id: string) => void;
  markReceiptAsReimbursed: (id: string) => void;
  batchApproveReimbursements: (pilotId?: string, month?: string) => void;
  scanReceiptWithAI: (imageBase64: string, mimeType?: string, hints?: any) => Promise<any>;
  getPilotMonthlyExpenses: (month?: string, pilotId?: string) => PilotMonthlyExpenseSummary[];

  // Audit Logger
  logAction: (action: string, entityType: AuditLog['entityType'], entityId: string, details: string, previousValue?: string, newValue?: string) => void;

  // Quick Chat Copilot context provider
  getCompanyContextForAI: () => any;

  // MOUTRYX CREATIVE Actions & State
  brandKits: BrandIdentityKit[];
  brandKit: BrandIdentityKit;
  updateBrandKit: (updates: Partial<BrandIdentityKit>) => void;
  addBrandReferenceImage: (ref: Omit<ReferenceImage, 'id' | 'dateAdded'>) => void;
  deleteBrandReferenceImage: (refId: string) => void;

  creativeAssets: CreativeAsset[];
  addCreativeAsset: (asset: Omit<CreativeAsset, 'id' | 'createdAt'>) => CreativeAsset;
  updateCreativeAsset: (id: string, updates: Partial<CreativeAsset>) => void;
  deleteCreativeAsset: (id: string) => void;
  toggleFavoriteCreative: (id: string) => void;
  duplicateCreativeAsset: (id: string) => CreativeAsset;

  creativeCampaigns: CreativeCampaign[];
  addCreativeCampaign: (campaign: Omit<CreativeCampaign, 'id' | 'createdAt'>) => CreativeCampaign;
  updateCreativeCampaign: (id: string, updates: Partial<CreativeCampaign>) => void;
  deleteCreativeCampaign: (id: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const getStoredItem = <T,>(key: string, legacyKey: string, fallback: T): T => {
  try {
    const saved = localStorage.getItem(key) || localStorage.getItem(legacyKey);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        // Safe backward compatibility: Ensure any legacy records without companyId are assigned to 'comp-1'
        const migrated = parsed.map((item: any) => {
          if (item && typeof item === 'object' && !item.companyId) {
            return { ...item, companyId: 'comp-1' };
          }
          return item;
        });

        // If stored array is missing comp-2 seed items, merge them safely without overwriting
        if (Array.isArray(fallback)) {
          const storedIds = new Set(migrated.map((i: any) => i?.id).filter(Boolean));
          const missingFallbackItems = (fallback as any[]).filter(
            (fbItem: any) => fbItem?.id && !storedIds.has(fbItem.id) && fbItem?.companyId === 'comp-2'
          );
          if (missingFallbackItems.length > 0) {
            return [...migrated, ...missingFallbackItems] as unknown as T;
          }
        }

        return migrated as unknown as T;
      }
      return parsed;
    }
  } catch (err) {
    console.error(`Error reading key ${key}:`, err);
  }
  return fallback;
};

const getStoredCompanyId = (availableCompanies: Company[]): string => {
  try {
    const saved = localStorage.getItem('moutryx_current_company') || localStorage.getItem('droneia_current_company');
    if (saved) {
      let candidateId = saved.trim();
      if (candidateId.startsWith('"') && candidateId.endsWith('"')) {
        try {
          candidateId = JSON.parse(candidateId);
        } catch {
          // ignore
        }
      }
      // 1. Verify that the company exists in availableCompanies
      const exists = availableCompanies.some((c) => c && c.id === candidateId);
      if (exists) {
        return candidateId;
      }
    }
  } catch (err) {
    console.error('Erro ao ler moutryx_current_company:', err);
  }
  return availableCompanies[0]?.id || 'comp-1';
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Company & Multi-tenant State
  const [companies, setCompanies] = useState<Company[]>(() => {
    return getStoredItem('moutryx_companies', 'droneia_companies', INITIAL_COMPANIES);
  });
  const [currentCompanyId, setCurrentCompanyIdState] = useState<string>(() => {
    const loadedCompanies = getStoredItem('moutryx_companies', 'droneia_companies', INITIAL_COMPANIES);
    return getStoredCompanyId(loadedCompanies);
  });

  const setCurrentCompanyId = useCallback((newId: string) => {
    setCompanies((latestCompanies) => {
      const targetCompany = latestCompanies.find((c) => c.id === newId);
      if (targetCompany) {
        setCurrentCompanyIdState(targetCompany.id);
        try {
          localStorage.setItem('moutryx_current_company', targetCompany.id);
        } catch (err) {
          console.error('Erro ao salvar moutryx_current_company:', err);
        }
      } else {
        console.warn(`Tentativa de selecionar empresa inexistente: "${newId}". Mantendo empresa atual.`);
      }
      return latestCompanies;
    });
  }, []);

  // User Role State
  const [currentUserRole, setCurrentUserRole] = useState<UserRole>('proprietario');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isFieldMode, setIsFieldMode] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  // Entities (Loaded from server / memory defaults — strictly not cached in localStorage)
  const [allPilots, setAllPilots] = useState<Pilot[]>(INITIAL_PILOTS);
  const [allDrones, setAllDrones] = useState<Drone[]>(INITIAL_DRONES);
  const [allBatteries, setAllBatteries] = useState<Battery[]>(INITIAL_BATTERIES);
  const [allMaintenanceRecords, setAllMaintenanceRecords] = useState<MaintenanceRecord[]>(INITIAL_MAINTENANCE_RECORDS);
  const [allClients, setAllClients] = useState<Client[]>(INITIAL_CLIENTS);
  const [allProperties, setAllProperties] = useState<Property[]>(INITIAL_PROPERTIES);
  const [allTalhoes, setAllTalhoes] = useState<Talhao[]>(INITIAL_TALHOES);
  const [crops, setCrops] = useState<Crop[]>(INITIAL_CROPS);
  const [products, setProducts] = useState<FitossanitarioProduct[]>(INITIAL_PRODUCTS);
  const [allServiceOrders, setAllServiceOrders] = useState<ServiceOrder[]>(INITIAL_SERVICE_ORDERS);
  const [allQuotes, setAllQuotes] = useState<Quote[]>(INITIAL_QUOTES);
  const [allAccountsReceivable, setAllAccountsReceivable] = useState<AccountReceivable[]>(INITIAL_ACCOUNTS_RECEIVABLE);
  const [allAccountsPayable, setAllAccountsPayable] = useState<AccountPayable[]>(INITIAL_ACCOUNTS_PAYABLE);
  const [allPilotCommissions, setAllPilotCommissions] = useState<PilotCommissionRecord[]>(INITIAL_PILOT_COMMISSIONS);
  const [allOccurrences, setAllOccurrences] = useState<Occurrence[]>([]);
  const [allDocuments, setAllDocuments] = useState<DocumentRecord[]>(INITIAL_DOCUMENTS);
  const [allAuditLogs, setAllAuditLogs] = useState<AuditLog[]>(INITIAL_AUDIT_LOGS);

  const [aiRecommendations] = useState<AIRecommendation[]>(INITIAL_AI_RECOMMENDATIONS);

  const [allReceiptNotes, setAllReceiptNotes] = useState<ReceiptNote[]>(INITIAL_RECEIPT_NOTES);

  // MOUTRYX CREATIVE States
  const [brandKits, setBrandKits] = useState<BrandIdentityKit[]>(INITIAL_BRAND_KITS);

  const [allCreativeAssets, setAllCreativeAssets] = useState<CreativeAsset[]>(INITIAL_CREATIVE_ASSETS);

  const [allCreativeCampaigns, setAllCreativeCampaigns] = useState<CreativeCampaign[]>(INITIAL_CREATIVE_CAMPAIGNS);

  // UI & Theme persistence only (strictly no operational entities persisted to localStorage)
  // Persist currentCompanyId whenever it updates
  useEffect(() => {
    if (currentCompanyId) {
      try {
        localStorage.setItem('moutryx_current_company', currentCompanyId);
      } catch (err) {
        console.error('Erro ao persistir moutryx_current_company:', err);
      }
    }
  }, [currentCompanyId]);

  // Fallback watchdog: If companies list changes and currentCompanyId is no longer valid, reset to a safe company
  useEffect(() => {
    if (companies.length > 0) {
      const isValid = companies.some((c) => c && c.id === currentCompanyId);
      if (!isValid) {
        const safeFallback = companies[0].id;
        setCurrentCompanyIdState(safeFallback);
        try {
          localStorage.setItem('moutryx_current_company', safeFallback);
        } catch (err) {
          console.error('Erro ao persistir fallback moutryx_current_company:', err);
        }
      }
    }
  }, [companies, currentCompanyId]);

  // Current Company object
  const currentCompany = useMemo(() => {
    return companies.find((c) => c.id === currentCompanyId) || companies[0];
  }, [companies, currentCompanyId]);

  // Fetch tenant operational & financial data from server API
  const refreshTenantDataFromServer = useCallback(async (companyId: string) => {
    try {
      const res = await fetch('/api/bootstrap', {
        headers: getAuthHeaders({
          'x-company-id': companyId,
        }),
        credentials: 'include',
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const {
            clients,
            properties,
            talhoes,
            drones,
            batteries,
            maintenanceRecords,
            pilots,
            crops,
            products,
            occurrences,
            quotes,
            serviceOrders,
            accountsReceivable,
            accountsPayable,
            pilotCommissions,
            receiptNotes,
            auditLogs,
            brandKit,
            creativeAssets,
            creativeCampaigns,
          } = json.data;

          if (clients) setAllClients((prev) => [...prev.filter((c) => c.companyId !== companyId), ...clients]);
          if (properties) setAllProperties((prev) => [...prev.filter((p) => p.companyId !== companyId), ...properties]);
          if (talhoes) setAllTalhoes((prev) => [...prev.filter((t) => t.companyId !== companyId), ...talhoes]);
          if (drones) setAllDrones((prev) => [...prev.filter((d) => d.companyId !== companyId), ...drones]);
          if (batteries) setAllBatteries((prev) => [...prev.filter((b) => b.companyId !== companyId), ...batteries]);
          if (maintenanceRecords) setAllMaintenanceRecords((prev) => [...prev.filter((m) => m.companyId !== companyId), ...maintenanceRecords]);
          if (pilots) setAllPilots((prev) => [...prev.filter((p) => p.companyId !== companyId), ...pilots]);
          if (crops && crops.length > 0) setCrops(crops);
          if (products && products.length > 0) setProducts(products);
          if (occurrences) setAllOccurrences((prev) => [...prev.filter((o) => o.companyId !== companyId), ...occurrences]);
          if (quotes) setAllQuotes((prev) => [...prev.filter((q) => q.companyId !== companyId), ...quotes]);
          if (serviceOrders) setAllServiceOrders((prev) => [...prev.filter((os) => os.companyId !== companyId), ...serviceOrders]);
          if (accountsReceivable) setAllAccountsReceivable((prev) => [...prev.filter((r) => r.companyId !== companyId), ...accountsReceivable]);
          if (accountsPayable) setAllAccountsPayable((prev) => [...prev.filter((p) => p.companyId !== companyId), ...accountsPayable]);
          if (pilotCommissions) setAllPilotCommissions((prev) => [...prev.filter((c) => c.companyId !== companyId), ...pilotCommissions]);
          if (receiptNotes) setAllReceiptNotes((prev) => [...prev.filter((n) => n.companyId !== companyId), ...receiptNotes]);
          if (auditLogs) setAllAuditLogs((prev) => [...prev.filter((l) => l.companyId !== companyId), ...auditLogs]);
          if (brandKit) setBrandKits((prev) => [...prev.filter((k) => k.companyId !== companyId), brandKit]);
          if (creativeAssets) setAllCreativeAssets((prev) => [...prev.filter((a) => a.companyId !== companyId), ...creativeAssets]);
          if (creativeCampaigns) setAllCreativeCampaigns((prev) => [...prev.filter((c) => c.companyId !== companyId), ...creativeCampaigns]);
        }
      }
    } catch (err) {
      console.warn('[MOUTRYX APP] Server bootstrap fetch fallback:', err);
    }
  }, []);

  const apiSync = useCallback(
    async (url: string, method: string, body?: any) => {
      try {
        const res = await fetch(url, {
          method,
          headers: getAuthHeaders({
            'x-company-id': currentCompanyId,
          }),
          credentials: 'include',
          body: body ? JSON.stringify(body) : undefined,
        });
        if (res.status === 409) {
          console.warn('[MOUTRYX CONFLICT] Conflito de concorrência detectado no servidor. Recarregando dados...');
          refreshTenantDataFromServer(currentCompanyId);
        }
        return res;
      } catch (err) {
        console.warn(`[MOUTRYX SYNC ERROR] ${method} ${url}:`, err);
        return null;
      }
    },
    [currentCompanyId, refreshTenantDataFromServer]
  );

  useEffect(() => {
    if (currentCompanyId) {
      refreshTenantDataFromServer(currentCompanyId);
    }
  }, [currentCompanyId, refreshTenantDataFromServer]);

  // Tenant-Filtered Data Selectors (Strict Multi-Tenant Isolation by currentCompany.id)
  const pilots = useMemo(
    () => allPilots.filter((p) => p.companyId === currentCompany.id || (!p.companyId && currentCompany.id === 'comp-1')),
    [allPilots, currentCompany.id]
  );
  const drones = useMemo(
    () => allDrones.filter((d) => d.companyId === currentCompany.id || (!d.companyId && currentCompany.id === 'comp-1')),
    [allDrones, currentCompany.id]
  );
  const batteries = useMemo(
    () => allBatteries.filter((b) => b.companyId === currentCompany.id || (!b.companyId && currentCompany.id === 'comp-1')),
    [allBatteries, currentCompany.id]
  );
  const maintenanceRecords = useMemo(
    () => allMaintenanceRecords.filter((m) => m.companyId === currentCompany.id || (!m.companyId && currentCompany.id === 'comp-1')),
    [allMaintenanceRecords, currentCompany.id]
  );
  const clients = useMemo(
    () => allClients.filter((c) => c.companyId === currentCompany.id || (!c.companyId && currentCompany.id === 'comp-1')),
    [allClients, currentCompany.id]
  );
  const properties = useMemo(
    () => allProperties.filter((p) => p.companyId === currentCompany.id || (!p.companyId && currentCompany.id === 'comp-1')),
    [allProperties, currentCompany.id]
  );
  const talhoes = useMemo(
    () => allTalhoes.filter((t) => t.companyId === currentCompany.id || (!t.companyId && currentCompany.id === 'comp-1')),
    [allTalhoes, currentCompany.id]
  );
  const serviceOrders = useMemo(
    () => allServiceOrders.filter((os) => os.companyId === currentCompany.id || (!os.companyId && currentCompany.id === 'comp-1')),
    [allServiceOrders, currentCompany.id]
  );
  const quotes = useMemo(
    () => allQuotes.filter((q) => q.companyId === currentCompany.id || (!q.companyId && currentCompany.id === 'comp-1')),
    [allQuotes, currentCompany.id]
  );
  const accountsReceivable = useMemo(
    () => allAccountsReceivable.filter((r) => r.companyId === currentCompany.id || (!r.companyId && currentCompany.id === 'comp-1')),
    [allAccountsReceivable, currentCompany.id]
  );
  const accountsPayable = useMemo(
    () => allAccountsPayable.filter((p) => p.companyId === currentCompany.id || (!p.companyId && currentCompany.id === 'comp-1')),
    [allAccountsPayable, currentCompany.id]
  );
  const pilotCommissions = useMemo(
    () => allPilotCommissions.filter((c) => c.companyId === currentCompany.id || (!c.companyId && currentCompany.id === 'comp-1')),
    [allPilotCommissions, currentCompany.id]
  );
  const occurrences = useMemo(
    () => allOccurrences.filter((o) => o.companyId === currentCompany.id || (!o.companyId && currentCompany.id === 'comp-1')),
    [allOccurrences, currentCompany.id]
  );
  const documents = useMemo(
    () => allDocuments.filter((d) => d.companyId === currentCompany.id || (!d.companyId && currentCompany.id === 'comp-1')),
    [allDocuments, currentCompany.id]
  );
  const auditLogs = useMemo(
    () => allAuditLogs.filter((l) => l.companyId === currentCompany.id || (!l.companyId && currentCompany.id === 'comp-1')),
    [allAuditLogs, currentCompany.id]
  );
  const receiptNotes = useMemo(
    () => allReceiptNotes.filter((n) => n.companyId === currentCompany.id || (!n.companyId && currentCompany.id === 'comp-1')),
    [allReceiptNotes, currentCompany.id]
  );
  const creativeAssets = useMemo(
    () => allCreativeAssets.filter((a) => a.companyId === currentCompany.id || (!a.companyId && currentCompany.id === 'comp-1')),
    [allCreativeAssets, currentCompany.id]
  );
  const creativeCampaigns = useMemo(
    () => allCreativeCampaigns.filter((c) => c.companyId === currentCompany.id || (!c.companyId && currentCompany.id === 'comp-1')),
    [allCreativeCampaigns, currentCompany.id]
  );

  // User Name based on Role
  const currentUserName = useMemo(() => {
    switch (currentUserRole) {
      case 'proprietario':
        return currentCompany.ownerName || 'Lucas Moura';
      case 'administrador':
        return 'Mariana Costa (Administradora)';
      case 'gestor_operacional':
        return 'Rodrigo Toledo (Gestor de Operações)';
      case 'piloto':
        return 'João Pedro Silveira (Piloto)';
      case 'financeiro':
        return 'Patrícia Nogueira (Financeiro)';
      case 'super_admin':
        return 'Super Administrador (MOUTRYX)';
      default:
        return 'Consultor Agronômico';
    }
  }, [currentUserRole, currentCompany]);

  const currentUserId = 'user-current';

  // Audit Logger
  const logAction = (
    action: string,
    entityType: AuditLog['entityType'],
    entityId: string,
    details: string,
    previousValue?: string,
    newValue?: string
  ) => {
    const newLog: AuditLog = {
      id: `log-${Date.now()}`,
      companyId: currentCompany.id,
      userName: currentUserName,
      userRole: currentUserRole,
      action,
      entityType,
      entityId,
      details,
      previousValue,
      newValue,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    setAllAuditLogs((prev) => [newLog, ...prev]);
  };

  // Operational & Financial Metrics Calculations
  const metrics = useMemo(() => {
    const compOS = serviceOrders.filter((os) => os.companyId === currentCompany.id);
    const compRec = accountsReceivable.filter((r) => r.companyId === currentCompany.id);
    const compPay = accountsPayable.filter((p) => p.companyId === currentCompany.id);
    const compDrones = drones.filter((d) => d.companyId === currentCompany.id);

    const validOS = compOS.filter((os) => os.status !== 'cancelado');
    const completedOS = validOS.filter((os) => os.status === 'concluido' || os.status === 'faturado' || os.status === 'pago');
    const scheduledOS = validOS.filter((os) => os.status === 'agendado' || os.status === 'em_deslocamento' || os.status === 'em_operacao' || os.status === 'pausado');

    const totalHectaresApplied = completedOS.reduce((acc, os) => acc + (os.actualAreaSprayedHa || os.areaHa || 0), 0);
    const totalForecastedRevenue = scheduledOS.reduce((acc, os) => acc + (os.finalAmount || 0), 0);
    const totalCompletedRevenue = completedOS.reduce((acc, os) => acc + (os.finalAmount || 0), 0);
    const totalRevenue = totalCompletedRevenue;

    const totalReceived = compRec
      .filter((r) => r.status === 'pago')
      .reduce((acc, r) => acc + r.amount, 0);

    const totalReceivablePending = compRec
      .filter((r) => r.status === 'aberto' || r.status === 'vencendo')
      .reduce((acc, r) => acc + r.amount, 0);

    const totalReceivableOverdue = compRec
      .filter((r) => r.status === 'vencido')
      .reduce((acc, r) => acc + r.amount, 0);

    const totalPayable = compPay
      .filter((p) => p.status === 'aberto' || p.status === 'vencido')
      .reduce((acc, p) => acc + p.amount, 0);

    const totalCost = completedOS.reduce((acc, os) => acc + (os.estimatedCost || 0), 0);
    const netResult = totalCompletedRevenue - totalCost;
    const averageMarginPercent = totalCompletedRevenue > 0 ? (netResult / totalCompletedRevenue) * 100 : 0;

    const averageCostPerHa = totalHectaresApplied > 0 ? totalCost / totalHectaresApplied : 0;
    const averageMarginPerHa = totalHectaresApplied > 0 ? netResult / totalHectaresApplied : 0;

    const operatingDrones = compDrones.filter((d) => d.status === 'em_operacao').length;
    const fleetUtilizationPercent = compDrones.length > 0 ? Math.round((operatingDrones / compDrones.length) * 100) : 0;

    const activeServicesCount = compOS.filter((os) => os.status === 'em_operacao' || os.status === 'em_deslocamento').length;
    const completedServicesCount = completedOS.length;
    const scheduledServicesCount = compOS.filter((os) => os.status === 'agendado').length;

    const ticketMedio = completedOS.length > 0 ? totalCompletedRevenue / completedOS.length : 0;
    const totalFlightHours = compDrones.reduce((acc, d) => acc + (d.flightHours || 0), 0);

    const compReceipts = receiptNotes.filter((n) => n.companyId === currentCompany.id);
    const totalReceiptsSpent = compReceipts.reduce((acc, n) => acc + (n.totalAmount || 0), 0);
    const totalReimbursementsPending = compReceipts
      .filter((n) => n.reimbursementStatus === 'pendente' || n.reimbursementStatus === 'aprovado')
      .reduce((acc, n) => acc + (n.totalAmount || 0), 0);

    return {
      totalHectaresApplied,
      totalRevenue,
      totalForecastedRevenue,
      totalCompletedRevenue,
      totalReceived,
      totalReceivablePending,
      totalReceivableOverdue,
      totalPayable,
      totalCost,
      netResult,
      averageMarginPercent: Math.round(averageMarginPercent * 10) / 10,
      averageCostPerHa: Math.round(averageCostPerHa * 100) / 100,
      averageMarginPerHa: Math.round(averageMarginPerHa * 100) / 100,
      fleetUtilizationPercent,
      activeServicesCount,
      completedServicesCount,
      scheduledServicesCount,
      ticketMedio: Math.round(ticketMedio * 100) / 100,
      totalFlightHours,
      totalReceiptsSpent,
      totalReimbursementsPending,
    };
  }, [serviceOrders, accountsReceivable, accountsPayable, drones, receiptNotes, currentCompany.id]);

  // DRONE IA Score Engine (100% Real Data Calculation)
  const droneIAScore: DroneIAScoreMetrics = useMemo(() => {
    const compOS = serviceOrders.filter((os) => os.companyId === currentCompany.id);
    const validOS = compOS.filter((os) => os.status !== 'cancelado');
    const completedOS = validOS.filter((os) => os.status === 'concluido' || os.status === 'faturado' || os.status === 'pago');
    const compDrones = drones.filter((d) => d.companyId === currentCompany.id);
    const compBatteries = batteries.filter((b) => b.companyId === currentCompany.id);
    const compRec = accountsReceivable.filter((r) => r.companyId === currentCompany.id);

    const hasEnoughData = validOS.length > 0 || compDrones.length > 0 || compRec.length > 0;

    if (!hasEnoughData) {
      return {
        overallScore: null,
        productivityScore: null,
        marginScore: null,
        fleetUtilizationScore: null,
        financialControlScore: null,
        efficiencyScore: null,
        hasEnoughData: false,
        strengths: ['Nenhum dado operacional registrado para compor pontos fortes.'],
        attentionPoints: ['Cadastre ordens de serviço, drones e movimentações financeiras para gerar o Score.'],
        history: [],
      };
    }

    // 1. Produtividade real
    const productivityScore = validOS.length > 0
      ? Math.min(100, Math.max(0, Math.round((completedOS.length / validOS.length) * 100)))
      : null;

    // 2. Margem real
    const marginScore = metrics.totalRevenue > 0
      ? Math.min(100, Math.max(0, Math.round(metrics.averageMarginPercent)))
      : null;

    // 3. Utilização da Frota
    const activeDrones = compDrones.filter((d) => d.status === 'em_operacao' || d.status === 'disponivel').length;
    const fleetUtilizationScore = compDrones.length > 0
      ? Math.min(100, Math.max(0, Math.round((activeDrones / compDrones.length) * 100)))
      : null;

    // 4. Controle Financeiro
    const totalFinVolume = metrics.totalReceived + metrics.totalReceivablePending + metrics.totalReceivableOverdue;
    const financialControlScore = totalFinVolume > 0
      ? Math.min(100, Math.max(0, Math.round(((metrics.totalReceived + metrics.totalReceivablePending) / totalFinVolume) * 100)))
      : null;

    // 5. Eficiência Operacional
    let efficiencyScore: number | null = null;
    if (completedOS.length > 0) {
      const plannedCompletedHa = completedOS.reduce((acc, os) => acc + (os.areaHa || 0), 0);
      efficiencyScore = plannedCompletedHa > 0
        ? Math.min(100, Math.max(0, Math.round((metrics.totalHectaresApplied / plannedCompletedHa) * 100)))
        : 100;
    }

    // Overall Score: Média matemática dos pilares com dados válidos
    const validScores: number[] = [];
    if (productivityScore !== null) validScores.push(productivityScore);
    if (marginScore !== null) validScores.push(marginScore);
    if (fleetUtilizationScore !== null) validScores.push(fleetUtilizationScore);
    if (financialControlScore !== null) validScores.push(financialControlScore);
    if (efficiencyScore !== null) validScores.push(efficiencyScore);

    const overallScore = validScores.length > 0
      ? Math.round(validScores.reduce((a, b) => a + b, 0) / validScores.length)
      : null;

    // Pontos Fortes Reais
    const strengths: string[] = [];
    if (metrics.averageMarginPercent >= 20) {
      strengths.push(`✓ Margem líquida operacional de ${metrics.averageMarginPercent.toFixed(1)}% nas áreas executadas`);
    }
    if (metrics.totalHectaresApplied > 0) {
      strengths.push(`✓ ${metrics.totalHectaresApplied.toFixed(1)} hectares pulverizados com sucesso`);
    }
    const operatingDrones = compDrones.filter((d) => d.status === 'em_operacao').length;
    if (operatingDrones > 0) {
      strengths.push(`✓ ${operatingDrones} drone(s) em operação ativa no campo`);
    }
    if (metrics.totalReceived > 0) {
      strengths.push(`✓ R$ ${metrics.totalReceived.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} recebidos com comissões vinculadas`);
    }
    if (strengths.length === 0) {
      strengths.push('✓ Operação em conformidade com as normas agroagrícolas');
    }

    // Pontos de Atenção Reais
    const attentionPoints: string[] = [];
    if (metrics.totalReceivableOverdue > 0) {
      attentionPoints.push(`⚠ R$ ${metrics.totalReceivableOverdue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em contas a receber vencidas necessitando cobrança`);
    }

    const criticalBatteries = compBatteries.filter((b) => {
      const maxC = b.maxRecommendedCycles || 500;
      return b.cycles >= maxC * 0.8;
    });
    criticalBatteries.slice(0, 2).forEach((b) => {
      const maxC = b.maxRecommendedCycles || 500;
      attentionPoints.push(`⚠ Bateria ${b.identifier} com ${b.cycles} ciclos (${Math.round((b.cycles / maxC) * 100)}% da vida útil recomendada)`);
    });

    const maintenanceDrones = compDrones.filter((d) => d.status === 'em_manutencao');
    if (maintenanceDrones.length > 0) {
      attentionPoints.push(`⚠ ${maintenanceDrones.length} drone(s) em manutenção`);
    }

    if (metrics.totalPayable > 0 && accountsPayable.some((p) => p.status === 'vencido')) {
      const overduePay = accountsPayable.filter((p) => p.status === 'vencido').reduce((acc, p) => acc + p.amount, 0);
      if (overduePay > 0) {
        attentionPoints.push(`⚠ R$ ${overduePay.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em contas a pagar vencidas`);
      }
    }

    if (attentionPoints.length === 0) {
      attentionPoints.push('✓ Nenhum ponto crítico de atenção pendente no momento');
    }

    // Histórico Dinâmico Real
    const history: { month: string; score: number }[] = [];
    if (overallScore !== null) {
      const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      const currentMonthIndex = new Date().getMonth();
      const currentMonthLabel = monthNames[currentMonthIndex] || 'Atual';
      history.push({ month: currentMonthLabel, score: overallScore });
    }

    return {
      overallScore,
      productivityScore,
      marginScore,
      fleetUtilizationScore,
      financialControlScore,
      efficiencyScore,
      hasEnoughData: true,
      strengths,
      attentionPoints,
      history,
    };
  }, [metrics, serviceOrders, drones, batteries, accountsReceivable, accountsPayable, currentCompany.id]);

  // Helper to generate next unique sequential numbers safely
  const generateNextQuoteNumber = (): string => {
    const currentYear = new Date().getFullYear();
    let maxSeq = 42;
    quotes.forEach((q) => {
      const match = q.quoteNumber?.match(/ORC-\d{4}-(\d+)/) || q.quoteNumber?.match(/ORC-(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxSeq) {
          maxSeq = num;
        }
      }
    });
    return `ORC-${currentYear}-${String(maxSeq + 1).padStart(4, '0')}`;
  };

  const generateNextOSNumber = (): string => {
    const currentYear = new Date().getFullYear();
    let maxSeq = 90;
    serviceOrders.forEach((os) => {
      const match = os.osNumber?.match(/OS-\d{4}-(\d+)/) || os.osNumber?.match(/OS-(\d+)/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (!isNaN(num) && num > maxSeq) {
          maxSeq = num;
        }
      }
    });
    return `OS-${currentYear}-${String(maxSeq + 1).padStart(4, '0')}`;
  };

  // Actions: Quotes
  const addQuote = (quoteData: Omit<Quote, 'id' | 'createdAt' | 'quoteNumber'>): Quote => {
    const quoteNumber = generateNextQuoteNumber();
    const newQuote: Quote = {
      ...quoteData,
      id: `quote-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      quoteNumber,
      createdAt: new Date().toISOString().split('T')[0],
      companyId: currentCompany.id,
    };
    setAllQuotes((prev) => [newQuote, ...prev]);
    apiSync('/api/quotes', 'POST', newQuote);
    logAction(
      'Criação de Orçamento',
      'Orçamento',
      newQuote.quoteNumber,
      `Criou orçamento para ${newQuote.clientName} (${newQuote.areaHa} ha - R$ ${newQuote.finalAmount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })})`
    );
    return newQuote;
  };

  const updateQuoteStatus = (quoteId: string, status: Quote['status']) => {
    const today = new Date().toISOString().split('T')[0];
    const approvedAt = status === 'aprovado' ? today : undefined;
    const sentAt = status === 'enviado' ? today : undefined;
    apiSync(`/api/quotes/${quoteId}/status`, 'PATCH', { status, approvedAt, sentAt });

    setAllQuotes((prev) =>
      prev.map((q) => {
        if (q.id === quoteId && q.companyId === currentCompany.id) {
          const oldStatus = q.status;
          logAction(
            'Atualização de Status de Orçamento',
            'Orçamento',
            q.quoteNumber,
            `Alterou status do orçamento de ${oldStatus} para ${status}`,
            oldStatus,
            status
          );
          return {
            ...q,
            status,
            approvedAt: status === 'aprovado' ? (q.approvedAt || today) : q.approvedAt,
            sentAt: status === 'enviado' ? (q.sentAt || today) : q.sentAt,
          };
        }
        return q;
      })
    );
  };

  // Convert Quote to Service Order (1-Click Pipeline)
  const convertQuoteToOS = (quoteId: string): ServiceOrder => {
    const quote = quotes.find((q) => q.id === quoteId && q.companyId === currentCompany.id);
    if (!quote) throw new Error('Orçamento não encontrado no tenant ativo');

    // Prevent duplicate OS creation if already converted
    if (quote.convertedToOsId) {
      const existingOS = serviceOrders.find((os) => os.id === quote.convertedToOsId && os.companyId === currentCompany.id);
      if (existingOS) {
        return existingOS;
      }
    }

    const osNumber = generateNextOSNumber();

    // Look up real property data
    const property = properties.find((p) => p.id === quote.propertyId);
    const propertyCoords = property
      ? { lat: property.latitude, lng: property.longitude }
      : { lat: 0, lng: 0 };

    // Look up talhão data
    const talhao =
      talhoes.find((t) => t.propertyId === quote.propertyId && (t.name === quote.talhaoName || t.id === quote.talhaoName)) ||
      talhoes.find((t) => t.propertyId === quote.propertyId);
    const talhaoId = talhao?.id || 'talhao-1';
    const talhaoName = quote.talhaoName || talhao?.name || 'Talhão Principal';

    // Look up pilot and drone
    const assignedPilot =
      pilots.find((p) => p.id === quote.pilotAssignedId) ||
      pilots.find((p) => p.status === 'ativo') ||
      pilots[0];

    const assignedDrone =
      drones.find((d) => d.model === quote.droneModelPreferred || d.id === quote.droneModelPreferred) ||
      drones.find((d) => d.status === 'disponivel') ||
      drones[0];

    // Calculate pilot commission based on his model
    let calculatedCommission = 0;
    let commissionRuleApplied = 'Sem comissão configurada';

    if (assignedPilot) {
      if (assignedPilot.commissionModel === 'por_hectare') {
        const rate = assignedPilot.ratePerHectare || 0;
        calculatedCommission = quote.areaHa * rate;
        commissionRuleApplied = `R$ ${rate.toFixed(2)}/ha`;
      } else if (assignedPilot.commissionModel === 'percentual') {
        const rate = assignedPilot.percentRate || 0;
        calculatedCommission = quote.finalAmount * (rate / 100);
        commissionRuleApplied = `${rate}% do valor do serviço`;
      } else if (assignedPilot.commissionModel === 'hibrido') {
        const rate = assignedPilot.hybridRatePerHa || 0;
        calculatedCommission = quote.areaHa * rate;
        commissionRuleApplied = `Híbrido: R$ ${rate.toFixed(2)}/ha`;
      } else if (assignedPilot.commissionModel === 'fixo') {
        calculatedCommission = 0;
        commissionRuleApplied = `Salário Fixo (R$ ${(assignedPilot.fixedSalary || 0).toFixed(2)}/mês)`;
      }
    }

    const calculatedPilotCommission = Math.round(calculatedCommission * 100) / 100;

    const newOS: ServiceOrder = {
      id: `os-${Date.now()}`,
      osNumber,
      companyId: currentCompany.id,
      quoteId: quote.id,
      clientId: quote.clientId,
      clientName: quote.clientName,
      clientWhatsapp: quote.clientWhatsapp || '',
      propertyId: quote.propertyId,
      propertyName: quote.propertyName,
      propertyCoords,
      talhaoId,
      talhaoName,
      crop: quote.crop,
      areaHa: quote.areaHa,
      serviceType: quote.serviceType,
      scheduledDate: new Date().toISOString().split('T')[0],
      scheduledTime: '08:00',
      status: 'agendado',
      pilotId: assignedPilot ? assignedPilot.id : '',
      pilotName: assignedPilot ? assignedPilot.name : 'Piloto a Definir',
      droneId: assignedDrone ? assignedDrone.id : '',
      droneModel: assignedDrone ? assignedDrone.model : (quote.droneModelPreferred || 'Drone a Definir'),
      products: [],
      pricePerHa: quote.pricePerHa,
      grossAmount: quote.subtotal || (quote.areaHa * quote.pricePerHa),
      displacementFee: quote.displacementFee || 0,
      additionalFees: quote.additionalFees || 0,
      discount: quote.discount || 0,
      finalAmount: quote.finalAmount,
      estimatedCost: quote.estimatedCost || 0,
      netMargin: quote.estimatedMargin ?? (quote.finalAmount - (quote.estimatedCost || 0)),
      paymentTerms: quote.paymentTerms || '30 dias após aplicação',
      calculatedPilotCommission,
      commissionStatus: 'prevista',
      clientSigned: false,
      notes: `Gerada a partir do orçamento ${quote.quoteNumber}.`,
    };

    setAllServiceOrders((prev) => [newOS, ...prev]);

    // Update Quote to convertido_em_os with linked OS ID
    setAllQuotes((prev) =>
      prev.map((q) => (q.id === quoteId ? { ...q, status: 'convertido_em_os', convertedToOsId: newOS.id } : q))
    );

    // Create Pilot Commission Record if pilot exists and not already created
    if (assignedPilot && !pilotCommissions.some((c) => c.osId === newOS.id)) {
      const newCommission: PilotCommissionRecord = {
        id: `comm-${Date.now()}`,
        companyId: currentCompany.id,
        pilotId: assignedPilot.id,
        pilotName: assignedPilot.name,
        osId: newOS.id,
        osNumber: newOS.osNumber,
        clientName: newOS.clientName,
        serviceDate: newOS.scheduledDate,
        areaSprayedHa: newOS.areaHa,
        serviceAmount: newOS.finalAmount,
        commissionRuleApplied,
        commissionAmount: calculatedPilotCommission,
        status: 'prevista',
        notes: 'Comissão provisionada na geração da OS a partir de orçamento.',
      };
      setAllPilotCommissions((prev) => [newCommission, ...prev]);
    }

    // Call server conversion endpoint for atomic backend persistence
    apiSync(`/api/quotes/${quoteId}/convert`, 'POST');

    logAction(
      'Geração de OS a partir de Orçamento',
      'Ordem de Serviço',
      newOS.osNumber,
      `Converteu ${quote.quoteNumber} em ${newOS.osNumber} para ${newOS.clientName}`
    );

    return newOS;
  };

  // Add Service Order directly
  const addServiceOrder = (osData: Omit<ServiceOrder, 'id' | 'osNumber'>): ServiceOrder => {
    const osNumber = generateNextOSNumber();
    const newOS: ServiceOrder = {
      ...osData,
      id: `os-${Date.now()}`,
      osNumber,
      companyId: currentCompany.id,
    };

    setAllServiceOrders((prev) => [newOS, ...prev]);
    apiSync('/api/service-orders', 'POST', newOS);

    // Create commission record if pilot exists
    const pilot = pilots.find((p) => p.id === newOS.pilotId);
    if (pilot && !pilotCommissions.some((c) => c.osId === newOS.id)) {
      let commRule = pilot.commissionModel;
      if (pilot.commissionModel === 'por_hectare') {
        commRule = `R$ ${(pilot.ratePerHectare || 0).toFixed(2)}/ha`;
      } else if (pilot.commissionModel === 'percentual') {
        commRule = `${pilot.percentRate || 0}% do serviço`;
      } else if (pilot.commissionModel === 'hibrido') {
        commRule = `Híbrido: R$ ${(pilot.hybridRatePerHa || 0).toFixed(2)}/ha`;
      } else if (pilot.commissionModel === 'fixo') {
        commRule = `Fixo (R$ ${(pilot.fixedSalary || 0).toFixed(2)}/mês)`;
      }

      const newComm: PilotCommissionRecord = {
        id: `comm-${Date.now()}`,
        companyId: currentCompany.id,
        pilotId: pilot.id,
        pilotName: pilot.name,
        osId: newOS.id,
        osNumber: newOS.osNumber,
        clientName: newOS.clientName,
        serviceDate: newOS.scheduledDate,
        areaSprayedHa: newOS.areaHa,
        serviceAmount: newOS.finalAmount,
        commissionRuleApplied: commRule,
        commissionAmount: newOS.calculatedPilotCommission,
        status: 'prevista',
      };
      setAllPilotCommissions((prev) => [newComm, ...prev]);
    }

    logAction('Criação de Ordem de Serviço', 'Ordem de Serviço', newOS.osNumber, `Criou OS para ${newOS.clientName} (${newOS.areaHa} ha - ${newOS.serviceType})`);
    return newOS;
  };

  // Update OS Status & Lifecycle Transitions
  const updateServiceOrderStatus = (osId: string, status: ServiceOrder['status'], extra?: Partial<ServiceOrder>) => {
    const today = new Date().toISOString().split('T')[0];
    apiSync(`/api/service-orders/${osId}/status`, 'PATCH', { status, ...extra });

    setAllServiceOrders((prev) =>
      prev.map((os) => {
        if (os.id === osId && os.companyId === currentCompany.id) {
          const oldStatus = os.status;
          const updated: ServiceOrder = {
            ...os,
            ...extra,
            status,
            completedDate: status === 'concluido' ? (os.completedDate || today) : os.completedDate,
          };

          // If finished or invoiced, generate Account Receivable if not already created
          if (status === 'concluido' || status === 'faturado' || status === 'pago') {
            setAllAccountsReceivable((rList) => {
              const exists = rList.some((r) => r.osId === os.id && r.companyId === currentCompany.id);
              if (!exists) {
                const newRec: AccountReceivable = {
                  id: `rec-${Date.now()}`,
                  companyId: currentCompany.id,
                  clientId: os.clientId,
                  clientName: os.clientName,
                  osId: os.id,
                  osNumber: os.osNumber,
                  description: `Serviço ${os.serviceType} - ${os.areaHa} ha (${os.propertyName})`,
                  amount: os.finalAmount,
                  dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                  status: status === 'pago' ? 'pago' : 'aberto',
                  paymentDate: status === 'pago' ? today : undefined,
                  paymentMethod: 'boleto',
                  notes: 'Conta a receber gerada automaticamente ao faturar/concluir a OS.',
                };
                return [newRec, ...rList];
              }
              if (status === 'pago') {
                return rList.map((r) =>
                  r.osId === os.id && r.companyId === currentCompany.id
                    ? { ...r, status: 'pago', paymentDate: r.paymentDate || today }
                    : r
                );
              }
              return rList;
            });

            // Update Pilot Commission status
            setAllPilotCommissions((commList) =>
              commList.map((c) => {
                if (c.osId === os.id && c.companyId === currentCompany.id) {
                  if (status === 'pago') {
                    return {
                      ...c,
                      status: 'liberada',
                      clientPaidDate: c.clientPaidDate || today,
                      releasedDate: c.releasedDate || today,
                    };
                  }
                  if (c.status === 'prevista') {
                    return { ...c, status: 'aguardando_pagamento_cliente' };
                  }
                }
                return c;
              })
            );
          }

          // If OS is cancelled, cleanup pending unpaid receivable and unpaid commission
          if (status === 'cancelado') {
            setAllAccountsReceivable((rList) =>
              rList.filter((r) => (r.osId !== os.id || r.companyId !== currentCompany.id) || r.status === 'pago')
            );
            setAllPilotCommissions((commList) =>
              commList.filter((c) => (c.osId !== os.id || c.companyId !== currentCompany.id) || c.status === 'paga')
            );
          }

          logAction(
            'Atualização de Status de OS',
            'Ordem de Serviço',
            os.osNumber,
            `Alterou status da OS de ${oldStatus} para ${status}`,
            oldStatus,
            status
          );

          return updated;
        }
        return os;
      })
    );
  };

  // Field Occurrence Registration
  const registerFieldOccurrence = (occData: Omit<Occurrence, 'id' | 'timestamp'>) => {
    const newOcc: Occurrence = {
      ...occData,
      id: `occ-${Date.now()}`,
      companyId: currentCompany.id,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
    };
    setAllOccurrences((prev) => [newOcc, ...prev]);
    apiSync('/api/occurrences', 'POST', newOcc);

    // Update OS counter
    setAllServiceOrders((prev) =>
      prev.map((os) =>
        os.id === occData.osId
          ? { ...os, fieldOccurrencesCount: (os.fieldOccurrencesCount || 0) + 1 }
          : os
      )
    );

    logAction(
      'Registro de Ocorrência de Campo',
      'Ordem de Serviço',
      occData.osNumber,
      `Ocorrência (${occData.type}) registrada pelo piloto ${occData.pilotName}: ${occData.description}`
    );
  };

  // Client / Property / Talhao Actions
  const addClient = (clientData: Omit<Client, 'id' | 'createdAt' | 'totalRevenue' | 'totalHectares'>): Client => {
    const newClient: Client = {
      ...clientData,
      id: `client-${Date.now()}`,
      companyId: currentCompany.id,
      totalRevenue: 0,
      totalHectares: 0,
      createdAt: new Date().toISOString().split('T')[0],
    };
    setAllClients((prev) => [newClient, ...prev]);
    apiSync('/api/clients', 'POST', newClient);
    logAction('Cadastro de Cliente', 'Cliente', newClient.name, `Cadastrou cliente ${newClient.name} (${newClient.city}/${newClient.state})`);
    return newClient;
  };

  const addProperty = (propData: Omit<Property, 'id'>): Property => {
    const newProp: Property = {
      ...propData,
      id: `prop-${Date.now()}`,
      companyId: currentCompany.id,
    };
    setAllProperties((prev) => [newProp, ...prev]);
    apiSync('/api/properties', 'POST', newProp);
    logAction('Cadastro de Propriedade', 'Cliente', newProp.name, `Cadastrou propriedade ${newProp.name} para o cliente ${newProp.clientName}`);
    return newProp;
  };

  const addTalhao = (talhaoData: Omit<Talhao, 'id'>): Talhao => {
    const newTalhao: Talhao = {
      ...talhaoData,
      id: `talhao-${Date.now()}`,
      companyId: currentCompany.id,
    };
    setAllTalhoes((prev) => [newTalhao, ...prev]);
    apiSync('/api/talhoes', 'POST', newTalhao);
    logAction('Cadastro de Talhão', 'Cliente', newTalhao.name, `Cadastrou talhão ${newTalhao.name} (${newTalhao.areaHa} ha - ${newTalhao.crop})`);
    return newTalhao;
  };

  // Drone & Battery Actions
  const addDrone = (droneData: Omit<Drone, 'id' | 'flightHours' | 'accumulatedHectares'>): Drone => {
    const newDrone: Drone = {
      ...droneData,
      id: `drone-${Date.now()}`,
      companyId: currentCompany.id,
      flightHours: 0,
      accumulatedHectares: 0,
    };
    setAllDrones((prev) => [newDrone, ...prev]);
    apiSync('/api/drones', 'POST', newDrone);
    logAction('Cadastro de Drone', 'Drone', newDrone.model, `Cadastrou drone ${newDrone.model} (${newDrone.assetTag})`);
    return newDrone;
  };

  const updateDroneStatus = (droneId: string, status: Drone['status']) => {
    apiSync(`/api/drones/${droneId}/status`, 'PATCH', { status });
    setAllDrones((prev) =>
      prev.map((d) => (d.id === droneId && d.companyId === currentCompany.id ? { ...d, status } : d))
    );
  };

  const addBattery = (batteryData: Omit<Battery, 'id'>): Battery => {
    const newBattery: Battery = {
      ...batteryData,
      id: `bat-${Date.now()}`,
      companyId: currentCompany.id,
    };
    setAllBatteries((prev) => [newBattery, ...prev]);
    apiSync('/api/batteries', 'POST', newBattery);
    return newBattery;
  };

  const updateBatteryCycles = (batteryId: string, newCycles: number) => {
    apiSync(`/api/batteries/${batteryId}/cycles`, 'PATCH', { cycles: newCycles });
    setAllBatteries((prev) =>
      prev.map((b) => {
        if (b.id === batteryId && b.companyId === currentCompany.id) {
          const max = b.maxRecommendedCycles || 500;
          const health = Math.max(10, Math.round(((max - newCycles) / max) * 100));
          const cond: BatteryStatus =
            health > 80 ? 'excelente' : health > 50 ? 'boa' : health > 25 ? 'atencao' : 'limite_atingido';
          return { ...b, cycles: newCycles, healthPercent: health, condition: cond };
        }
        return b;
      })
    );
  };

  const addMaintenanceRecord = (recordData: Omit<MaintenanceRecord, 'id'>) => {
    const newRec: MaintenanceRecord = {
      ...recordData,
      id: `maint-${Date.now()}`,
      companyId: currentCompany.id,
    };
    setAllMaintenanceRecords((prev) => [newRec, ...prev]);
    apiSync('/api/maintenance', 'POST', newRec);

    // Also add to Accounts Payable if cost > 0
    if (newRec.cost > 0) {
      const newPay: AccountPayable = {
        id: `pay-${Date.now()}`,
        companyId: currentCompany.id,
        costCenter: 'manutencao',
        supplierName: newRec.provider,
        description: `Manutenção ${newRec.type.toUpperCase()}: ${newRec.droneModel} - ${newRec.description.substring(0, 40)}`,
        amount: newRec.cost,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        status: 'aberto',
        droneId: newRec.droneId,
        isRecurring: false,
      };
      setAllAccountsPayable((prev) => [newPay, ...prev]);
      apiSync('/api/finance/payables', 'POST', newPay);
    }

    logAction('Registro de Manutenção', 'Drone', newRec.droneModel, `Registrou manutenção ${newRec.type} no valor de R$ ${newRec.cost}`);
  };

  // Pilot Actions
  const addPilot = (pilotData: Omit<Pilot, 'id' | 'totalHectaresSprayed' | 'flightHours'>): Pilot => {
    const newPilot: Pilot = {
      ...pilotData,
      id: `pilot-${Date.now()}`,
      companyId: currentCompany.id,
      totalHectaresSprayed: 0,
      flightHours: 0,
    };
    setAllPilots((prev) => [newPilot, ...prev]);
    apiSync('/api/pilots', 'POST', newPilot);
    logAction('Cadastro de Piloto', 'Piloto', newPilot.name, `Cadastrou piloto ${newPilot.name} com modelo de comissão ${newPilot.commissionModel}`);
    return newPilot;
  };

  const updatePilot = (pilotId: string, updates: Partial<Pilot>) => {
    apiSync(`/api/pilots/${pilotId}`, 'PUT', updates);
    setAllPilots((prev) => prev.map((p) => (p.id === pilotId && p.companyId === currentCompany.id ? { ...p, ...updates } : p)));
  };

  // Financial Actions & The Fundamental Commission Release Rule
  const addAccountReceivable = (recData: Omit<AccountReceivable, 'id'>) => {
    const newRec: AccountReceivable = {
      ...recData,
      id: `rec-${Date.now()}`,
      companyId: currentCompany.id,
    };
    setAllAccountsReceivable((prev) => [newRec, ...prev]);
    apiSync('/api/finance/receivables', 'POST', newRec);
  };

  // Settle Account Receivable -> TRIGGERS PILOT COMMISSION LIBERATION!
  const settleAccountReceivable = (recId: string, paymentMethod: PaymentMethod | string = 'pix') => {
    const today = new Date().toISOString().split('T')[0];
    let matchingOsNumber = '';
    const normalizedMethod = typeof paymentMethod === 'string' ? paymentMethod.toLowerCase() : paymentMethod;
    const safeMethod: PaymentMethod =
      normalizedMethod === 'pix' ||
      normalizedMethod === 'transferencia' ||
      normalizedMethod === 'boleto' ||
      normalizedMethod === 'cartao' ||
      normalizedMethod === 'dinheiro'
        ? (normalizedMethod as PaymentMethod)
        : 'pix';

    apiSync(`/api/finance/receivables/${recId}/settle`, 'POST', { paymentMethod: safeMethod });

    setAllAccountsReceivable((prev) =>
      prev.map((rec) => {
        if (rec.id === recId && rec.companyId === currentCompany.id) {
          if (rec.status === 'pago') return rec; // Idempotent: already paid
          matchingOsNumber = rec.osNumber;
          logAction(
            'Baixa de Conta a Receber',
            'Financeiro',
            rec.osNumber,
            `Recebeu R$ ${rec.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} do cliente ${rec.clientName} via ${safeMethod.toUpperCase()}`,
            'Aberto',
            'Pago'
          );
          return {
            ...rec,
            status: 'pago',
            paymentDate: today,
            paymentMethod: safeMethod,
          };
        }
        return rec;
      })
    );

    // Fundamental Rule: Release Pilot Commission when Client Pays!
    if (matchingOsNumber) {
      setAllPilotCommissions((prev) =>
        prev.map((comm) => {
          if (comm.companyId === currentCompany.id && (comm.osNumber === matchingOsNumber || (matchingOsNumber && comm.osNumber.includes(matchingOsNumber)))) {
            logAction(
              'Comissão de Piloto Liberada Automaticamente',
              'Comissão',
              comm.osNumber,
              `Comissão de R$ ${comm.commissionAmount.toFixed(2)} do piloto ${comm.pilotName} foi LIBERADA após pagamento do cliente.`,
              'Aguardando Pagamento',
              'Liberada'
            );
            return {
              ...comm,
              status: 'liberada',
              clientPaidDate: today,
              releasedDate: today,
            };
          }
          return comm;
        })
      );

      // Update OS status to 'pago'
      setAllServiceOrders((prev) =>
        prev.map((os) => (os.companyId === currentCompany.id && os.osNumber === matchingOsNumber ? { ...os, status: 'pago' } : os))
      );
    }
  };

  const addAccountPayable = (payData: Omit<AccountPayable, 'id'>) => {
    const newPay: AccountPayable = {
      ...payData,
      id: `pay-${Date.now()}`,
      companyId: currentCompany.id,
    };
    setAllAccountsPayable((prev) => [newPay, ...prev]);
    apiSync('/api/finance/payables', 'POST', newPay);
  };

  const settleAccountPayable = (payId: string) => {
    const today = new Date().toISOString().split('T')[0];
    apiSync(`/api/finance/payables/${payId}/pay`, 'POST');
    setAllAccountsPayable((prev) =>
      prev.map((p) => {
        if (p.id === payId && p.companyId === currentCompany.id) {
          if (p.status === 'pago') return p; // Idempotent: already paid
          logAction('Pagamento de Conta a Pagar', 'Financeiro', p.supplierName, `Pagou R$ ${p.amount.toFixed(2)} para ${p.supplierName}`);
          return { ...p, status: 'pago', paymentDate: today };
        }
        return p;
      })
    );
  };

  const updateCommissionStatus = (commissionId: string, status: PilotCommissionRecord['status']) => {
    const today = new Date().toISOString().split('T')[0];
    apiSync(`/api/commissions/${commissionId}/status`, 'PATCH', { status });
    setAllPilotCommissions((prev) =>
      prev.map((comm) => {
        if (comm.id === commissionId && comm.companyId === currentCompany.id) {
          logAction(
            'Atualização de Comissão',
            'Comissão',
            comm.osNumber,
            `Alterou comissão de ${comm.pilotName} para ${status.toUpperCase()} (R$ ${comm.commissionAmount.toFixed(2)})`
          );
          return {
            ...comm,
            status,
            approvedDate: status === 'aprovada' ? today : comm.approvedDate,
            paidDate: status === 'paga' ? today : comm.paidDate,
          };
        }
        return comm;
      })
    );
  };

  // Fitossanitário Product & Documents
  const addProduct = (prodData: Omit<FitossanitarioProduct, 'id' | 'lastUpdated'>): FitossanitarioProduct => {
    const newProd: FitossanitarioProduct = {
      ...prodData,
      id: `prod-${Date.now()}`,
      status: prodData.status || 'ativo',
      lastUpdated: new Date().toISOString().split('T')[0],
    };
    setProducts((prev) => [newProd, ...prev]);
    logAction('Cadastro de Produto Fitossanitário', 'Configuração', newProd.commercialName, `Cadastrou o produto ${newProd.commercialName} (${newProd.productClass}) - ${newProd.activeIngredient}`);
    return newProd;
  };

  const updateProduct = (productId: string, updates: Partial<FitossanitarioProduct>) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId
          ? {
              ...p,
              ...updates,
              lastUpdated: new Date().toISOString().split('T')[0],
            }
          : p
      )
    );
    logAction('Atualização de Produto Fitossanitário', 'Configuração', productId, `Atualizou informações do produto ${updates.commercialName || productId}`);
  };

  const toggleProductStatus = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          const newStatus = p.status === 'inativo' ? 'ativo' : 'inativo';
          logAction('Alteração de Status de Produto', 'Configuração', p.commercialName, `Alterou status do produto ${p.commercialName} para ${newStatus.toUpperCase()}`);
          return {
            ...p,
            status: newStatus,
            lastUpdated: new Date().toISOString().split('T')[0],
          };
        }
        return p;
      })
    );
  };

  const addDocument = (docData: Omit<DocumentRecord, 'id' | 'uploadDate'>) => {
    const newDoc: DocumentRecord = {
      ...docData,
      id: `doc-${Date.now()}`,
      uploadDate: new Date().toISOString().split('T')[0],
      companyId: currentCompany.id,
    };
    setAllDocuments((prev) => [newDoc, ...prev]);
    logAction('Upload de Documento', 'Configuração', newDoc.title, `Anexou documento ${newDoc.title} (${newDoc.category})`);
  };

  // Receipt Notes & Field Expenses Handlers
  const addReceiptNote = (noteData: Omit<ReceiptNote, 'id' | 'createdAt'>): ReceiptNote => {
    const newNote: ReceiptNote = {
      ...noteData,
      id: `not-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      createdAt: new Date().toISOString(),
      companyId: currentCompany.id,
      pilotId: noteData.pilotId !== undefined ? noteData.pilotId : '',
      pilotName: noteData.pilotName || (noteData.pilotId ? 'Piloto' : 'Equipe de Campo (Sem piloto associado)'),
    };
    setAllReceiptNotes((prev) => [newNote, ...prev]);
    apiSync('/api/reimbursements', 'POST', newNote);
    logAction(
      'Registro de Notinha/Despesa',
      'Financeiro',
      newNote.id,
      `Piloto ${newNote.pilotName} registrou notinha de R$ ${newNote.totalAmount.toFixed(2)} (${newNote.establishmentName} - ${newNote.category})`
    );
    return newNote;
  };

  const updateReceiptNote = (id: string, updates: Partial<ReceiptNote>) => {
    apiSync(`/api/reimbursements/${id}`, 'PUT', updates);
    setAllReceiptNotes((prev) =>
      prev.map((note) => (note.id === id && note.companyId === currentCompany.id ? { ...note, ...updates } : note))
    );
    logAction('Atualização de Notinha', 'Financeiro', id, `Notinha ${id} atualizada`);
  };

  const deleteReceiptNote = (id: string) => {
    const target = allReceiptNotes.find((n) => n.id === id && n.companyId === currentCompany.id);
    apiSync(`/api/reimbursements/${id}`, 'DELETE');
    setAllReceiptNotes((prev) => prev.filter((note) => note.id !== id || note.companyId !== currentCompany.id));
    if (target) {
      logAction('Exclusão de Notinha', 'Financeiro', id, `Notinha ${target.establishmentName} de R$ ${target.totalAmount.toFixed(2)} foi removida`);
    }
  };

  const approveReceiptReimbursement = (id: string) => {
    apiSync(`/api/reimbursements/${id}/approve`, 'PATCH');
    setAllReceiptNotes((prev) =>
      prev.map((note) =>
        note.id === id && note.companyId === currentCompany.id
          ? {
              ...note,
              reimbursementStatus: 'aprovado',
              approvedDate: new Date().toISOString(),
            }
          : note
      )
    );
    const target = allReceiptNotes.find((n) => n.id === id && n.companyId === currentCompany.id);
    logAction('Aprovação de Reembolso', 'Financeiro', id, `Reembolso da notinha de R$ ${target?.totalAmount.toFixed(2) || '0'} aprovado para ${target?.pilotName || 'Piloto'}`);
  };

  const markReceiptAsReimbursed = (id: string) => {
    apiSync(`/api/reimbursements/${id}/reimburse`, 'PATCH');
    setAllReceiptNotes((prev) =>
      prev.map((note) =>
        note.id === id && note.companyId === currentCompany.id
          ? {
              ...note,
              reimbursementStatus: 'reembolsado',
              reimbursedDate: new Date().toISOString(),
            }
          : note
      )
    );
    const target = allReceiptNotes.find((n) => n.id === id && n.companyId === currentCompany.id);
    logAction('Liquidação de Reembolso', 'Financeiro', id, `Reembolso de R$ ${target?.totalAmount.toFixed(2) || '0'} pago ao piloto ${target?.pilotName || ''}`);
  };

  const batchApproveReimbursements = (pilotId?: string, month?: string) => {
    apiSync('/api/reimbursements/batch-approve', 'POST', { pilotId, month });
    setAllReceiptNotes((prev) =>
      prev.map((note) => {
        const matchesCompany = note.companyId === currentCompany.id;
        const matchesPilot = !pilotId || note.pilotId === pilotId;
        const matchesMonth = !month || (note.date || '').startsWith(month);
        if (matchesCompany && matchesPilot && matchesMonth && note.reimbursementStatus === 'pendente') {
          return {
            ...note,
            reimbursementStatus: 'aprovado',
            approvedDate: new Date().toISOString(),
          };
        }
        return note;
      })
    );
    logAction('Aprovação em Lote', 'Financeiro', 'batch', `Aprovados reembolsos pendentes em lote ${pilotId ? `para piloto ${pilotId}` : 'de todos os pilotos'}`);
  };

  const scanReceiptWithAI = async (imageBase64: string, mimeType?: string, hints?: any) => {
    try {
      const response = await fetch('/api/ai/scan-receipt', {
        method: 'POST',
        headers: getAuthHeaders(),
        credentials: 'include',
        body: JSON.stringify({
          imageBase64,
          mimeType: mimeType || 'image/jpeg',
          ...hints,
        }),
      });

      if (!response.ok) {
        throw new Error(`Erro na API de leitura de recibos (${response.status})`);
      }

      const result = await response.json();
      return result;
    } catch (err: any) {
      console.warn('Erro ao chamar /api/ai/scan-receipt:', err);
      return {
        success: false,
        source: 'error',
        data: {
          establishmentName: hints?.establishmentHint || 'Comprovante / Recibo',
          cnpj: '',
          date: new Date().toISOString().split('T')[0],
          time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
          category: 'alimentacao' as ReceiptCategory,
          totalAmount: 0,
          paymentMethod: 'pix_piloto',
          reimbursementStatus: 'pendente',
          fuelDetails: null,
          items: [],
          confidenceScore: 0,
          notes: 'Não foi possível ler os dados automaticamente. Por favor, preencha ou ajuste manualmente.',
        },
      };
    }
  };

  const getPilotMonthlyExpenses = (month?: string, pilotId?: string): PilotMonthlyExpenseSummary[] => {
    const temporal = getTemporalContext();
    const targetMonth = month || temporal.currentMonthStr;
    const compNotes = receiptNotes.filter(
      (n) => n.companyId === currentCompany.id && (n.date || '').startsWith(targetMonth)
    );

    const relevantPilots = pilotId ? pilots.filter((p) => p.id === pilotId) : pilots;

    const summaries: PilotMonthlyExpenseSummary[] = relevantPilots.map((pilot) => {
      const pilotNotes = compNotes.filter((n) => n.pilotId === pilot.id || (n.pilotName && n.pilotName.toLowerCase().includes(pilot.name.toLowerCase())));
      
      const totalNotesCount = pilotNotes.length;
      const totalSpent = pilotNotes.reduce((sum, n) => sum + (n.totalAmount || 0), 0);
      
      const fuelNotes = pilotNotes.filter((n) => n.category === 'combustivel');
      const fuelSpent = fuelNotes.reduce((sum, n) => sum + (n.totalAmount || 0), 0);
      const fuelLiters = fuelNotes.reduce((sum, n) => sum + (n.fuelDetails?.liters || 0), 0);

      const foodSpent = pilotNotes.filter((n) => n.category === 'alimentacao').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
      const marketSpent = pilotNotes.filter((n) => n.category === 'mercado').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
      const maintenanceSpent = pilotNotes.filter((n) => n.category === 'manutencao_pecas').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
      const hotelSpent = pilotNotes.filter((n) => n.category === 'hospedagem').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
      const tollSpent = pilotNotes.filter((n) => n.category === 'pedagio').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
      const otherSpent = pilotNotes.filter((n) => n.category === 'outro').reduce((sum, n) => sum + (n.totalAmount || 0), 0);

      const reimbursementPending = pilotNotes.filter((n) => n.reimbursementStatus === 'pendente').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
      const reimbursementApproved = pilotNotes.filter((n) => n.reimbursementStatus === 'aprovado').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
      const reimbursementPaid = pilotNotes.filter((n) => n.reimbursementStatus === 'reembolsado').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
      const corporateCardSpent = pilotNotes.filter((n) => n.reimbursementStatus === 'corporativo' || n.paymentMethod === 'cartao_corporativo').reduce((sum, n) => sum + (n.totalAmount || 0), 0);

      return {
        pilotId: pilot.id,
        pilotName: pilot.name,
        month: targetMonth,
        totalNotesCount,
        totalSpent,
        fuelSpent,
        fuelLiters,
        foodSpent,
        marketSpent,
        maintenanceSpent,
        hotelSpent,
        tollSpent,
        otherSpent,
        reimbursementPending,
        reimbursementApproved,
        reimbursementPaid,
        corporateCardSpent,
      };
    });

    // If there are receipts unlinked to known pilots (e.g. general field team) and not filtering a single pilot
    if (!pilotId) {
      const unassignedNotes = compNotes.filter((n) => !n.pilotId || !pilots.some((p) => p.id === n.pilotId));
      if (unassignedNotes.length > 0) {
        const totalNotesCount = unassignedNotes.length;
        const totalSpent = unassignedNotes.reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const fuelNotes = unassignedNotes.filter((n) => n.category === 'combustivel');
        const fuelSpent = fuelNotes.reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const fuelLiters = fuelNotes.reduce((sum, n) => sum + (n.fuelDetails?.liters || 0), 0);
        const foodSpent = unassignedNotes.filter((n) => n.category === 'alimentacao').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const marketSpent = unassignedNotes.filter((n) => n.category === 'mercado').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const maintenanceSpent = unassignedNotes.filter((n) => n.category === 'manutencao_pecas').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const hotelSpent = unassignedNotes.filter((n) => n.category === 'hospedagem').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const tollSpent = unassignedNotes.filter((n) => n.category === 'pedagio').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const otherSpent = unassignedNotes.filter((n) => n.category === 'outro').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const reimbursementPending = unassignedNotes.filter((n) => n.reimbursementStatus === 'pendente').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const reimbursementApproved = unassignedNotes.filter((n) => n.reimbursementStatus === 'aprovado').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const reimbursementPaid = unassignedNotes.filter((n) => n.reimbursementStatus === 'reembolsado').reduce((sum, n) => sum + (n.totalAmount || 0), 0);
        const corporateCardSpent = unassignedNotes.filter((n) => n.reimbursementStatus === 'corporativo' || n.paymentMethod === 'cartao_corporativo').reduce((sum, n) => sum + (n.totalAmount || 0), 0);

        summaries.push({
          pilotId: '',
          pilotName: 'Equipe de Campo (Sem piloto associado)',
          month: targetMonth,
          totalNotesCount,
          totalSpent,
          fuelSpent,
          fuelLiters,
          foodSpent,
          marketSpent,
          maintenanceSpent,
          hotelSpent,
          tollSpent,
          otherSpent,
          reimbursementPending,
          reimbursementApproved,
          reimbursementPaid,
          corporateCardSpent,
        });
      }
    }

    return summaries;
  };

  // Structured Rich Context payload for Gemini Copilot with ALL platform details
  const getCompanyContextForAI = () => {
    const temporal = getTemporalContext();
    const currentMonthStr = temporal.currentMonthStr;
    const monthlyPilotExpenses = getPilotMonthlyExpenses(currentMonthStr);
    return {
      companyName: currentCompany.name,
      tradeName: currentCompany.tradeName,
      ownerName: currentCompany.ownerName,
      city: `${currentCompany.city}/${currentCompany.state}`,
      address: currentCompany.address,
      cnpj: currentCompany.cnpj,
      phone: currentCompany.phone,
      email: currentCompany.email,
      temporalInfo: {
        currentDate: temporal.todayStr,
        currentYear: temporal.currentYear,
        currentMonth: temporal.currentMonth,
        currentMonthStr: temporal.currentMonthStr,
        currentMonthName: temporal.currentMonthName,
        currentPeriod: temporal.currentPeriodLabel,
        currentPeriodLong: temporal.currentPeriodLongLabel,
        previousMonthStr: temporal.previousMonthStr,
        previousMonthName: temporal.previousMonthName,
        previousPeriod: temporal.previousPeriodLabel,
        previousPeriodLong: temporal.previousPeriodLongLabel,
        today: temporal.todayStr,
        yesterday: temporal.yesterdayStr,
        thisWeekStart: temporal.thisWeekStart,
        thisWeekEnd: temporal.thisWeekEnd,
        lastWeekStart: temporal.lastWeekStart,
        lastWeekEnd: temporal.lastWeekEnd,
        last7DaysStart: temporal.last7DaysStart,
        last30DaysStart: temporal.last30DaysStart,
        last90DaysStart: temporal.last90DaysStart,
        thisYearStart: temporal.thisYearStart,
        thisYearEnd: temporal.thisYearEnd,
        lastYear: temporal.lastYear,
        lastYearStart: temporal.lastYearStart,
        lastYearEnd: temporal.lastYearEnd,
      },
      metrics,
      score: droneIAScore,
      receiptExpensesSummary: {
        currentMonth: currentMonthStr,
        currentPeriod: temporal.currentPeriodLabel,
        totalReceiptsSpent: metrics.totalReceiptsSpent,
        totalReimbursementsPending: metrics.totalReimbursementsPending,
        pilotsExpenseSummary: monthlyPilotExpenses,
        recentReceipts: receiptNotes.slice(0, 25).map((n) => ({
          pilot: n.pilotName,
          pilotId: n.pilotId,
          date: n.date,
          establishment: n.establishmentName,
          category: n.category,
          amount: n.totalAmount,
          status: n.reimbursementStatus,
          payment: n.paymentMethod,
          fuelLiters: n.fuelDetails?.liters,
          fuelType: n.fuelDetails?.fuelType,
          items: (n.items || []).map((i) => `${i.description} (R$ ${i.totalPrice})`).join(', '),
        })),
      },
      drones: drones.map((d) => ({
        id: d.id,
        tag: d.assetTag,
        model: d.model,
        serialNumber: d.serialNumber,
        hours: d.flightHours,
        ha: d.accumulatedHectares,
        tankL: d.tankCapacityLiters,
        status: d.status,
        anac: d.anacRegistration,
        sprayWidthM: d.sprayWidthM,
        maxSpeedMs: d.maxSpeedMs,
        nozzleType: d.nozzleType,
        nextMaintenanceHours: d.nextMaintenanceHours,
        notes: d.notes,
      })),
      batteries: batteries.map((b) => ({
        id: b.id,
        identifier: b.identifier,
        model: b.model,
        serialNumber: b.serialNumber,
        cycles: b.cycles,
        maxCycles: b.maxRecommendedCycles,
        healthPercent: b.healthPercent,
        condition: b.condition,
        status: b.status,
        capacityMah: b.capacityMah,
        voltageV: b.voltageV,
        notes: b.notes,
      })),
      maintenances: maintenanceRecords.map((m) => ({
        date: m.date,
        drone: m.droneModel,
        type: m.type,
        cost: m.cost,
        desc: m.description,
        provider: m.provider,
        parts: m.replacedParts,
        nextDueHours: m.nextDueHours,
      })),
      pilots: pilots.map((p) => {
        const pilotOS = serviceOrders.filter(
          (os) => os.pilotId === p.id || (os.pilotName && os.pilotName.toLowerCase().includes(p.name.toLowerCase()))
        );
        const thisMonthOS = pilotOS.filter(
          (os) => (os.scheduledDate || '').startsWith(currentMonthStr) || (os.completedDate || '').startsWith(currentMonthStr)
        );
        const monthHa = thisMonthOS.reduce((acc, curr) => acc + (curr.areaHa || 0), 0);
        const monthCompletedHa = thisMonthOS
          .filter((os) => os.status === 'pago' || os.status === 'faturado' || os.status === 'concluido')
          .reduce((acc, curr) => acc + (curr.areaHa || 0), 0);
        const monthCommissionTotal = thisMonthOS.reduce(
          (acc, curr) => acc + (curr.calculatedPilotCommission || 0),
          0
        );
        const monthReleasedCommission = thisMonthOS
          .filter((os) => os.commissionStatus === 'liberada')
          .reduce((acc, curr) => acc + (curr.calculatedPilotCommission || 0), 0);
        const monthPendingCommission = thisMonthOS
          .filter((os) => os.commissionStatus !== 'liberada')
          .reduce((acc, curr) => acc + (curr.calculatedPilotCommission || 0), 0);

        return {
          id: p.id,
          name: p.name,
          contract: p.contractType,
          model: p.commissionModel,
          ratePerHa: p.ratePerHectare,
          percentRate: p.percentRate,
          hybridFixed: p.hybridFixed,
          hybridRatePerHa: p.hybridRatePerHa,
          ha: p.totalHectaresSprayed,
          totalHectares: p.totalHectaresSprayed,
          hours: p.flightHours,
          totalFlightHours: p.flightHours,
          monthHectares: monthHa,
          monthCompletedHectares: monthCompletedHa,
          monthOrdersCount: thisMonthOS.length,
          monthCommissionTotal,
          monthReleasedCommission,
          monthPendingCommission,
          city: `${p.city}/${p.state}`,
          phone: p.phone,
          whatsapp: p.whatsapp,
          email: p.email,
          anacNumber: p.anacLicenseNumber || p.anacCode,
          caarNumber: p.caarNumber,
          caarValidity: p.caarValidity,
          status: p.status,
          serviceOrdersThisMonth: thisMonthOS.map((os) => ({
            osNumber: os.osNumber,
            client: os.clientName,
            property: os.propertyName,
            crop: os.crop,
            areaHa: os.areaHa,
            date: os.scheduledDate,
            status: os.status,
            commission: os.calculatedPilotCommission,
            commissionStatus: os.commissionStatus,
          })),
        };
      }),
      clients: clients.map((c) => ({
        id: c.id,
        name: c.name,
        contact: c.contactName,
        phone: c.phone,
        whatsapp: c.whatsapp,
        email: c.email,
        doc: c.cpfCnpj,
        city: `${c.city}/${c.state}`,
        address: c.address,
        totalHa: c.totalHectares,
        totalRevenue: c.totalRevenue,
        rating: c.rating,
        type: c.type,
        status: c.status,
        notes: c.notes,
        propertiesOwned: properties.filter((p) => p.clientId === c.id).map((p) => p.name),
      })),
      properties: properties.map((p) => {
        const propTalhoes = talhoes.filter((t) => t.propertyId === p.id);
        const hasCoords = typeof p.latitude === 'number' && typeof p.longitude === 'number' && !isNaN(p.latitude) && !isNaN(p.longitude) && p.latitude !== 0 && p.longitude !== 0;
        const lat = hasCoords ? p.latitude : undefined;
        const lng = hasCoords ? p.longitude : undefined;
        return {
          id: p.id,
          name: p.name,
          client: p.clientName,
          clientId: p.clientId,
          ha: p.totalAreaHa,
          city: `${p.city}/${p.state}`,
          address: p.address,
          manager: p.managerName,
          phone: p.phone,
          latitude: lat,
          longitude: lng,
          googleMapsUrl: hasCoords ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}` : null,
          wazeUrl: hasCoords ? `https://waze.com/ul?ll=${lat},${lng}&navigate=yes` : null,
          notes: p.notes,
          talhoes: propTalhoes.map((t) => ({
            name: t.name,
            ha: t.areaHa,
            crop: t.crop,
            stage: t.cropStage,
            lastApplication: t.lastApplicationDate,
          })),
        };
      }),
      talhoes: talhoes.map((t) => {
        const centerLat = t.center?.lat;
        const centerLng = t.center?.lng;
        const hasCoords = typeof centerLat === 'number' && typeof centerLng === 'number' && !isNaN(centerLat) && !isNaN(centerLng) && centerLat !== 0 && centerLng !== 0;
        const lat = hasCoords ? centerLat : undefined;
        const lng = hasCoords ? centerLng : undefined;
        return {
          id: t.id,
          name: t.name,
          property: t.propertyName,
          propertyId: t.propertyId,
          client: t.clientName,
          crop: t.crop,
          stage: t.cropStage,
          ha: t.areaHa,
          latitude: lat,
          longitude: lng,
          googleMapsUrl: hasCoords ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}` : null,
          wazeUrl: hasCoords ? `https://waze.com/ul?ll=${lat},${lng}&navigate=yes` : null,
          lastApplicationDate: t.lastApplicationDate,
          soilType: t.soilType,
          polygonPointsCount: (t.polygon || []).length,
          notes: t.notes,
        };
      }),
      products: products.map((pr) => ({
        id: pr.id,
        commercialName: pr.commercialName,
        manufacturer: pr.manufacturer,
        activeIngredient: pr.activeIngredient,
        mapa: pr.mapaRegistration,
        class: pr.productClass,
        formulation: pr.formulation,
        toxicologicalClass: pr.toxicologicalClass,
        environmentalClass: pr.environmentalClass,
        doseRange: pr.recommendedDoseRange,
        volumeCalda: pr.defaultVolumeCaldaLPerHa,
        targetPests: pr.targetPests,
        crops: pr.authorizedCrops,
        officialSource: pr.officialSource || 'AGROFIT/MAPA',
      })),
      crops: crops.map((cr) => ({
        id: cr.id,
        name: cr.name,
        category: cr.category,
        cycleDays: cr.standardCycleDays,
        pests: cr.commonPests,
        volumeLHa: cr.averageSprayingVolumeLPerHa,
      })),
      serviceOrders: serviceOrders.map((os) => ({
        id: os.id,
        osNumber: os.osNumber,
        client: os.clientName,
        property: os.propertyName,
        talhao: os.talhaoName,
        crop: os.crop,
        serviceType: os.serviceType,
        areaHa: os.areaHa,
        actualAreaSprayedHa: os.actualAreaSprayedHa || os.areaHa,
        pricePerHa: os.pricePerHa,
        totalAmount: os.finalAmount,
        cost: os.estimatedCost,
        margin: os.netMargin,
        marginPercent: os.finalAmount > 0 ? Number(((os.netMargin / os.finalAmount) * 100).toFixed(1)) : 0.0,
        status: os.status,
        date: os.scheduledDate,
        completedDate: os.completedDate,
        pilot: os.pilotName,
        pilotId: os.pilotId,
        drone: os.droneModel,
        droneId: os.droneId,
        commission: os.calculatedPilotCommission,
        commissionStatus: os.commissionStatus,
        weather: os.weatherConditions
          ? {
              windSpeed: os.weatherConditions.windSpeedKmH,
              temperature: os.weatherConditions.temperatureC,
              humidity: os.weatherConditions.humidityPercent,
              direction: os.weatherConditions.windDirection,
            }
          : undefined,
        products: (os.products || []).map((p) => ({
          name: p.commercialName,
          active: p.activeIngredient,
          targetPest: p.targetPest,
          dose: p.dosePerHa,
          unit: p.unit,
          volumeCalda: p.volumeCaldaLPerHa,
        })),
        notes: os.notes,
      })),
      quotes: quotes.map((q) => ({
        quoteNumber: q.quoteNumber,
        client: q.clientName,
        property: q.propertyName,
        crop: q.crop,
        areaHa: q.areaHa,
        pricePerHa: q.pricePerHa,
        discountPercent: q.discountPercent,
        finalAmount: q.finalAmount,
        status: q.status,
        validUntil: q.validUntil,
        paymentTerms: q.paymentTerms,
      })),
      financials: {
        receivablesPending: metrics.totalReceivablePending,
        receivablesOverdue: metrics.totalReceivableOverdue,
        totalPayable: metrics.totalPayable,
        totalReceived: metrics.totalReceived,
        netResult: metrics.netResult,
        marginPercent: metrics.averageMarginPercent,
        overdueItems: accountsReceivable
          .filter((r) => r.status === 'vencido')
          .map((r) => ({
            client: r.clientName,
            amount: r.amount,
            due: r.dueDate,
            os: r.osNumber,
            description: r.description,
          })),
        pendingItems: accountsReceivable
          .filter((r) => r.status === 'aberto')
          .map((r) => ({
            client: r.clientName,
            amount: r.amount,
            due: r.dueDate,
            os: r.osNumber,
            description: r.description,
          })),
        payableItems: accountsPayable.map((p) => ({
          supplier: p.supplierName,
          category: p.costCenter,
          amount: p.amount,
          due: p.dueDate,
          status: p.status,
          doc: p.documentNumber,
        })),
      },
      documents: documents.map((doc) => ({
        title: doc.title,
        category: doc.category,
        number: doc.documentNumber,
        issuingEntity: doc.issuingEntity,
        expiryDate: doc.expiryDate,
        status: doc.status,
      })),
    };
  };

  // Brand Kit derived for current company
  const brandKit: BrandIdentityKit = useMemo(() => {
    const existing = brandKits.find((k) => k.companyId === currentCompany.id);
    if (existing) return existing;
    // Fallback based on current company data
    return {
      id: `bkit-${currentCompany.id}`,
      companyId: currentCompany.id,
      companyName: currentCompany.name,
      tradeName: currentCompany.tradeName,
      slogan: 'Alta tecnologia e máxima precisão para sua lavoura.',
      primaryColor: '#123C2A',
      secondaryColor: '#2F6B3F',
      accentColor: '#D8C7A3',
      logoUrl: currentCompany.logoUrl,
      whatsapp: currentCompany.whatsapp,
      phone: currentCompany.phone,
      instagram: '@' + (currentCompany.tradeName.toLowerCase().replace(/\s+/g, '') || 'aeroagrodrones'),
      website: currentCompany.website,
      city: currentCompany.city,
      state: currentCompany.state,
      region: `${currentCompany.city} - ${currentCompany.state} e Região`,
      targetAudienceDefault: 'Produtores rurais de grãos e fibras, agrônomos e gestores de fazendas.',
      referenceImages: [],
    };
  }, [brandKits, currentCompany]);

  const updateBrandKit = (updates: Partial<BrandIdentityKit>) => {
    setBrandKits((prev) => {
      const idx = prev.findIndex((k) => k.companyId === currentCompany.id);
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], ...updates };
        return updated;
      } else {
        const newKit: BrandIdentityKit = {
          ...brandKit,
          ...updates,
          id: `bkit-${Date.now()}`,
          companyId: currentCompany.id,
        };
        return [...prev, newKit];
      }
    });
    logAction(
      'Atualizou Identidade Visual (Brand Kit)',
      'Configuração',
      brandKit.id,
      'Atualização de dados de marca e paleta de cores no MOUTRYX CREATIVE'
    );
  };

  const addBrandReferenceImage = (ref: Omit<ReferenceImage, 'id' | 'dateAdded'>) => {
    const newRef: ReferenceImage = {
      ...ref,
      id: `ref-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      dateAdded: new Date().toISOString().substring(0, 10),
    };
    updateBrandKit({
      referenceImages: [...(brandKit.referenceImages || []), newRef],
    });
  };

  const deleteBrandReferenceImage = (refId: string) => {
    updateBrandKit({
      referenceImages: (brandKit.referenceImages || []).filter((r) => r.id !== refId),
    });
  };

  const addCreativeAsset = (asset: Omit<CreativeAsset, 'id' | 'createdAt'>): CreativeAsset => {
    const newAsset: CreativeAsset = {
      ...asset,
      id: `crt-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      companyId: currentCompany.id,
      createdAt: new Date().toISOString(),
      isFavorite: asset.isFavorite ?? false,
    };
    setAllCreativeAssets((prev) => [newAsset, ...prev]);
    logAction(
      'Criou Nova Arte Publicitária',
      'Configuração',
      newAsset.id,
      `Criativo [${newAsset.format}] para ${newAsset.crop} - ${newAsset.service}`
    );
    return newAsset;
  };

  const updateCreativeAsset = (id: string, updates: Partial<CreativeAsset>) => {
    setAllCreativeAssets((prev) =>
      prev.map((item) => (item.id === id && item.companyId === currentCompany.id ? { ...item, ...updates } : item))
    );
  };

  const deleteCreativeAsset = (id: string) => {
    setAllCreativeAssets((prev) => prev.filter((item) => item.id !== id || item.companyId !== currentCompany.id));
  };

  const toggleFavoriteCreative = (id: string) => {
    setAllCreativeAssets((prev) =>
      prev.map((item) => (item.id === id && item.companyId === currentCompany.id ? { ...item, isFavorite: !item.isFavorite } : item))
    );
  };

  const duplicateCreativeAsset = (id: string): CreativeAsset => {
    const item = allCreativeAssets.find((a) => a.id === id && a.companyId === currentCompany.id);
    if (!item) throw new Error('Criativo não encontrado no tenant ativo');
    const duplicate: CreativeAsset = {
      ...item,
      id: `crt-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      companyId: currentCompany.id,
      title: `${item.title} (Cópia)`,
      createdAt: new Date().toISOString(),
    };
    setAllCreativeAssets((prev) => [duplicate, ...prev]);
    return duplicate;
  };

  const addCreativeCampaign = (campaign: Omit<CreativeCampaign, 'id' | 'createdAt'>): CreativeCampaign => {
    const newCmp: CreativeCampaign = {
      ...campaign,
      id: `cmp-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      companyId: currentCompany.id,
      createdAt: new Date().toISOString(),
    };
    setAllCreativeCampaigns((prev) => [newCmp, ...prev]);
    logAction(
      'Criou Campanha de Marketing Completa',
      'Configuração',
      newCmp.id,
      `Campanha "${newCmp.title}" para ${newCmp.service} em ${newCmp.region}`
    );
    return newCmp;
  };

  const updateCreativeCampaign = (id: string, updates: Partial<CreativeCampaign>) => {
    setAllCreativeCampaigns((prev) =>
      prev.map((cmp) => (cmp.id === id && cmp.companyId === currentCompany.id ? { ...cmp, ...updates } : cmp))
    );
  };

  const deleteCreativeCampaign = (id: string) => {
    setAllCreativeCampaigns((prev) => prev.filter((cmp) => cmp.id !== id || cmp.companyId !== currentCompany.id));
  };

  return (
    <AppContext.Provider
      value={{
        currentCompany,
        setCurrentCompanyId,
        companies,
        currentUserRole,
        setCurrentUserRole,
        currentUserId,
        currentUserName,
        activeTab,
        setActiveTab,
        isFieldMode,
        setIsFieldMode,
        searchQuery,
        setSearchQuery,
        isSearchOpen,
        setIsSearchOpen,
        pilots,
        drones,
        batteries,
        maintenanceRecords,
        droneMaintenances: maintenanceRecords,
        clients,
        properties,
        talhoes,
        crops,
        products,
        serviceOrders,
        quotes,
        accountsReceivable,
        accountsPayable,
        pilotCommissions,
        occurrences,
        documents,
        auditLogs,
        aiRecommendations,
        metrics,
        droneIAScore,
        addQuote,
        updateQuoteStatus,
        convertQuoteToOS,
        addServiceOrder,
        updateServiceOrderStatus,
        registerFieldOccurrence,
        addClient,
        addProperty,
        addTalhao,
        addDrone,
        updateDroneStatus,
        addBattery,
        updateBatteryCycles,
        addMaintenanceRecord,
        addPilot,
        updatePilot,
        addAccountReceivable,
        settleAccountReceivable,
        addAccountPayable,
        settleAccountPayable,
        payAccountPayable: settleAccountPayable,
        updateCommissionStatus,
        addProduct,
        updateProduct,
        toggleProductStatus,
        addDocument,
        receiptNotes,
        addReceiptNote,
        updateReceiptNote,
        deleteReceiptNote,
        approveReceiptReimbursement,
        markReceiptAsReimbursed,
        batchApproveReimbursements,
        scanReceiptWithAI,
        getPilotMonthlyExpenses,
        logAction,
        getCompanyContextForAI,
        // MOUTRYX CREATIVE
        brandKits,
        brandKit,
        updateBrandKit,
        addBrandReferenceImage,
        deleteBrandReferenceImage,
        creativeAssets,
        addCreativeAsset,
        updateCreativeAsset,
        deleteCreativeAsset,
        toggleFavoriteCreative,
        duplicateCreativeAsset,
        creativeCampaigns,
        addCreativeCampaign,
        updateCreativeCampaign,
        deleteCreativeCampaign,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
