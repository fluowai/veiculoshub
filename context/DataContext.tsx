import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Vehicle,
  Deal,
  DealStage,
  Activity,
  LeadCadence,
  Document,
  Proxy,
  VehicleMovement,
} from '../types';
import {
  initialVehicles,
  initialDeals,
  initialDocuments,
  initialProxies,
  initialMovements,
} from '../data/mockData';
import { generateId } from '../utils/format';

const STORAGE_KEYS = {
  vehicles: 'veiculoshub_vehicles_v1',
  deals: 'veiculoshub_deals_v1',
  documents: 'veiculoshub_documents_v1',
  proxies: 'veiculoshub_proxies_v1',
  movements: 'veiculoshub_movements_v1',
};

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveToStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

interface DataContextValue {
  vehicles: Vehicle[];
  addVehicle: (vehicle: Omit<Vehicle, 'id'>) => void;
  updateVehicle: (id: string, patch: Partial<Vehicle>) => void;
  deleteVehicle: (id: string) => void;

  deals: Deal[];
  addDeal: (deal: Omit<Deal, 'id' | 'activityHistory' | 'lastContact' | 'cadenceStatus'>) => void;
  moveDealStage: (id: string, stage: DealStage) => void;
  addDealActivity: (dealId: string, activity: Omit<Activity, 'id' | 'date'>) => void;
  deleteDeal: (id: string) => void;

  documents: Document[];
  addDocument: (doc: Omit<Document, 'id'>) => void;
  updateDocument: (id: string, patch: Partial<Document>) => void;
  deleteDocument: (id: string) => void;

  proxies: Proxy[];
  addProxy: (proxy: Omit<Proxy, 'id'>) => void;
  updateProxy: (id: string, patch: Partial<Proxy>) => void;
  deleteProxy: (id: string) => void;

  movements: VehicleMovement[];
  addMovement: (movement: Omit<VehicleMovement, 'id'>) => void;
  deleteMovement: (id: string) => void;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => loadFromStorage(STORAGE_KEYS.vehicles, initialVehicles));
  const [deals, setDeals] = useState<Deal[]>(() => loadFromStorage(STORAGE_KEYS.deals, initialDeals));
  const [documents, setDocuments] = useState<Document[]>(() => loadFromStorage(STORAGE_KEYS.documents, initialDocuments));
  const [proxies, setProxies] = useState<Proxy[]>(() => loadFromStorage(STORAGE_KEYS.proxies, initialProxies));
  const [movements, setMovements] = useState<VehicleMovement[]>(() => loadFromStorage(STORAGE_KEYS.movements, initialMovements));

  useEffect(() => saveToStorage(STORAGE_KEYS.vehicles, vehicles), [vehicles]);
  useEffect(() => saveToStorage(STORAGE_KEYS.deals, deals), [deals]);
  useEffect(() => saveToStorage(STORAGE_KEYS.documents, documents), [documents]);
  useEffect(() => saveToStorage(STORAGE_KEYS.proxies, proxies), [proxies]);
  useEffect(() => saveToStorage(STORAGE_KEYS.movements, movements), [movements]);

  const addVehicle = useCallback((vehicle: Omit<Vehicle, 'id'>) => {
    setVehicles(prev => [{ ...vehicle, id: generateId('veh') }, ...prev]);
  }, []);

  const updateVehicle = useCallback((id: string, patch: Partial<Vehicle>) => {
    setVehicles(prev => prev.map(v => (v.id === id ? { ...v, ...patch } : v)));
  }, []);

  const deleteVehicle = useCallback((id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
  }, []);

  const addDeal = useCallback((deal: Omit<Deal, 'id' | 'activityHistory' | 'lastContact' | 'cadenceStatus'>) => {
    const newDeal: Deal = {
      ...deal,
      id: generateId('deal'),
      lastContact: new Date().toISOString(),
      cadenceStatus: deal.nextActionDate ? LeadCadence.UPCOMING : LeadCadence.DUE_TODAY,
      activityHistory: [],
    };
    setDeals(prev => [newDeal, ...prev]);
  }, []);

  const moveDealStage = useCallback((id: string, stage: DealStage) => {
    setDeals(prev =>
      prev.map(d =>
        d.id === id
          ? {
              ...d,
              stage,
              cadenceStatus: stage === DealStage.SOLD || stage === DealStage.LOST ? LeadCadence.NONE : d.cadenceStatus,
            }
          : d
      )
    );
  }, []);

  const addDealActivity = useCallback((dealId: string, activity: Omit<Activity, 'id' | 'date'>) => {
    const now = new Date().toISOString();
    const newActivity: Activity = { ...activity, id: generateId('act'), date: now };
    setDeals(prev =>
      prev.map(d =>
        d.id === dealId
          ? {
              ...d,
              lastContact: now,
              activityHistory: [newActivity, ...d.activityHistory],
            }
          : d
      )
    );
  }, []);

  const deleteDeal = useCallback((id: string) => {
    setDeals(prev => prev.filter(d => d.id !== id));
  }, []);

  const addDocument = useCallback((doc: Omit<Document, 'id'>) => {
    setDocuments(prev => [{ ...doc, id: generateId('doc') }, ...prev]);
  }, []);

  const updateDocument = useCallback((id: string, patch: Partial<Document>) => {
    setDocuments(prev => prev.map(d => (d.id === id ? { ...d, ...patch } : d)));
  }, []);

  const deleteDocument = useCallback((id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
  }, []);

  const addProxy = useCallback((proxy: Omit<Proxy, 'id'>) => {
    setProxies(prev => [{ ...proxy, id: generateId('prx') }, ...prev]);
  }, []);

  const updateProxy = useCallback((id: string, patch: Partial<Proxy>) => {
    setProxies(prev => prev.map(p => (p.id === id ? { ...p, ...patch } : p)));
  }, []);

  const deleteProxy = useCallback((id: string) => {
    setProxies(prev => prev.filter(p => p.id !== id));
  }, []);

  const addMovement = useCallback((movement: Omit<VehicleMovement, 'id'>) => {
    setMovements(prev => [{ ...movement, id: generateId('mov') }, ...prev]);
  }, []);

  const deleteMovement = useCallback((id: string) => {
    setMovements(prev => prev.filter(m => m.id !== id));
  }, []);

  return (
    <DataContext.Provider
      value={{
        vehicles,
        addVehicle,
        updateVehicle,
        deleteVehicle,
        deals,
        addDeal,
        moveDealStage,
        addDealActivity,
        deleteDeal,
        documents,
        addDocument,
        updateDocument,
        deleteDocument,
        proxies,
        addProxy,
        updateProxy,
        deleteProxy,
        movements,
        addMovement,
        deleteMovement,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = (): DataContextValue => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData deve ser usado dentro de DataProvider');
  return ctx;
};
