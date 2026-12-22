import React from 'react';
import type { ViewType } from '../types';
import { DocumentIcon, ProxyIcon, VehicleFlowIcon, StockIcon, CrmIcon, LogoutIcon } from './Icons';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
}

const navItems = [
  { id: 'stock', label: 'Estoque', icon: <StockIcon className="w-6 h-6 shrink-0" /> },
  { id: 'sales-crm', label: 'CRM de Vendas', icon: <CrmIcon className="w-6 h-6 shrink-0" /> },
  { id: 'documents', label: 'Gestão de Documentos', icon: <DocumentIcon className="w-6 h-6 shrink-0" /> },
  { id: 'proxies', label: 'Procurações', icon: <ProxyIcon className="w-6 h-6 shrink-0" /> },
  { id: 'vehicle-flow', label: 'Entrada/Saída', icon: <VehicleFlowIcon className="w-6 h-6 shrink-0" /> },
] as const;

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const { user, logout } = useAuth();

  return (
    <aside className="w-72 bg-white shadow-lg h-full flex flex-col shrink-0 no-print">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-black text-gray-800 tracking-wider">
          Veiculos<span className="text-brand-orange-dark">Hub</span>
        </h1>
      </div>
      <nav className="flex-1 pt-3 overflow-y-auto" aria-label="Menu principal">
        <ul>
          {navItems.map(item => {
            const isActive = activeView === item.id;
            const activeClasses = 'bg-brand-orange-light text-brand-orange-dark border-r-4 border-brand-orange-dark';
            const inactiveClasses = 'text-gray-800 hover:bg-gray-100';
            return (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center gap-3 text-left transition-all duration-150 px-5 py-3.5 ${
                    isActive ? activeClasses : inactiveClasses
                  }`}
                >
                  {item.icon}
                  <span className="text-base font-bold">{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-brand-orange text-white font-bold flex items-center justify-center shrink-0 text-sm">
              {user?.initials ?? 'VH'}
            </div>
            <div className="min-w-0">
              <p className="font-bold text-gray-800 text-sm truncate">{user?.name ?? 'Usuário'}</p>
              <p className="text-xs text-gray-500 truncate">{user?.roleLabel ?? ''}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Sair"
            aria-label="Sair"
            className="text-gray-400 hover:text-red-600 transition-colors p-1.5 rounded-lg hover:bg-gray-100"
          >
            <LogoutIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;