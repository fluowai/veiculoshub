import React, { useState, useMemo } from 'react';
import { Proxy, ProxyStatus } from '../types';
import { PdfIcon, TrashIcon } from './Icons';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Modal } from './Modal';
import { formatDateBR } from '../utils/format';
import { openProxyPrintWindow } from '../utils/pdf';

const getStatusBadge = (status: ProxyStatus) => {
  switch (status) {
    case ProxyStatus.ACTIVE:
      return <span className="px-3 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">Ativa</span>;
    case ProxyStatus.EXPIRED:
      return <span className="px-3 py-1 text-xs font-semibold text-gray-800 bg-gray-200 rounded-full">Expirada</span>;
    case ProxyStatus.REVOKED:
      return <span className="px-3 py-1 text-xs font-semibold text-red-800 bg-red-100 rounded-full">Revogada</span>;
  }
};

const ProcuracoesView: React.FC = () => {
  const { proxies, addProxy, updateProxy, deleteProxy } = useData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<ProxyStatus | 'all'>('all');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedProxyId, setSelectedProxyId] = useState<string | null>(null);

  // Add Form
  const [grantor, setGrantor] = useState('');
  const [grantee, setGrantee] = useState('Concessionária Auto+');
  const [linkedVehicle, setLinkedVehicle] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toISOString().slice(0, 10));
  const [expiryDate, setExpiryDate] = useState('');
  const [notes, setNotes] = useState('');

  const selectedProxy = proxies.find(p => p.id === selectedProxyId) ?? null;

  const filteredProxies = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return proxies.filter(proxy => {
      const matchesSearch = !q || `${proxy.grantor} ${proxy.grantee} ${proxy.linkedVehicle}`.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || proxy.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [proxies, searchTerm, statusFilter]);

  const handleGeneratePdf = (proxy: Proxy) => {
    const opened = openProxyPrintWindow(proxy);
    if (!opened) {
      showToast('Pop-up bloqueado pelo navegador. Permita pop-ups para gerar o PDF.', 'error');
      return;
    }
    showToast('Documento aberto para impressão / salvamento em PDF.', 'info');
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!grantor.trim() || !grantee.trim() || !linkedVehicle.trim() || !issueDate || !expiryDate) {
      showToast('Preencha todos os campos obrigatórios.', 'error');
      return;
    }
    addProxy({
      grantor: grantor.trim(),
      grantee: grantee.trim(),
      linkedVehicle: linkedVehicle.trim(),
      issueDate,
      expiryDate,
      status: ProxyStatus.ACTIVE,
      notes: notes.trim() || undefined,
    });
    setGrantor('');
    setLinkedVehicle('');
    setExpiryDate('');
    setNotes('');
    setIsAddOpen(false);
    showToast('Procuração cadastrada com sucesso.');
  };

  const handleDelete = (proxy: Proxy) => {
    if (!window.confirm(`Deseja excluir a procuração de "${proxy.grantor}"?`)) return;
    deleteProxy(proxy.id);
    if (selectedProxyId === proxy.id) setSelectedProxyId(null);
    showToast('Procuração removida.', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Procurações</h2>
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="bg-brand-orange text-white font-bold py-2.5 px-5 rounded-lg hover:bg-brand-orange-dark transition-colors"
        >
          + Adicionar Procuração
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Buscar por outorgante, outorgado ou veículo..."
            className="w-full p-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange md:col-span-2"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <select
            className="w-full p-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as ProxyStatus | 'all')}
          >
            <option value="all">Todos os Status</option>
            <option value={ProxyStatus.ACTIVE}>Ativa</option>
            <option value={ProxyStatus.EXPIRED}>Expirada</option>
            <option value={ProxyStatus.REVOKED}>Revogada</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-700 uppercase bg-gray-100">
              <tr>
                <th scope="col" className="px-6 py-3">Outorgante</th>
                <th scope="col" className="px-6 py-3">Veículo Vinculado</th>
                <th scope="col" className="px-6 py-3">Emissão</th>
                <th scope="col" className="px-6 py-3">Validade</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredProxies.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-500">
                    Nenhuma procuração encontrada.
                  </td>
                </tr>
              ) : (
                filteredProxies.map(proxy => (
                  <tr key={proxy.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                      {proxy.grantor}
                      <p className="text-xs text-gray-500 font-normal">Outorgado: {proxy.grantee}</p>
                    </td>
                    <td className="px-6 py-4">{proxy.linkedVehicle}</td>
                    <td className="px-6 py-4">{formatDateBR(proxy.issueDate)}</td>
                    <td className="px-6 py-4">{formatDateBR(proxy.expiryDate)}</td>
                    <td className="px-6 py-4">{getStatusBadge(proxy.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedProxyId(proxy.id)}
                          className="font-medium text-brand-orange-dark hover:underline"
                        >
                          Detalhes
                        </button>
                        <button
                          type="button"
                          onClick={() => handleGeneratePdf(proxy)}
                          title={`Gerar PDF para ${proxy.grantor}`}
                          className="text-gray-400 hover:text-brand-orange-dark transition-colors"
                        >
                          <PdfIcon className="w-5 h-5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(proxy)}
                          title="Excluir Procuração"
                          className="text-gray-400 hover:text-red-600 transition-colors"
                        >
                          <TrashIcon className="w-5 h-5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAddOpen && (
        <Modal title="Adicionar Procuração" onClose={() => setIsAddOpen(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Outorgante *</label>
              <input
                type="text"
                required
                value={grantor}
                onChange={e => setGrantor(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                placeholder="Nome completo"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Outorgado *</label>
              <input
                type="text"
                required
                value={grantee}
                onChange={e => setGrantee(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Veículo Vinculado *</label>
              <input
                type="text"
                required
                value={linkedVehicle}
                onChange={e => setLinkedVehicle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                placeholder="Ex.: Toyota Corolla | ABC-1D23"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data de Emissão *</label>
                <input
                  type="date"
                  required
                  value={issueDate}
                  onChange={e => setIssueDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data de Validade *</label>
                <input
                  type="date"
                  required
                  value={expiryDate}
                  onChange={e => setExpiryDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Observações / Poderes</label>
              <textarea
                rows={2}
                value={notes}
                onChange={e => setNotes(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsAddOpen(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-brand-orange text-white font-bold hover:bg-brand-orange-dark"
              >
                Salvar Procuração
              </button>
            </div>
          </form>
        </Modal>
      )}

      {selectedProxy && (
        <Modal title="Detalhes da Procuração" onClose={() => setSelectedProxyId(null)}>
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-lg">
              <div>
                <p className="text-xs text-gray-500">Outorgante</p>
                <p className="font-semibold text-gray-900">{selectedProxy.grantor}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Outorgado</p>
                <p className="font-semibold text-gray-900">{selectedProxy.grantee}</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs text-gray-500">Veículo Vinculado</p>
                <p className="text-gray-800">{selectedProxy.linkedVehicle}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Emissão</p>
                <p className="text-gray-800">{formatDateBR(selectedProxy.issueDate)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Validade</p>
                <p className="text-gray-800">{formatDateBR(selectedProxy.expiryDate)}</p>
              </div>
            </div>

            {selectedProxy.notes && (
              <div>
                <p className="text-xs text-gray-500 mb-1">Observações</p>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedProxy.notes}</p>
              </div>
            )}

            <div>
              <p className="text-xs text-gray-500 mb-1">Alterar Status</p>
              <div className="flex gap-2">
                {Object.values(ProxyStatus).map(st => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      updateProxy(selectedProxy.id, { status: st });
                      showToast(`Status atualizado para "${st}".`);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      selectedProxy.status === st
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => handleGeneratePdf(selectedProxy)}
                className="flex items-center gap-2 px-4 py-2 bg-brand-orange text-white font-bold rounded-lg hover:bg-brand-orange-dark"
              >
                <PdfIcon className="w-5 h-5" />
                Imprimir / Gerar PDF
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default ProcuracoesView;