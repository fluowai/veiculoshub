
import React, { useState, useMemo } from 'react';
import { Document, DocumentStatus, DocumentType } from '../types';
import { DocumentIcon, IdCardIcon, HomeIcon, CarIcon } from './Icons';

const mockDocuments: Document[] = [
  { id: 'doc1', name: 'Contrato Compra e Venda - Corolla', owner: 'Carlos Pereira', uploadDate: '2023-10-26', type: DocumentType.CONTRACT, status: DocumentStatus.APPROVED },
  { id: 'doc2', name: 'RG Frente e Verso', owner: 'Juliana Costa', uploadDate: '2023-10-25', type: DocumentType.ID, status: DocumentStatus.PENDING },
  { id: 'doc3', name: 'DUT - Ford Ranger', owner: 'Ricardo Souza', uploadDate: '2023-10-24', type: DocumentType.VEHICLE_DOCUMENT, status: DocumentStatus.APPROVED },
  { id: 'doc4', name: 'Comprovante de Endereço', owner: 'Beatriz Lima', uploadDate: '2023-10-23', type: DocumentType.PROOF_OF_RESIDENCE, status: DocumentStatus.REJECTED },
  { id: 'doc5', name: 'CNH', owner: 'Lucas Martins', uploadDate: '2023-10-22', type: DocumentType.ID, status: DocumentStatus.PENDING },
  { id: 'doc6', name: 'Apólice de Seguro', owner: 'Márcia Oliveira', uploadDate: '2023-10-21', type: DocumentType.CONTRACT, status: DocumentStatus.APPROVED },
];

const getStatusBadge = (status: DocumentStatus) => {
    switch (status) {
        case DocumentStatus.APPROVED:
            return <span className="px-3 py-1 text-sm font-semibold text-green-800 bg-green-200 rounded-full">Aprovado</span>;
        case DocumentStatus.PENDING:
            return <span className="px-3 py-1 text-sm font-semibold text-yellow-800 bg-yellow-200 rounded-full">Pendente</span>;
        case DocumentStatus.REJECTED:
            return <span className="px-3 py-1 text-sm font-semibold text-red-800 bg-red-200 rounded-full">Rejeitado</span>;
    }
}

const getDocumentTypeIcon = (type: DocumentType) => {
    const iconProps = { className: "w-6 h-6 text-gray-500" };
    switch (type) {
        case DocumentType.CONTRACT:
            return <DocumentIcon {...iconProps} />;
        case DocumentType.ID:
            return <IdCardIcon {...iconProps} />;
        case DocumentType.PROOF_OF_RESIDENCE:
            return <HomeIcon {...iconProps} />;
        case DocumentType.VEHICLE_DOCUMENT:
            return <CarIcon {...iconProps} />;
        default:
            return <DocumentIcon {...iconProps} />;
    }
};

const DocumentManagementView: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all');
    const [typeFilter, setTypeFilter] = useState<DocumentType | 'all'>('all');

    const filteredDocuments = useMemo(() => {
        return mockDocuments.filter(doc => {
            const matchesSearch = `${doc.name} ${doc.owner}`.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
            const matchesType = typeFilter === 'all' || doc.type === typeFilter;
            return matchesSearch && matchesStatus && matchesType;
        });
    }, [searchTerm, statusFilter, typeFilter]);
    
    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">Gestão de Documentos</h2>
            
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <input 
                        type="text"
                        placeholder="Buscar por nome, proprietário..."
                        className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange md:col-span-2"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <select
                        className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as DocumentStatus | 'all')}
                    >
                        <option value="all">Todos os Status</option>
                        <option value={DocumentStatus.PENDING}>Pendente</option>
                        <option value={DocumentStatus.APPROVED}>Aprovado</option>
                        <option value={DocumentStatus.REJECTED}>Rejeitado</option>
                    </select>
                     <button className="w-full bg-brand-orange text-white font-bold py-3 px-6 text-lg rounded-lg hover:bg-brand-orange-dark transition-colors">
                        Adicionar Documento
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-lg text-left text-gray-600">
                        <thead className="text-base text-gray-700 uppercase bg-gray-200">
                            <tr>
                                <th scope="col" className="px-6 py-3">Documento</th>
                                <th scope="col" className="px-6 py-3">Proprietário</th>
                                <th scope="col" className="px-6 py-3">Data de Upload</th>
                                <th scope="col" className="px-6 py-3">Tipo</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDocuments.map(doc => (
                                <tr key={doc.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                        <div className="flex items-center gap-3">
                                            {getDocumentTypeIcon(doc.type)}
                                            <span>{doc.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">{doc.owner}</td>
                                    <td className="px-6 py-4">{new Date(doc.uploadDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                                     <td className="px-6 py-4">{doc.type}</td>
                                    <td className="px-6 py-4">{getStatusBadge(doc.status)}</td>
                                    <td className="px-6 py-4">
                                        <a href="#" className="font-medium text-brand-orange-dark hover:underline">Detalhes</a>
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

export default DocumentManagementView;
