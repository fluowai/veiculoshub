import React from 'react';
import type { ViewType } from '../App';
import { DocumentIcon, ProxyIcon, VehicleFlowIcon, StockIcon, CrmIcon } from './Icons';

interface SidebarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
}

const navItems = [
  { id: 'stock', label: 'Estoque', icon: <StockIcon /> },
  { id: 'sales-crm', label: 'CRM de Vendas', icon: <CrmIcon /> },
  { id: 'documents', label: 'Gestão de Documentos', icon: <DocumentIcon /> },
  { id: 'proxies', label: 'Procurações', icon: <ProxyIcon /> },
  { id: 'vehicle-flow', label: 'Entrada/Saída', icon: <VehicleFlowIcon /> },
] as const;


const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  
  const NavLink: React.FC<{
    item: typeof navItems[number],
    isActive: boolean,
    onClick: () => void
  }> = ({ item, isActive, onClick }) => {
    const activeClasses = 'bg-brand-orange-light text-brand-orange-dark border-r-4 border-brand-orange-dark';
    const inactiveClasses = 'text-black hover:bg-gray-200';
    return (
      <li
        key={item.id}
        onClick={onClick}
        className={`flex items-center gap-4 cursor-pointer transition-all duration-200 p-4 ${isActive ? activeClasses : inactiveClasses}`}
      >
        {item.icon}
        <span className="text-2xl font-bold">{item.label}</span>
      </li>
    )
  }

  return (
    <aside className="w-80 bg-white shadow-lg h-full flex flex-col">
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-3xl font-black text-gray-800 tracking-wider">Dealer<span className="text-brand-orange-dark">CRM</span></h1>
      </div>
      <nav className="flex-1 pt-4">
        <ul>
            {navItems.map(item => (
                <NavLink 
                    key={item.id}
                    item={item}
                    isActive={activeView === item.id}
                    onClick={() => setActiveView(item.id)}
                />
            ))}
        </ul>
      </nav>
      <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3">
              <img src="https://picsum.photos/40/40" alt="User Avatar" className="rounded-full" />
              <div>
                <p className="font-bold text-gray-800 text-lg">Ana Silva</p>
                <p className="text-base text-gray-500">Gerente de Vendas</p>
              </div>
          </div>
      </div>
    </aside>
  );
};

export default Sidebar;