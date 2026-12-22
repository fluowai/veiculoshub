import React, { useState, useMemo } from 'react';
import { Document, DocumentStatus, DocumentType } from '../types';
import { DocumentIcon, IdCardIcon, HomeIcon, CarIcon, TrashIcon } from './Icons';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Modal } from './Modal';
import { formatDateBR, formatFileSize } from '../utils/format';

const MAX_FILE_SIZE_BYTES = 2 * 1024 * 1024; // 2 MB for localStorage safety

const getStatusBadge = (status: DocumentStatus) => {
  switch (status) {
    case DocumentStatus.APPROVED:
      return <span className="px-3 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">Aprovado</span>;
    case DocumentStatus.PENDING:
      return <span className="px-3 py-1 text-xs font-semibold text-yellow-800 bg-yellow-100 rounded-full">Pendente</span>;
    case DocumentStatus.REJECTED:
      return <span className="px-3 py-1 text-xs font-semibold text-red-800 bg-red-100 rounded-full">Rejeitado</span>;
  }
};

const getDocumentTypeIcon = (type: DocumentType) => {
  const iconProps = { className: 'w-5 h-5 text-gray-500 shrink-0' };
  switch (type) {
    case DocumentType.CONTRACT:
      return <DocumentIcon {...iconProps} />;
    case DocumentType.ID:
      return <IdCardIcon {...iconProps} />;
    case DocumentType.PROOF_OF_RESIDENCE:
      return <HomeIcon {...iconProps} />;
    case DocumentType.VEHICLE_DOCUMENT:
      return <CarIcon {...iconProps} />;
  }
};

