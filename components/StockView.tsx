import React, { useState, useMemo } from 'react';
import { Vehicle, VehicleStatus } from '../types';
import { PencilIcon, CheckIcon, XMarkIcon } from './Icons';

const initialMockVehicles: Vehicle[] = [
  { id: '1', make: 'Toyota', model: 'Corolla', year: 2022, price: 145000, status: VehicleStatus.AVAILABLE, vin: '9BR...C123456' },
  { id: '2', make: 'Honda', model: 'Civic', year: 2023, price: 162000, status: VehicleStatus.AVAILABLE, vin: '9BH...B789012' },
  { id: '3', make: 'Ford', model: 'Ranger', year: 2021, price: 210000, status: VehicleStatus.SOLD, vin: '9BF...A345678' },
  { id: '4', make: 'Chevrolet', model: 'Onix', year: 2023, price: 89000, status: VehicleStatus.PREPARATION, vin: '9BG...D901234' },
  { id: '5', make: 'Hyundai', model: 'Creta', year: 2022, price: 130000, status: VehicleStatus.AVAILABLE, vin: '9BP...E567890' },
  { id: '6', make: 'Volkswagen', model: 'T-Cross', year: 2023, price: 140000, status: VehicleStatus.SOLD, vin: '9BW...F123456' },
  { id: '7', make: 'Jeep', model: 'Renegade', year: 2022, price: 135000, status: VehicleStatus.AVAILABLE, vin: '9BJ...G789012' },
  { id: '8', make: 'Fiat', model: 'Toro', year: 2023, price: 175000, status: VehicleStatus.PREPARATION, vin: '9BD...H345678' },
];

const getStatusBadge = (status: VehicleStatus) => {
    switch (status) {
        case VehicleStatus.AVAILABLE:
            return <span className="px-3 py-1 text-sm font-semibold text-green-800 bg-green-200 rounded-full">Disponível</span>;
        case VehicleStatus.SOLD:
            return <span className="px-3 py-1 text-sm font-semibold text-red-800 bg-red-200 rounded-full">Vendido</span>;
        case VehicleStatus.PREPARATION:
            return <span className="px-3 py-1 text-sm font-semibold text-yellow-800 bg-yellow-200 rounded-full">Em preparação</span>;
    }
}


const StockView: React.FC = () => {
    const [vehicles, setVehicles] = useState<Vehicle[]>(initialMockVehicles);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<VehicleStatus | 'all'>('all');

    // Edit State
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editForm, setEditForm] = useState<Partial<Vehicle>>({});

    const filteredVehicles = useMemo(() => {
        return vehicles.filter(vehicle => {
            const matchesSearch = `${vehicle.make} ${vehicle.model} ${vehicle.year} ${vehicle.vin}`.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesStatus = statusFilter === 'all' || vehicle.status === statusFilter;
            return matchesSearch && matchesStatus;
        });
    }, [searchTerm, statusFilter, vehicles]);

    const handleEditClick = (vehicle: Vehicle) => {
        setEditingId(vehicle.id);
        setEditForm({ ...vehicle });
    };

    const handleCancelClick = () => {
        setEditingId(null);
        setEditForm({});
    };

    const handleSaveClick = () => {
        if (editingId) {
            setVehicles(prev => prev.map(v => v.id === editingId ? { ...v, ...editForm } as Vehicle : v));
            setEditingId(null);
            setEditForm({});
        }
    };

    const handleInputChange = (field: keyof Vehicle, value: string | number) => {
        setEditForm(prev => ({ ...prev, [field]: value }));
    };
    
    return (
        <div className="space-y-6">
            <h2 className="text-3xl font-bold text-gray-800">Estoque de Veículos</h2>
            
            <div className="bg-white p-4 rounded-lg shadow-sm">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <input 
                        type="text"
                        placeholder="Buscar por marca, modelo, ano..."
                        className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <select
                        className="w-full p-4 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-orange bg-white"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as VehicleStatus | 'all')}
                    >
                        <option value="all">Todos os Status</option>
                        <option value={VehicleStatus.AVAILABLE}>Disponível</option>
                        <option value={VehicleStatus.SOLD}>Vendido</option>
                        <option value={VehicleStatus.PREPARATION}>Em preparação</option>
                    </select>
                     <button className="w-full md:w-auto bg-brand-orange text-white font-bold py-3 px-6 text-lg rounded-md hover:bg-brand-orange-dark transition-colors md:col-start-3">
                        Adicionar Veículo
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-lg text-left text-gray-600">
                        <thead className="text-base text-gray-700 uppercase bg-gray-200">
                            <tr>
                                <th scope="col" className="px-6 py-3">Veículo</th>
                                <th scope="col" className="px-6 py-3">Ano</th>
                                <th scope="col" className="px-6 py-3">Preço</th>
                                <th scope="col" className="px-6 py-3">Chassi</th>
                                <th scope="col" className="px-6 py-3">Status</th>
                                <th scope="col" className="px-6 py-3 text-right">Ações</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredVehicles.map(vehicle => {
                                const isEditing = editingId === vehicle.id;
                                return (
                                <tr key={vehicle.id} className="bg-white border-b hover:bg-gray-50">
                                    <td className="px-6 py-4 font-medium text-gray-900 whitespace-nowrap">
                                        {isEditing ? (
                                            <div className="flex gap-2">
                                                <input 
                                                    type="text" 
                                                    className="border border-gray-300 rounded px-2 py-1 w-24 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                                                    value={editForm.make} 
                                                    onChange={(e) => handleInputChange('make', e.target.value)}
                                                    placeholder="Marca"
                                                />
                                                <input 
                                                    type="text" 
                                                    className="border border-gray-300 rounded px-2 py-1 w-32 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                                                    value={editForm.model} 
                                                    onChange={(e) => handleInputChange('model', e.target.value)}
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
                                                value={editForm.year} 
                                                onChange={(e) => handleInputChange('year', parseInt(e.target.value))}
                                            />
                                        ) : (
                                            vehicle.year
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {isEditing ? (
                                             <input 
                                                type="number" 
                                                className="border border-gray-300 rounded px-2 py-1 w-28 focus:ring-2 focus:ring-brand-orange focus:outline-none"
                                                value={editForm.price} 
                                                onChange={(e) => handleInputChange('price', parseFloat(e.target.value))}
                                            />
                                        ) : (
                                            vehicle.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
                                        )}
                                    </td>
                                    <td className="px-6 py-4 font-mono text-sm text-gray-500">
                                        {vehicle.vin}
                                    </td>
                                    <td className="px-6 py-4">
                                        {isEditing ? (
                                            <select
                                                className="border border-gray-300 rounded px-2 py-1 text-sm focus:ring-2 focus:ring-brand-orange focus:outline-none"
                                                value={editForm.status}
                                                onChange={(e) => handleInputChange('status', e.target.value as VehicleStatus)}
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
                                            <div className="flex justify-end items-center gap-3">
                                                 <button onClick={handleSaveClick} className="text-green-600 hover:text-green-800 transition-colors" title="Salvar">
                                                    <CheckIcon className="w-6 h-6" />
                                                </button>
                                                <button onClick={handleCancelClick} className="text-red-600 hover:text-red-800 transition-colors" title="Cancelar">
                                                    <XMarkIcon className="w-6 h-6" />
                                                </button>
                                            </div>
                                        ) : (
                                            <button onClick={() => handleEditClick(vehicle)} className="text-gray-400 hover:text-brand-orange-dark transition-colors" title="Editar Veículo">
                                                <PencilIcon className="w-5 h-5" />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            )})}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default StockView;