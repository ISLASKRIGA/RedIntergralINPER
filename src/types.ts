export interface Hospital {
  id: string;
  name: string;
  shortName: string;
  type: 'HGM' | 'IMSS' | 'ISSSTE' | 'PEMEX' | 'SSA';
  color: string;
  x: number; // percentage width for node position on map
  y: number; // percentage height for node position on map
  tfirm: number; // Tasa de Fill Rate de Medicamentos (0-100)
  reca: number; // Razón de Eficiencia de Costos de Adquisición (0-150)
  irco: number; // Índice de Claves en Rango de Cobertura Óptima (0-100)
  stocks: { [key: string]: number }; // key: key code, value: quantity in stock
  cpm: { [key: string]: number }; // key: key code, value: Consumo Promedio Mensual
  status: 'optimal' | 'warning' | 'critical';
}

export interface MedicalKey {
  code: string;
  name: string;
  description: string;
  category: string;
  priceBase: number;
}

export interface Transfer {
  id: string;
  originHospitalId: string;
  destinationHospitalId: string;
  keyCode: string;
  quantity: number;
  reca: number;
  status: 'pending' | 'verifying' | 'transferring' | 'completed' | 'failed';
  log: string[];
  timestamp: string;
}

export interface RiskItem {
  id: string;
  area: string;
  risk: string;
  mitigation: string;
  consequence: string;
  norm: string;
}