const DocumentManagementView: React.FC = () => {
  const { documents, addDocument, updateDocument, deleteDocument } = useData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all');
  const [typeFilter, setTypeFilter] = useState<DocumentType | 'all'>('all');

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [selectedDocId, setSelectedDocId] = useState<string | null>(null);

  // Add Form
  const [name, setName] = useState('');
  const [owner, setOwner] = useState('');
  const [type, setType] = useState<DocumentType>(DocumentType.CONTRACT);
  const [notes, setNotes] = useState('');
  const [fileName, setFileName] = useState<string | undefined>();
  const [fileSize, setFileSize] = useState<number | undefined>();
  const [fileDataUrl, setFileDataUrl] = useState<string | undefined>();

  const selectedDoc = documents.find(d => d.id === selectedDocId) ?? null;

  const filteredDocuments = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return documents.filter(doc => {
      const matchesSearch = !q || `${doc.name} ${doc.owner}`.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || doc.status === statusFilter;
      const matchesType = typeFilter === 'all' || doc.type === typeFilter;
      return matchesSearch && matchesStatus && matchesType;
    });
  }, [documents, searchTerm, statusFilter, typeFilter]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_FILE_SIZE_BYTES) {
      showToast('O arquivo excede o limite de 2 MB para armazenamento local.', 'error');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setFileName(file.name);
      setFileSize(file.size);
      setFileDataUrl(typeof reader.result === 'string' ? reader.result : undefined);
    };
    reader.readAsDataURL(file);
  };

  const resetForm = () => {
    setName('');
    setOwner('');
    setType(DocumentType.CONTRACT);
    setNotes('');
    setFileName(undefined);
    setFileSize(undefined);
    setFileDataUrl(undefined);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !owner.trim()) {
      showToast('Preencha nome do documento e proprietário.', 'error');
      return;
    }
    addDocument({
      name: name.trim(),
      owner: owner.trim(),
      type,
      status: DocumentStatus.PENDING,
      uploadDate: new Date().toISOString().slice(0, 10),
      notes: notes.trim() || undefined,
      fileName,
      fileSize,
      fileDataUrl,
    });
    resetForm();
    setIsAddOpen(false);
    showToast('Documento cadastrado com sucesso.');
  };

  const handleDelete = (doc: Document) => {
    if (!window.confirm(`Deseja excluir o documento "${doc.name}"?`)) return;
    deleteDocument(doc.id);
    if (selectedDocId === doc.id) setSelectedDocId(null);
    showToast('Documento removido.', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Gestão de Documentos</h2>
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="bg-brand-orange text-white font-bold py-2.5 px-5 rounded-lg hover:bg-brand-orange-dark transition-colors"
        >
          + Adicionar Documento
        </button>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            placeholder="Buscar por nome ou proprietário..."
            className="w-full p-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange md:col-span-2"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <select
            className="w-full p-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value as DocumentType | 'all')}
          >
            <option value="all">Todos os Tipos</option>
            {Object.values(DocumentType).map(t => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          <select
            className="w-full p-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as DocumentStatus | 'all')}
          >
            <option value="all">Todos os Status</option>
            <option value={DocumentStatus.PENDING}>Pendente</option>
            <option value={DocumentStatus.APPROVED}>Aprovado</option>
            <option value={DocumentStatus.REJECTED}>Rejeitado</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-700 uppercase bg-gray-100">
              <tr>
                <th scope="col" className="px-6 py-3">Documento</th>
                <th scope="col" className="px-6 py-3">Proprietário</th>
                <th scope="col" className="px-6 py-3">Data</th>
                <th scope="col" className="px-6 py-3">Tipo</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredDocuments.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-10 text-center text-gray-500">
                    Nenhum documento encontrado.
                  </td>
                </tr>
              ) : (
                filteredDocuments.map(doc => (
                  <tr key={doc.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                      <div className="flex items-center gap-2.5">
                        {getDocumentTypeIcon(doc.type)}
                        <span>{doc.name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">{doc.owner}</td>
                    <td className="px-6 py-4">{formatDateBR(doc.uploadDate)}</td>
                    <td className="px-6 py-4">{doc.type}</td>
                    <td className="px-6 py-4">{getStatusBadge(doc.status)}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setSelectedDocId(doc.id)}
                          className="font-medium text-brand-orange-dark hover:underline"
                        >
                          Detalhes
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(doc)}
                          className="text-gray-400 hover:text-red-600 transition-colors"
                          title="Excluir Documento"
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
        <Modal title="Adicionar Documento" onClose={() => setIsAddOpen(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Documento *</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                placeholder="Ex.: CNH - João Silva"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Proprietário / Cliente *</label>
              <input
                type="text"
                required
                value={owner}
                onChange={e => setOwner(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
              <select
                value={type}
                onChange={e => setType(e.target.value as DocumentType)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-brand-orange focus:outline-none"
              >
                {Object.values(DocumentType).map(t => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Anexo (opcional, máx. 2 MB)</label>
              <input
                type="file"
                onChange={handleFileChange}
                className="w-full text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-brand-orange-light file:text-brand-orange-dark file:font-semibold hover:file:bg-orange-200"
              />
              {fileName && (
                <p className="text-xs text-gray-500 mt-1">
                  Anexado: {fileName} ({formatFileSize(fileSize)})
                </p>
              )}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Observações</label>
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
                Salvar Documento
              </button>
            </div>
          </form>
        </Modal>
      )}

      {selectedDoc && (
        <Modal title="Detalhes do Documento" onClose={() => setSelectedDocId(null)}>
          <div className="space-y-4 text-sm">
            <div className="grid grid-cols-2 gap-3 bg-gray-50 p-4 rounded-lg">
              <div>
                <p className="text-xs text-gray-500">Documento</p>
                <p className="font-semibold text-gray-900">{selectedDoc.name}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Proprietário</p>
                <p className="font-semibold text-gray-900">{selectedDoc.owner}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Tipo</p>
                <p className="text-gray-800">{selectedDoc.type}</p>
              </div>
              <div>
                <p className="text-xs text-gray-500">Data de Upload</p>
                <p className="text-gray-800">{formatDateBR(selectedDoc.uploadDate)}</p>
              </div>
            </div>

            {selectedDoc.notes && (
              <div>
                <p className="text-xs text-gray-500 mb-1">Observações</p>
                <p className="text-gray-700 bg-gray-50 p-3 rounded-lg">{selectedDoc.notes}</p>
              </div>
            )}

            {selectedDoc.fileDataUrl && selectedDoc.fileName && (
              <div className="flex items-center justify-between bg-brand-orange-light/50 p-3 rounded-lg border border-orange-200">
                <div>
                  <p className="font-medium text-gray-800">{selectedDoc.fileName}</p>
                  <p className="text-xs text-gray-500">{formatFileSize(selectedDoc.fileSize)}</p>
                </div>
                <a
                  href={selectedDoc.fileDataUrl}
                  download={selectedDoc.fileName}
                  className="px-3 py-1.5 bg-brand-orange text-white text-xs font-bold rounded-lg hover:bg-brand-orange-dark"
                >
                  Baixar Arquivo
                </a>
              </div>
            )}

            <div>
              <p className="text-xs text-gray-500 mb-1">Alterar Status</p>
              <div className="flex gap-2">
                {Object.values(DocumentStatus).map(st => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => {
                      updateDocument(selectedDoc.id, { status: st });
                      showToast(`Status atualizado para "${st}".`);
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      selectedDoc.status === st
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default DocumentManagementView;
