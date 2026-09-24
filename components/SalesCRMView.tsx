import React from 'react';
import { Deal, DealStage, LeadCadence, ActivityType } from '../types';
import { PhoneIcon, EmailIcon, UsersIcon, NoteIcon, PlusCircleIcon } from './Icons';
import { differenceInDays, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';


const mockDeals: Deal[] = [
  { 
    id: 'd1', customerName: 'Carlos Pereira', vehicleModel: 'Toyota Corolla', value: 145000, stage: DealStage.PROPOSAL,
    salesperson: { name: 'Ana Silva', avatarUrl: 'https://picsum.photos/id/1011/40/40' },
    lastContact: '2023-10-28T10:00:00Z', nextActionDate: new Date().toISOString(), cadenceStatus: LeadCadence.DUE_TODAY,
    activityHistory: [
      { id: 'a1', type: ActivityType.CALL, date: '2023-10-28T10:00:00Z', notes: 'Cliente interessado, agendou test-drive.', salesperson: 'Ana Silva' },
      { id: 'a2', type: ActivityType.EMAIL, date: '2023-10-26T15:30:00Z', notes: 'Enviada proposta inicial.', salesperson: 'Ana Silva' },
    ]
  },
  { 
    id: 'd2', customerName: 'Juliana Costa', vehicleModel: 'Honda Civic', value: 162000, stage: DealStage.NEGOTIATION,
    salesperson: { name: 'João Mendes', avatarUrl: 'https://picsum.photos/id/1012/40/40' },
    lastContact: '2023-10-25T11:00:00Z', nextActionDate: '2023-10-28T09:00:00Z', cadenceStatus: LeadCadence.OVERDUE,
    activityHistory: [
       { id: 'a3', type: ActivityType.MEETING, date: '2023-10-25T11:00:00Z', notes: 'Reunião de negociação de valores.', salesperson: 'João Mendes' },
    ]
  },
   { 
    id: 'd5', customerName: 'Ricardo Souza', vehicleModel: 'Ford Ranger', value: 210000, stage: DealStage.SOLD,
    salesperson: { name: 'Ana Silva', avatarUrl: 'https://picsum.photos/id/1011/40/40' },
    lastContact: '2023-10-20T14:00:00Z', nextActionDate: null, cadenceStatus: LeadCadence.NONE,
    activityHistory: [
      { id: 'a4', type: ActivityType.NOTE, date: '2023-10-20T14:00:00Z', notes: 'Venda concluída e assinada.', salesperson: 'Ana Silva' },
    ]
  },
  { 
    id: 'd4', customerName: 'Beatriz Lima', vehicleModel: 'Jeep Renegade', value: 135000, stage: DealStage.CONTACTED,
    salesperson: { name: 'João Mendes', avatarUrl: 'https://picsum.photos/id/1012/40/40' },
    lastContact: '2023-10-29T16:00:00Z', nextActionDate: new Date(new Date().setDate(new Date().getDate() + 2)).toISOString(), cadenceStatus: LeadCadence.UPCOMING,
    activityHistory: [
      { id: 'a5', type: ActivityType.CALL, date: '2023-10-29T16:00:00Z', notes: 'Primeiro contato, cliente demonstrou interesse.', salesperson: 'João Mendes' },
    ]
  },
  { 
    id: 'd3', customerName: 'Fernando Alves', vehicleModel: 'Hyundai Creta', value: 130000, stage: DealStage.NEW_LEAD,
    salesperson: { name: 'Ana Silva', avatarUrl: 'https://picsum.photos/id/1011/40/40' },
    lastContact: '', nextActionDate: null, cadenceStatus: LeadCadence.DUE_TODAY,
    activityHistory: []
  },
];

const pipelineStages = [
    DealStage.NEW_LEAD,
    DealStage.CONTACTED,
    DealStage.PROPOSAL,
    DealStage.NEGOTIATION,
    DealStage.SOLD,
];

const stageColors: Record<DealStage, string> = {
    [DealStage.NEW_LEAD]: 'border-t-gray-400',
    [DealStage.CONTACTED]: 'border-t-gray-500',
    [DealStage.PROPOSAL]: 'border-t-gray-700',
    [DealStage.NEGOTIATION]: 'border-t-black',
    [DealStage.SOLD]: 'border-t-brand-orange',
    [DealStage.LOST]: 'border-t-red-500',
}

const CadenceBadge: React.FC<{ status: LeadCadence }> = ({ status }) => {
    const styles: Record<LeadCadence, string> = {
        [LeadCadence.OVERDUE]: 'bg-red-100 text-red-800',
        [LeadCadence.DUE_TODAY]: 'bg-amber-100 text-amber-800',
        [LeadCadence.UPCOMING]: 'bg-blue-100 text-blue-800',
        [LeadCadence.NONE]: 'bg-gray-100 text-gray-800',
    }
    if (status === LeadCadence.NONE) return null;

    return <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${styles[status]}`}>{status}</span>
}

const ActivityIcon: React.FC<{ type: ActivityType }> = ({ type }) => {
    const iconProps = { className: "w-5 h-5 text-gray-500" };
    switch (type) {
        case ActivityType.CALL: return <PhoneIcon {...iconProps} />;
        case ActivityType.EMAIL: return <EmailIcon {...iconProps} />;
        case ActivityType.MEETING: return <UsersIcon {...iconProps} />;
        case ActivityType.NOTE: return <NoteIcon {...iconProps} />;
        default: return null;
    }
}

const formatRelativeDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const days = differenceInDays(now, date);
    if (days < 0) return format(date, "dd/MM/yy"); // Future date
    if (days === 0) return 'hoje';
    if (days === 1) return 'ontem';
    return `há ${days} dias`;
}

const DealCard: React.FC<{ deal: Deal }> = ({ deal }) => {
    const lastActivity = deal.activityHistory.length > 0 ? deal.activityHistory[0] : null;

    const handleAddActivity = (dealId: string) => {
        const notes = prompt(`Adicionar anotação para ${deal.customerName}:`);
        if (notes) {
            alert(`Anotação "${notes}" adicionada ao negócio ${dealId}.\n\n(Esta é uma demonstração.)`);
            // In a real app, you would update the state here.
        }
    };

    return (
        <div className="bg-white p-4 rounded-lg shadow-sm mb-4 cursor-pointer hover:shadow-lg transition-shadow border border-gray-200 flex flex-col justify-between min-h-[240px]">
            <div>
                <div className="flex justify-between items-start mb-1">
                    <p className="font-black text-gray-900 text-[22px] leading-tight pr-2">{deal.customerName}</p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <CadenceBadge status={deal.cadenceStatus} />
                        <button onClick={() => handleAddActivity(deal.id)} title="Adicionar Atividade" className="text-gray-400 hover:text-brand-orange-dark transition-colors">
                            <PlusCircleIcon className="w-6 h-6" />
                        </button>
                    </div>
                </div>
                <p className="text-base text-gray-600">{deal.vehicleModel}</p>
                <p className="text-lg font-semibold text-brand-orange-dark mt-1">
                    {deal.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>

                {lastActivity && (
                    <div className="mt-4 pt-3 border-t border-gray-100">
                         <p className="text-xs text-gray-500 mb-1">Última Atividade</p>
                        <div className="flex items-center gap-2 text-gray-600">
                           <ActivityIcon type={lastActivity.type} />
                           <div className="flex flex-col leading-tight">
                                <span className="text-base font-medium">{lastActivity.type} ({formatRelativeDate(lastActivity.date)})</span>
                                <span className="text-sm text-gray-500">{format(new Date(lastActivity.date), "d 'de' MMMM, yyyy", { locale: ptBR })}</span>
                           </div>
                        </div>
                         <p className="text-sm text-gray-500 truncate mt-1" title={lastActivity.notes}>{lastActivity.notes}</p>
                    </div>
                )}
            </div>

            <div className="flex justify-between items-center mt-4 pt-2 border-t border-gray-100">
                 <div className="flex items-center gap-2">
                    <img src={deal.salesperson.avatarUrl} alt={deal.salesperson.name} className="w-8 h-8 rounded-full"/>
                    <div>
                        <span className="text-sm font-medium text-gray-700 block">{deal.salesperson.name}</span>
                        <span className="text-xs text-gray-500 cursor-pointer hover:underline">
                             {deal.activityHistory.length} {deal.activityHistory.length === 1 ? 'atividade' : 'atividades'}
                        </span>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-xs text-gray-500">Próxima Ação</p>
                    <p className="text-sm font-semibold text-gray-800">
                       {deal.nextActionDate ? format(new Date(deal.nextActionDate), 'dd/MM/yy', { locale: ptBR }) : '-'}
                    </p>
                </div>
            </div>
        </div>
    )
};

const PipelineColumn: React.FC<{ stage: DealStage, deals: Deal[] }> = ({ stage, deals }) => {
    const totalValue = deals.reduce((sum, deal) => sum + deal.value, 0);

    return (
        <div className="flex-1 min-w-[320px] bg-gray-100 rounded-lg p-3">
            <div className={`px-2 py-1 border-t-4 ${stageColors[stage]} rounded-t-sm mb-4`}>
                <h3 className="font-bold text-gray-700 uppercase tracking-wide text-lg">{stage} ({deals.length})</h3>
                <p className="text-base text-gray-500 font-medium">
                    {totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
            </div>
            <div className="h-full overflow-y-auto">
                 {deals.map(deal => <DealCard key={deal.id} deal={deal} />)}
            </div>
        </div>
    );
};


const SalesCRMView: React.FC = () => {
  return (
    <div className="h-full flex flex-col">
      <h2 className="text-3xl font-bold text-gray-800 mb-6">Pipeline de Vendas</h2>
      <div className="flex-1 flex gap-4 overflow-x-auto pb-4">
        {pipelineStages.map(stage => (
            <PipelineColumn 
                key={stage} 
                stage={stage}
                deals={mockDeals.filter(deal => deal.stage === stage)} 
            />
        ))}
      </div>
    </div>
  );
};

export default SalesCRMView;