import React, { useState, useMemo } from 'react';
import { MovementType, VehicleMovement } from '../types';
import { TrashIcon } from './Icons';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from './Modal';
import { formatDateTimeBR } from '../utils/format';

const getTypeBadge = (type: MovementType) => {
  return type === MovementType.ENTRY ? (
    <span className="px-3 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">Entrada</span>
  ) : (
    <span className="px-3 py-1 text-xs font-semibold text-blue-800 bg-blue-100 rounded-full">Saída</span>
  );
};

const VehicleFlowView: React.FC = () => {
  const { movements, addMovement, deleteMovement } = useData();
  const { user } = useAuth();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<MovementType | 'all'>('all');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [type, setType] = useState<MovementType>(MovementType.ENTRY);
  const [vehicleLabel, setVehicleLabel] = useState('');
  const [plate, setPlate] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 16));
  const [reason, setReason] = useState('');
  const [mileage, setMileage] = useState('');
  const [notes, setNotes] = useState('');

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return movements.filter(m => {
      const matchesSearch =
        !q || `${m.vehicleLabel} ${m.plate} ${m.responsible} ${m.reason}`.toLowerCase().includes(q);
      const matchesType = typeFilter === 'all' || m.type === typeFilter;
      return matchesSearch && matchesType;
    });
  }, [movements, searchTerm, typeFilter]);

  const counts = useMemo(
    () => ({
      entries: movements.filter(m => m.type === MovementType.ENTRY).length,
      exits: movements.filter(m => m.type === MovementType.EXIT).length,
    }),
    [movements]
  );

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!vehicleLabel.trim() || !plate.trim() || !reason.trim()) {
      showToast('Preencha veículo, placa e motivo.', 'error');
      return;
    }
    const parsedMileage = mileage.trim() === '' ? undefined : parseInt(mileage, 10);
    addMovement({
      type,
      vehicleLabel: vehicleLabel.trim(),
      plate: plate.trim().toUpperCase(),
      date,
      responsible: user?.name ?? 'Responsável',
      reason: reason.trim(),
      mileage: parsedMileage && Number.isFinite(parsedMileage) ? parsedMileage : undefined,
      notes: notes.trim() || undefined,
    });
    setVehicleLabel('');
    setPlate('');
    setReason('');
    setMileage('');
    setNotes('');
    setIsAddOpen(false);
    showToast(`${type} registrada com sucesso.`);
  };

  const handleDelete = (m: VehicleMovement) => {
    if (!window.confirm(`Deseja remover o registro de ${m.type.toLowerCase()} de "${m.vehicleLabel}"?`)) return;
    deleteMovement(m.id);
    showToast('Registro removido.', 'info');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Entrada / Saída de Veículos</h2>
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="bg-brand-orange text-white font-bold py-2.5 px-5 rounded-lg hover:bg-brand-orange-dark transition-colors"
        >
          + Registrar Movimentação
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
          <p className="text-xs uppercase text-gray-500 font-semibold">Total de Registros</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{movements.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
          <p className="text-xs uppercase text-green-600 font-semibold">Entradas</p>
          <p className="text-2xl font-bold text-green-700 mt-1">{counts.entries}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
          <p className="text-xs uppercase text-blue-600 font-semibold">Saídas</p>
          <p className="text-2xl font-bold text-blue-700 mt-1">{counts.exits}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Buscar por veículo, placa, responsável ou motivo..."
            className="w-full p-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange md:col-span-2"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <select
            className="w-full p-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
            value={typeFilter}
            onChange={e => setTypeFilter(e.target.value as MovementType | 'all')}
          >
            <option value="all">Todas as Movimentações</option>
            <option value={MovementType.ENTRY}>Entrada</option>
            <option value={MovementType.EXIT}>Saída</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-700 uppercase bg-gray-100">
              <tr>
                <th scope="col" className="px-6 py-3">Tipo</th>
                <th scope="col" className="px-6 py-3">Veículo</th>
                <th scope="col" className="px-6 py-3">Placa</th>
                <th scope="col" className="px-6 py-3">Data / Hora</th>
                <th scope="col" className="px-6 py-3">Responsável</th>
                <th scope="col" className="px-6 py-3">Motivo</th>
                <th scope="col" className="px-6 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                    Nenhuma movimentação registrada.
                  </td>
                </tr>
              ) : (
                filtered.map(m => (
                  <tr key={m.id} className="bg-white border-b hover:bg-gray-50">
                    <td className="px-6 py-4">{getTypeBadge(m.type)}</td>
                    <td className="px-6 py-4 font-medium text-gray-900">
                      {m.vehicleLabel}
                      {m.mileage !== undefined && (
                        <p className="text-xs text-gray-500 font-normal">{m.mileage.toLocaleString('pt-BR')} km</p>
                      )}
                    </td>
                    <td className="px-6 py-4 font-mono text-xs">{m.plate}</td>
                    <td className="px-6 py-4 whitespace-nowrap">{formatDateTimeBR(m.date)}</td>
                    <td className="px-6 py-4">{m.responsible}</td>
                    <td className="px-6 py-4">
                      {m.reason}
                      {m.notes && <p className="text-xs text-gray-500 mt-0.5">{m.notes}</p>}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => handleDelete(m)}
                        title="Excluir Registro"
                        className="text-gray-400 hover:text-red-600 transition-colors"
                      >
                        <TrashIcon className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAddOpen && (
        <Modal title="Registrar Movimentação" onClose={() => setIsAddOpen(false)}>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
                <select
                  value={type}
                  onChange={e => setType(e.target.value as MovementType)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-brand-orange focus:outline-none"
                >
                  <option value={MovementType.ENTRY}>Entrada</option>
                  <option value={MovementType.EXIT}>Saída</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Data / Hora *</label>
                <input
                  type="datetime-local"
                  required
                  value={date}
                  onChange={e => setDate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Veículo *</label>
                <input
                  type="text"
                  required
                  value={vehicleLabel}
                  onChange={e => setVehicleLabel(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                  placeholder="Ex.: Toyota Corolla 2022"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Placa *</label>
                <input
                  type="text"
                  required
                  value={plate}
                  onChange={e => setPlate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none font-mono text-sm"
                  placeholder="ABC-1D23"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Motivo *</label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={e => setReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                  placeholder="Ex.: Entrega ao comprador"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quilometragem (km)</label>
                <input
                  type="number"
                  min={0}
                  value={mileage}
                  onChange={e => setMileage(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Observações / Checklist</label>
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
                Registrar
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default VehicleFlowView;
