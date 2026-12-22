import React, { useState } from 'react';
import { Deal, DealStage, LeadCadence, ActivityType } from '../types';
import { PhoneIcon, EmailIcon, UsersIcon, NoteIcon, PlusCircleIcon, TrashIcon } from './Icons';
import { differenceInDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from './Modal';
import { formatCurrency } from '../utils/format';

const pipelineStages: DealStage[] = [
  DealStage.NEW_LEAD,
  DealStage.CONTACTED,
  DealStage.PROPOSAL,
  DealStage.NEGOTIATION,
  DealStage.SOLD,
  DealStage.LOST,
];

const stageColors: Record<DealStage, string> = {
  [DealStage.NEW_LEAD]: 'border-t-gray-400',
  [DealStage.CONTACTED]: 'border-t-blue-500',
  [DealStage.PROPOSAL]: 'border-t-amber-500',
  [DealStage.NEGOTIATION]: 'border-t-gray-800',
  [DealStage.SOLD]: 'border-t-brand-orange',
  [DealStage.LOST]: 'border-t-red-500',
};

const CadenceBadge: React.FC<{ status: LeadCadence }> = ({ status }) => {
  const styles: Record<LeadCadence, string> = {
    [LeadCadence.OVERDUE]: 'bg-red-100 text-red-800',
    [LeadCadence.DUE_TODAY]: 'bg-amber-100 text-amber-800',
    [LeadCadence.UPCOMING]: 'bg-blue-100 text-blue-800',
    [LeadCadence.NONE]: 'bg-gray-100 text-gray-800',
  };
  if (status === LeadCadence.NONE) return null;
  return <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${styles[status]}`}>{status}</span>;
};

const ActivityIcon: React.FC<{ type: ActivityType }> = ({ type }) => {
  const iconProps = { className: 'w-4 h-4 text-gray-500 shrink-0' };
  switch (type) {
    case ActivityType.CALL:
      return <PhoneIcon {...iconProps} />;
    case ActivityType.EMAIL:
      return <EmailIcon {...iconProps} />;
    case ActivityType.MEETING:
      return <UsersIcon {...iconProps} />;
    case ActivityType.NOTE:
      return <NoteIcon {...iconProps} />;
  }
};

const formatRelativeDate = (dateString: string) => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return '-';
  const days = differenceInDays(new Date(), date);
  if (days < 0) return format(date, 'dd/MM/yy');
  if (days === 0) return 'hoje';
  if (days === 1) return 'ontem';
  return `há ${days} dias`;
};

const SalesCRMView: React.FC = () => {
  const { deals, addDeal, moveDealStage, addDealActivity, deleteDeal } = useData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [draggedDealId, setDraggedDealId] = useState<string | null>(null);
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [isNewDealOpen, setIsNewDealOpen] = useState(false);

  // New Deal Form
  const [newCustomer, setNewCustomer] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newVehicle, setNewVehicle] = useState('');
  const [newValue, setNewValue] = useState('');
  const [newStage, setNewStage] = useState<DealStage>(DealStage.NEW_LEAD);

  // New Activity Form
  const [activityType, setActivityType] = useState<ActivityType>(ActivityType.CALL);
  const [activityNotes, setActivityNotes] = useState('');

  const selectedDeal = deals.find(d => d.id === selectedDealId) ?? null;

  const handleDropOnStage = (stage: DealStage) => {
    if (!draggedDealId) return;
    moveDealStage(draggedDealId, stage);
    setDraggedDealId(null);
    showToast(`Negócio movido para "${stage}".`, 'info');
  };

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    const numericValue = parseFloat(newValue.replace(',', '.'));
    if (!newCustomer.trim() || !newVehicle.trim() || !Number.isFinite(numericValue) || numericValue < 0) {
      showToast('Preencha cliente, veículo e um valor válido.', 'error');
      return;
    }
    addDeal({
      customerName: newCustomer.trim(),
      customerPhone: newPhone.trim() || undefined,
      vehicleModel: newVehicle.trim(),
      value: numericValue,
      stage: newStage,
      salesperson: {
        name: user?.name ?? 'Consultor',
        initials: user?.initials ?? 'CV',
      },
      nextActionDate: new Date(Date.now() + 86400000).toISOString(),
    });
    setNewCustomer('');
    setNewPhone('');
    setNewVehicle('');
    setNewValue('');
    setNewStage(DealStage.NEW_LEAD);
    setIsNewDealOpen(false);
    showToast('Novo lead adicionado ao pipeline.');
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDeal || !activityNotes.trim()) {
      showToast('Descreva a atividade antes de salvar.', 'error');
      return;
    }
    addDealActivity(selectedDeal.id, {
      type: activityType,
      notes: activityNotes.trim(),
      salesperson: user?.name ?? 'Consultor',
    });
    setActivityNotes('');
    showToast('Atividade registrada com sucesso.');
  };

  const handleDeleteDeal = (deal: Deal) => {
    if (!window.confirm(`Deseja excluir a oportunidade de "${deal.customerName}"?`)) return;
    deleteDeal(deal.id);
    setSelectedDealId(null);
    showToast('Oportunidade removida.', 'info');
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <h2 className="text-3xl font-bold text-gray-800">Pipeline de Vendas</h2>
          <p className="text-sm text-gray-500 mt-0.5">Arraste os cartões entre as colunas ou clique para ver detalhes e atividades.</p>
        </div>
        <button
          type="button"
          onClick={() => setIsNewDealOpen(true)}
          className="bg-brand-orange text-white font-bold py-2.5 px-5 rounded-lg hover:bg-brand-orange-dark transition-colors shrink-0"
        >
          + Novo Lead
        </button>
      </div>

      <div className="flex-1 flex gap-4 overflow-x-auto pb-4">
        {pipelineStages.map(stage => {
          const stageDeals = deals.filter(d => d.stage === stage);
          const totalValue = stageDeals.reduce((sum, deal) => sum + deal.value, 0);
          return (
            <div
              key={stage}
              onDragOver={e => e.preventDefault()}
              onDrop={() => handleDropOnStage(stage)}
              className="flex-1 min-w-[290px] max-w-[340px] bg-gray-100 rounded-lg p-3 flex flex-col"
            >
              <div className={`px-2 py-1 border-t-4 ${stageColors[stage]} rounded-t-sm mb-3`}>
                <h3 className="font-bold text-gray-700 uppercase tracking-wide text-sm">
                  {stage} ({stageDeals.length})
                </h3>
                <p className="text-xs text-gray-500 font-medium">{formatCurrency(totalValue)}</p>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3">
                {stageDeals.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-8 border border-dashed border-gray-300 rounded-lg">
                    Solte um cartão aqui
                  </p>
                ) : (
                  stageDeals.map(deal => {
                    const lastActivity = deal.activityHistory[0] ?? null;
                    return (
                      <div
                        key={deal.id}
                        draggable
                        onDragStart={() => setDraggedDealId(deal.id)}
                        onClick={() => setSelectedDealId(deal.id)}
                        className="bg-white p-4 rounded-lg shadow-sm cursor-pointer hover:shadow-md transition-shadow border border-gray-200 flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex justify-between items-start gap-2 mb-1">
                            <p className="font-bold text-gray-900 text-base leading-tight">{deal.customerName}</p>
                            <CadenceBadge status={deal.cadenceStatus} />
                          </div>
                          <p className="text-sm text-gray-600">{deal.vehicleModel}</p>
                          <p className="text-base font-semibold text-brand-orange-dark mt-1">
                            {formatCurrency(deal.value)}
                          </p>
                          {lastActivity && (
                            <div className="mt-3 pt-2 border-t border-gray-100">
                              <div className="flex items-center gap-1.5 text-gray-600 text-xs">
                                <ActivityIcon type={lastActivity.type} />
                                <span className="font-medium">
                                  {lastActivity.type} ({formatRelativeDate(lastActivity.date)})
                                </span>
                              </div>
                              <p className="text-xs text-gray-500 truncate mt-1">{lastActivity.notes}</p>
                            </div>
                          )}
                        </div>
                        <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-100">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-7 h-7 rounded-full bg-gray-800 text-white text-xs font-bold flex items-center justify-center shrink-0">
                              {deal.salesperson.initials}
                            </div>
                            <span className="text-xs text-gray-600 truncate">{deal.salesperson.name}</span>
                          </div>
                          <span className="text-xs text-gray-400">
                            {deal.activityHistory.length}{' '}
                            {deal.activityHistory.length === 1 ? 'atividade' : 'atividades'}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {isNewDealOpen && (
        <Modal title="Novo Lead" onClose={() => setIsNewDealOpen(false)}>
          <form onSubmit={handleCreateDeal} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Cliente *</label>
              <input
                type="text"
                required
                value={newCustomer}
                onChange={e => setNewCustomer(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                placeholder="Ex.: Mariana Souza"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
              <input
                type="text"
                value={newPhone}
                onChange={e => setNewPhone(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                placeholder="(11) 99999-9999"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Veículo de Interesse *</label>
              <input
                type="text"
                required
                value={newVehicle}
                onChange={e => setNewVehicle(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                placeholder="Ex.: Honda Civic 2023"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Valor (R$) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  value={newValue}
                  onChange={e => setNewValue(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Estágio Inicial</label>
                <select
                  value={newStage}
                  onChange={e => setNewStage(e.target.value as DealStage)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-brand-orange focus:outline-none"
                >
                  {pipelineStages.map(stage => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setIsNewDealOpen(false)}
                className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-lg bg-brand-orange text-white font-bold hover:bg-brand-orange-dark"
              >
                Criar Lead
              </button>
            </div>
          </form>
        </Modal>
      )}

      {selectedDeal && (
        <Modal title={selectedDeal.customerName} onClose={() => setSelectedDealId(null)} maxWidthClass="max-w-xl">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 bg-gray-50 p-4 rounded-lg">
              <div>
                <p className="text-sm text-gray-600">{selectedDeal.vehicleModel}</p>
                <p className="text-xl font-bold text-brand-orange-dark">{formatCurrency(selectedDeal.value)}</p>
                {selectedDeal.customerPhone && (
                  <p className="text-xs text-gray-500 mt-1">{selectedDeal.customerPhone}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedDeal.stage}
                  onChange={e => {
                    const nextStage = e.target.value as DealStage;
                    moveDealStage(selectedDeal.id, nextStage);
                    showToast(`Estágio alterado para "${nextStage}".`, 'info');
                  }}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-brand-orange focus:outline-none"
                >
                  {pipelineStages.map(stage => (
                    <option key={stage} value={stage}>
                      {stage}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() => handleDeleteDeal(selectedDeal)}
                  className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                  title="Excluir Oportunidade"
                >
                  <TrashIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            <form onSubmit={handleAddActivity} className="space-y-3 border-t border-gray-100 pt-4">
              <h4 className="font-bold text-sm text-gray-800 flex items-center gap-1.5">
                <PlusCircleIcon className="w-4 h-4 text-brand-orange-dark" />
                Registrar Nova Atividade
              </h4>
              <div className="flex flex-col sm:flex-row gap-2">
                <select
                  value={activityType}
                  onChange={e => setActivityType(e.target.value as ActivityType)}
                  className="px-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-brand-orange focus:outline-none"
                >
                  {Object.values(ActivityType).map(type => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={activityNotes}
                  onChange={e => setActivityNotes(e.target.value)}
                  placeholder="Descreva o contato ou anotação..."
                  className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                />
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-orange text-white text-sm font-bold rounded-lg hover:bg-brand-orange-dark"
                >
                  Adicionar
                </button>
              </div>
            </form>

            <div className="border-t border-gray-100 pt-4">
              <h4 className="font-bold text-sm text-gray-800 mb-3">
                Histórico de Atividades ({selectedDeal.activityHistory.length})
              </h4>
              {selectedDeal.activityHistory.length === 0 ? (
                <p className="text-sm text-gray-500">Nenhuma atividade registrada ainda.</p>
              ) : (
                <ul className="space-y-3 max-h-60 overflow-y-auto">
                  {selectedDeal.activityHistory.map(act => (
                    <li key={act.id} className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                      <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                        <span className="flex items-center gap-1.5 font-semibold text-gray-700">
                          <ActivityIcon type={act.type} />
                          {act.type} — {act.salesperson}
                        </span>
                        <span>{format(new Date(act.date), "dd/MM/yyyy 'às' HH:mm", { locale: ptBR })}</span>
                      </div>
                      <p className="text-sm text-gray-700">{act.notes}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export default SalesCRMView;