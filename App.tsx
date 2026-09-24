
import React, { useState } from 'react';
import Sidebar from './components/Sidebar';
import StockView from './components/StockView';
import SalesCRMView from './components/SalesCRMView';
import DocumentManagementView from './components/DocumentManagementView';
import ProcuracoesView from './components/ProcuracoesView';
import PlaceholderView from './components/PlaceholderView';

export type ViewType = 'stock' | 'sales-crm' | 'documents' | 'proxies' | 'vehicle-flow';

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>('stock');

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
        return <PlaceholderView title="Entrada/Saída de Veículos" />;
      default:
        return <StockView />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
        {renderView()}
      </main>
    </div>
  );
};

export default App;
