export enum VehicleStatus {
  AVAILABLE = 'Disponível',
  SOLD = 'Vendido',
  PREPARATION = 'Em preparação',
}

export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  status: VehicleStatus;
  vin: string;
}

export enum DealStage {
  NEW_LEAD = 'Novo Lead',
  CONTACTED = 'Contato Feito',
  PROPOSAL = 'Proposta Enviada',
  NEGOTIATION = 'Negociação',
  SOLD = 'Vendido',
  LOST = 'Perdido',
}

export enum ActivityType {
  CALL = 'Ligação',
  EMAIL = 'E-mail',
  MEETING = 'Reunião',
  NOTE = 'Anotação',
}

export interface Activity {
  id: string;
  type: ActivityType;
  date: string;
  notes: string;
  salesperson: string;
}

export enum LeadCadence {
  OVERDUE = 'Atrasado',
  DUE_TODAY = 'Para Hoje',
  UPCOMING = 'Próximo',
  NONE = 'Nenhuma',
}

export interface Deal {
  id: string;
  customerName: string;
  vehicleModel: string;
  value: number;
  stage: DealStage;
  salesperson: {
    name: string;
    avatarUrl: string;
  };
  lastContact: string;
  nextActionDate: string | null;
  cadenceStatus: LeadCadence;
  activityHistory: Activity[];
}


export enum DocumentStatus {
  PENDING = 'Pendente',
  APPROVED = 'Aprovado',
  REJECTED = 'Rejeitado',
}

export enum DocumentType {
  CONTRACT = 'Contrato',
  ID = 'RG/CPF',
  PROOF_OF_RESIDENCE = 'Comp. de Residência',
  VEHICLE_DOCUMENT = 'Documento do Veículo',
}

export interface Document {
  id: string;
  name: string;
  owner: string;
  uploadDate: string;
  type: DocumentType;
  status: DocumentStatus;
}

export enum ProxyStatus {
  ACTIVE = 'Ativa',
  EXPIRED = 'Expirada',
  REVOKED = 'Revogada',
}

export interface Proxy {
  id: string;
  grantor: string; // Outorgante
  grantee: string; // Outorgado
  linkedVehicle: string; // Veículo
  issueDate: string; // Data de Emissão
  expiryDate: string; // Data de Validade
  status: ProxyStatus;
}