import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import StockView from './components/StockView';
import SalesCRMView from './components/SalesCRMView';
import DocumentManagementView from './components/DocumentManagementView';
import ProcuracoesView from './components/ProcuracoesView';
import VehicleFlowView from './components/VehicleFlowView';
import LoginView from './components/LoginView';
import { useAuth } from './context/AuthContext';
import type { ViewType } from './types';

export type { ViewType };

const VALID_VIEWS: ViewType[] = ['stock', 'sales-crm', 'documents', 'proxies', 'vehicle-flow'];

const parseHashView = (): ViewType => {
  const raw = window.location.hash.replace('#/', '').replace('#', '').trim() as ViewType;
  return VALID_VIEWS.includes(raw) ? raw : 'stock';
};

const App: React.FC = () => {
  const { user } = useAuth();
  const [activeView, setActiveViewState] = useState<ViewType>(() => parseHashView());

  const setActiveView = useCallback((view: ViewType) => {
    setActiveViewState(view);
    window.location.hash = `#/${view}`;
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActiveViewState(parseHashView());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (!user) {
    return <LoginView />;
  }

  const renderView = () => {
    switch (activeView) {
      case 'stock':
        return <StockView />;
      case 'sales-crm':
        return <SalesCRMView />;
      case 'documents':
        return <DocumentManagementView />;
      case 'proxies':
        return <ProcuracoesView />;
      case 'vehicle-flow':
        return <VehicleFlowView />;
      default:
        return <StockView />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans overflow-hidden">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">{renderView()}</main>
    </div>
  );
};

export default App;
