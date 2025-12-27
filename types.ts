
export interface TelemetryData {
  heartRate: number;
  machineTemp: number;
  energyConsumption: number;
  timestamp: string;
}

export enum SafetyStatus {
  GREEN = 'GREEN',
  YELLOW = 'YELLOW',
  RED = 'RED'
}

export interface ShiftReport {
  safetyStatus: SafetyStatus;
  content: string;
  timestamp: string;
  rawJson?: any;
}
