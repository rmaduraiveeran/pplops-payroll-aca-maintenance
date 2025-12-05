import axios from 'axios';
import type {
  Company,
  PayPeriod,
  MaintenanceRecord,
  MaintenanceUpdate,
  MaintenanceFilter,
  PaginatedResponse,
} from '../types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const maintenanceApi = {
  // Get pay period
  getPayPeriod: async (): Promise<PayPeriod> => {
    const response = await api.get<PayPeriod>('/maintenance/pay-period');
    return response.data;
  },

  // Get companies
  getCompanies: async (): Promise<Company[]> => {
    const response = await api.get<Company[]>('/maintenance/companies');
    return response.data;
  },

  // Check for unmaintained records
  hasUnmaintainedRecords: async (periodEndDate: string): Promise<boolean> => {
    const response = await api.get<{ hasUnmaintained: boolean }>(
      `/maintenance/has-unmaintained/${periodEndDate}`
    );
    return response.data.hasUnmaintained;
  },

  // Get maintenance records with filtering and pagination
  getMaintenanceRecords: async (
    filter: MaintenanceFilter
  ): Promise<PaginatedResponse<MaintenanceRecord>> => {
    const response = await api.get<PaginatedResponse<MaintenanceRecord>>(
      '/maintenance/records',
      {
        params: filter,
      }
    );
    return response.data;
  },

  // Update maintenance record
  updateMaintenanceRecord: async (update: MaintenanceUpdate): Promise<{ success: boolean; message: string }> => {
    const response = await api.put<{ success: boolean; message: string }>('/maintenance/records', update);
    return response.data;
  },

  // Get mass update data
  getMassUpdateData: async (
    companyCode: string,
    employeeNumber: string
  ): Promise<MaintenanceRecord[]> => {
    const response = await api.get<MaintenanceRecord[]>(
      `/maintenance/mass-update/${companyCode}/${employeeNumber}`
    );
    return response.data;
  },

  // Save mass update
  saveMassUpdate: async (updates: MaintenanceUpdate[]): Promise<void> => {
    await api.post('/maintenance/mass-update', updates);
  },
};

export default api;

