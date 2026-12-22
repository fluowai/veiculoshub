import React, { useState, useMemo } from 'react';
import { Vehicle, VehicleStatus } from '../types';
import { PencilIcon, CheckIcon, XMarkIcon, TrashIcon } from './Icons';
import { useData } from '../context/DataContext';
import { useToast } from '../context/ToastContext';
import { Modal } from './Modal';
import { formatCurrency } from '../utils/format';

const getStatusBadge = (status: VehicleStatus) => {
  switch (status) {
    case VehicleStatus.AVAILABLE:
      return <span className="px-3 py-1 text-xs font-semibold text-green-800 bg-green-100 rounded-full">Disponível</span>;
    case VehicleStatus.SOLD:
      return <span className="px-3 py-1 text-xs font-semibold text-red-800 bg-red-100 rounded-full">Vendido</span>;
    case VehicleStatus.PREPARATION:
      return <span className="px-3 py-1 text-xs font-semibold text-yellow-800 bg-yellow-100 rounded-full">Em preparação</span>;
  }
};

const emptyNewVehicle = {
  make: '',
  model: '',
  year: new Date().getFullYear(),
  price: 0,
  vin: '',
  plate: '',
  status: VehicleStatus.AVAILABLE,
};

const StockView: React.FC = () => {
  const { vehicles, addVehicle, updateVehicle, deleteVehicle } = useData();
  const { showToast } = useToast();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<VehicleStatus | 'all'>('all');

  // Inline Edit State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<Vehicle>>({});

  // Add Modal State
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [newVehicle, setNewVehicle] = useState(emptyNewVehicle);

  const filteredVehicles = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return vehicles.filter(vehicle => {
      const matchesSearch =
        !q ||
        `${vehicle.make} ${vehicle.model} ${vehicle.year} ${vehicle.vin} ${vehicle.plate ?? ''}`
          .toLowerCase()
          .includes(q);
      const matchesStatus = statusFilter === 'all' || vehicle.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [searchTerm, statusFilter, vehicles]);

  const counts = useMemo(
    () => ({
      total: vehicles.length,
      available: vehicles.filter(v => v.status === VehicleStatus.AVAILABLE).length,
      preparation: vehicles.filter(v => v.status === VehicleStatus.PREPARATION).length,
      sold: vehicles.filter(v => v.status === VehicleStatus.SOLD).length,
    }),
    [vehicles]
  );

  const handleEditClick = (vehicle: Vehicle) => {
    setEditingId(vehicle.id);
    setEditForm({ ...vehicle });
  };

  const handleCancelClick = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleSaveClick = () => {
    if (!editingId) return;
    const make = (editForm.make ?? '').trim();
    const model = (editForm.model ?? '').trim();
    const year = Number(editForm.year);
    const price = Number(editForm.price);
    const vin = (editForm.vin ?? '').trim();

    if (!make || !model || !vin) {
      showToast('Preencha marca, modelo e chassi.', 'error');
      return;
    }
    if (!Number.isFinite(year) || year < 1900 || year > new Date().getFullYear() + 2) {
      showToast('Informe um ano válido.', 'error');
      return;
    }
    if (!Number.isFinite(price) || price < 0) {
      showToast('Informe um preço válido.', 'error');
      return;
    }

    updateVehicle(editingId, {
      make,
      model,
      year,
      price,
      vin,
      plate: editForm.plate?.trim() || undefined,
      status: editForm.status ?? VehicleStatus.AVAILABLE,
    });
    setEditingId(null);
    setEditForm({});
    showToast('Veículo atualizado com sucesso.');
  };

  const handleDelete = (vehicle: Vehicle) => {
    if (!window.confirm(`Deseja remover "${vehicle.make} ${vehicle.model}" do estoque?`)) return;
    deleteVehicle(vehicle.id);
    showToast('Veículo removido do estoque.', 'info');
  };

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const make = newVehicle.make.trim();
    const model = newVehicle.model.trim();
    const vin = newVehicle.vin.trim();
    if (!make || !model || !vin) {
      showToast('Preencha marca, modelo e chassi.', 'error');
      return;
    }
    if (!Number.isFinite(newVehicle.year) || newVehicle.year < 1900) {
      showToast('Informe um ano válido.', 'error');
      return;
    }
    if (!Number.isFinite(newVehicle.price) || newVehicle.price < 0) {
      showToast('Informe um preço válido.', 'error');
      return;
    }

    addVehicle({
      make,
      model,
      year: newVehicle.year,
      price: newVehicle.price,
      vin,
      plate: newVehicle.plate.trim() || undefined,
      status: newVehicle.status,
    });
    setNewVehicle(emptyNewVehicle);
    setIsAddOpen(false);
    showToast('Veículo adicionado ao estoque.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h2 className="text-3xl font-bold text-gray-800">Estoque de Veículos</h2>
        <button
          type="button"
          onClick={() => setIsAddOpen(true)}
          className="bg-brand-orange text-white font-bold py-2.5 px-5 rounded-lg hover:bg-brand-orange-dark transition-colors"
        >
          + Adicionar Veículo
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
          <p className="text-xs uppercase text-gray-500 font-semibold">Total</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{counts.total}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
          <p className="text-xs uppercase text-green-600 font-semibold">Disponíveis</p>
          <p className="text-2xl font-bold text-green-700 mt-1">{counts.available}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
          <p className="text-xs uppercase text-yellow-600 font-semibold">Em Preparação</p>
          <p className="text-2xl font-bold text-yellow-700 mt-1">{counts.preparation}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-100">
          <p className="text-xs uppercase text-red-600 font-semibold">Vendidos</p>
          <p className="text-2xl font-bold text-red-700 mt-1">{counts.sold}</p>
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-sm">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            type="text"
            placeholder="Buscar por marca, modelo, ano, placa ou chassi..."
            className="w-full p-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange md:col-span-2"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
          <select
            className="w-full p-3 text-base border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value as VehicleStatus | 'all')}
          >
            <option value="all">Todos os Status</option>
            <option value={VehicleStatus.AVAILABLE}>Disponível</option>
            <option value={VehicleStatus.PREPARATION}>Em preparação</option>
            <option value={VehicleStatus.SOLD}>Vendido</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-600">
            <thead className="text-xs text-gray-700 uppercase bg-gray-100">
              <tr>
                <th scope="col" className="px-6 py-3">Veículo</th>
                <th scope="col" className="px-6 py-3">Ano</th>
                <th scope="col" className="px-6 py-3">Preço</th>
                <th scope="col" className="px-6 py-3">Placa</th>
                <th scope="col" className="px-6 py-3">Chassi</th>
                <th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3 text-right">Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-gray-500">
                    Nenhum veículo encontrado para os filtros atuais.
                  </td>
                </tr>
              ) : (
                filteredVehicles.map(vehicle => {
                  const isEditing = editingId === vehicle.id;
                  return (
                    <tr key={vehicle.id} className="bg-white border-b hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                        {isEditing ? (
                          <div className="flex gap-2">
                            <input
                              type="text"
                              className="border border-gray-300 rounded px-2 py-1 w-24 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                              value={editForm.make ?? ''}
                              onChange={e => setEditForm(prev => ({ ...prev, make: e.target.value }))}
                              placeholder="Marca"
                            />
                            <input
                              type="text"
                              className="border border-gray-300 rounded px-2 py-1 w-28 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                              value={editForm.model ?? ''}
                              onChange={e => setEditForm(prev => ({ ...prev, model: e.target.value }))}
                              placeholder="Modelo"
                            />
                          </div>
                        ) : (
                          `${vehicle.make} ${vehicle.model}`
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {isEditing ? (
                          <input
                            type="number"
                            className="border border-gray-300 rounded px-2 py-1 w-20 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                            value={editForm.year ?? ''}
                            onChange={e =>
                              setEditForm(prev => ({
                                ...prev,
                                year: e.target.value === '' ? 0 : parseInt(e.target.value, 10),
                              }))
                            }
                          />
                        ) : (
                          vehicle.year
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {isEditing ? (
                          <input
                            type="number"
                            step="0.01"
                            className="border border-gray-300 rounded px-2 py-1 w-28 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                            value={editForm.price ?? ''}
                            onChange={e =>
                              setEditForm(prev => ({
                                ...prev,
                                price: e.target.value === '' ? 0 : parseFloat(e.target.value),
                              }))
                            }
                          />
                        ) : (
                          formatCurrency(vehicle.price)
                        )}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-gray-600">
                        {isEditing ? (
                          <input
                            type="text"
                            className="border border-gray-300 rounded px-2 py-1 w-24 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                            value={editForm.plate ?? ''}
                            onChange={e => setEditForm(prev => ({ ...prev, plate: e.target.value }))}
                            placeholder="ABC-1D23"
                          />
                        ) : (
                          vehicle.plate ?? '-'
                        )}
                      </td>
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">
                        {isEditing ? (
                          <input
                            type="text"
                            className="border border-gray-300 rounded px-2 py-1 w-40 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                            value={editForm.vin ?? ''}
                            onChange={e => setEditForm(prev => ({ ...prev, vin: e.target.value }))}
                          />
                        ) : (
                          vehicle.vin
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {isEditing ? (
                          <select
                            className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-2 focus:ring-brand-orange focus:outline-none"
                            value={editForm.status ?? VehicleStatus.AVAILABLE}
                            onChange={e =>
                              setEditForm(prev => ({ ...prev, status: e.target.value as VehicleStatus }))
                            }
                          >
                            <option value={VehicleStatus.AVAILABLE}>Disponível</option>
                            <option value={VehicleStatus.PREPARATION}>Em Preparação</option>
                            <option value={VehicleStatus.SOLD}>Vendido</option>
                          </select>
                        ) : (
                          getStatusBadge(vehicle.status)
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isEditing ? (
                          <div className="flex justify-end items-center gap-2">
                            <button
                              type="button"
                              onClick={handleSaveClick}
                              className="text-green-600 hover:text-green-800 transition-colors"
                              title="Salvar"
                            >
                              <CheckIcon className="w-5 h-5" />
                            </button>
                            <button
                              type="button"
                              onClick={handleCancelClick}
                              className="text-gray-500 hover:text-gray-800 transition-colors"
                              title="Cancelar"
                            >
                              <XMarkIcon className="w-5 h-5" />
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-end items-center gap-3">
                            <button
                              type="button"
                              onClick={() => handleEditClick(vehicle)}
                              className="text-gray-400 hover:text-brand-orange-dark transition-colors"
                              title="Editar Veículo"
                            >
                              <PencilIcon className="w-5 h-5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(vehicle)}
                              className="text-gray-400 hover:text-red-600 transition-colors"
                              title="Excluir Veículo"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isAddOpen && (
        <Modal title="Adicionar Veículo" onClose={() => setIsAddOpen(false)}>
          <form onSubmit={handleCreateSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Marca *</label>
                <input
                  type="text"
                  required
                  value={newVehicle.make}
                  onChange={e => setNewVehicle(prev => ({ ...prev, make: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                  placeholder="Ex.: Toyota"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Modelo *</label>
                <input
                  type="text"
                  required
                  value={newVehicle.model}
                  onChange={e => setNewVehicle(prev => ({ ...prev, model: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                  placeholder="Ex.: Corolla"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Ano *</label>
                <input
                  type="number"
                  required
                  min={1900}
                  max={new Date().getFullYear() + 2}
                  value={newVehicle.year}
                  onChange={e =>
                    setNewVehicle(prev => ({ ...prev, year: parseInt(e.target.value || '0', 10) }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Preço (R$) *</label>
                <input
                  type="number"
                  required
                  min={0}
                  step="0.01"
                  value={newVehicle.price}
                  onChange={e =>
                    setNewVehicle(prev => ({ ...prev, price: parseFloat(e.target.value || '0') }))
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Chassi (VIN) *</label>
                <input
                  type="text"
                  required
                  value={newVehicle.vin}
                  onChange={e => setNewVehicle(prev => ({ ...prev, vin: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none font-mono text-sm"
                  placeholder="9BR..."
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Placa</label>
                <input
                  type="text"
                  value={newVehicle.plate}
                  onChange={e => setNewVehicle(prev => ({ ...prev, plate: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-orange focus:outline-none font-mono text-sm"
                  placeholder="ABC-1D23"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={newVehicle.status}
                onChange={e =>
                  setNewVehicle(prev => ({ ...prev, status: e.target.value as VehicleStatus }))
                }
                className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-brand-orange focus:outline-none"
              >
                <option value={VehicleStatus.AVAILABLE}>Disponível</option>
                <option value={VehicleStatus.PREPARATION}>Em preparação</option>
                <option value={VehicleStatus.SOLD}>Vendido</option>
              </select>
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
                Salvar Veículo
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};

export default StockView;