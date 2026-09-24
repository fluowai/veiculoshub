import React, { useState, useMemo } from 'react';
import { Proxy, ProxyStatus } from '../types';
import { PdfIcon } from './Icons';

const mockProxies: Proxy[] = [
  { id: 'p1', grantor: 'Ana Beatriz Costa', grantee: 'Concessionária Auto+', linkedVehicle: 'Toyota Corolla | ABC-1234', issueDate: '2023-08-15', expiryDate: '2024-08-15', status: ProxyStatus.ACTIVE },
  { id: 'p2', grantor: 'Carlos Eduardo Lima', grantee: 'Concessionária Auto+', linkedVehicle: 'Honda Civic | DEF-5678', issueDate: '2022-05-20', expiryDate: '2023-05-20', status: ProxyStatus.EXPIRED },
  { id: 'p3', grantor: 'Daniela Ferreira Alves', grantee: 'Concessionária Auto+', linkedVehicle: 'Ford Ranger | GHI-9012', issueDate: '2023-01-10', expiryDate: '2024-01-10', status: ProxyStatus.ACTIVE },
  { id: 'p4', grantor: 'Eduardo Martins Souza', grantee: 'Concessionária Auto+', linkedVehicle: 'Hyundai Creta | JKL-3456', issueDate: '2023-11-01', expiryDate: '2023-11-10', status: ProxyStatus.REVOKED },
  { id: 'p5', grantor: 'Fernanda Gomes Ribeiro', grantee: 'Concessionária Auto+', linkedVehicle: 'Jeep Renegade | MNO-7890', issueDate: '2023-09-30', expiryDate: '2024-09-30', status: ProxyStatus.ACTIVE },
];

const getStatusBadge = (status: ProxyStatus) => {
    switch (status) {
        case ProxyStatus.ACTIVE:
            return <span className="px-3 py-1 text-sm font-semibold text-green-800 bg-green-200 rounded-full">Ativa</span>;
        case ProxyStatus.EXPIRED:
            return <span className="px-3 py-1 text-sm font-semibold text-gray-800 bg-gray-200 rounded-full">Expirada</span>;
        case ProxyStatus.REVOKED:
            return <span className="px-3 py-1 text-sm font-semibold text-red-800 bg-red-200 rounded-full">Revogada</span>;
    }
}

const ProcuracoesView: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<ProxyStatus | 'all'>('all');

    const filteredProxies = useMemo(() => {
        return mockProxies.filter(proxy => {
            const matchesSearch = `${proxy.grantor} ${proxy.grantee} ${proxy.linkedVehicle}`.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'all' || proxy.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [searchTerm, statusFilter]);

    const handleGeneratePdf = (proxy: Proxy) => {
        alert(`Gerando PDF para a procuração de "${proxy.grantor}"...\n\n(Esta é uma demonstração. Nenhuma ação real foi executada.)`);
    };
    
    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">Procurações</h2>
            
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input 
                        type="text"
                        placeholder="Buscar por outorgante, veículo..."
                        className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <select
                        className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as ProxyStatus | 'all')}
                    >
                        <option value="all">Todos os Status</option>
                        <option value={ProxyStatus.ACTIVE}>Ativa</option>
                        <option value={ProxyStatus.EXPIRED}>Expirada</option>
                        <option value={ProxyStatus.REVOKED}>Revogada</option>
                    </select>
                     <button className="w-full md:w-auto bg-brand-orange text-white font-bold py-3 px-6 text-lg rounded-lg hover:bg-brand-orange-dark transition-colors md:col-start-3">
                        Adicionar Procuração
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-lg text-left text-gray-600">
                        <thead className="text-base text-gray-700 uppercase bg-gray-200">
                            <tr>
                                <th scope="col" className="px-6 py-3">Outorgante</th>
                                <th scope="col" className="px-6 py-3">Veículo Vinculado</th>
                                <th scope="col" className="px-6 py-3">Emissão</th>
                                <th scope="col" className="px-6 py-3">Validade</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredProxies.map(proxy => (
                                <tr key={proxy.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                        {proxy.grantor}
                                        <p className="text-sm text-gray-500 font-normal">Outorgado: {proxy.grantee}</p>
                                    </td>
                                    <td className="px-6 py-4">{proxy.linkedVehicle}</td>
                                    <td className="px-6 py-4">{new Date(proxy.issueDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                                    <td className="px-6 py-4">{new Date(proxy.expiryDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                                    <td className="px-6 py-4">{getStatusBadge(proxy.status)}</td>
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-4">
                                            <a href="#" className="font-medium text-brand-orange-dark hover:underline">Detalhes</a>
                                            <button
                                                onClick={() => handleGeneratePdf(proxy)}
                                                title={`Gerar PDF para ${proxy.grantor}`}
                                                className="text-gray-400 hover:text-brand-orange-dark transition-colors"
                                            >
                                                <PdfIcon className="w-6 h-6" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default ProcuracoesView;