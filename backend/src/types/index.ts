export interface Company {
  homCompanyCode: string;
  companyName?: string;
}

export interface Paygroup {
  paygroupId: string;
  paygroupName: string;
  companyCode: string;
}

export interface PayPeriod {
  periodStartDt: string;
  periodEndDt: string;
}

export interface MaintenanceRecord {
  homInsertRunID: number;
  homGenNumber: string;
  homEmployeeNumber: string;
  homNameFull: string;
  homCompanyCode: string;
  homPayDate: string;
  hotTypeDesc: string;
  homPeriodStartDate: string;
  homPeriodEndDate: string;
  homHours: number;
  homIncludeExclude: string | null;
  homNewPeriodEndDate: string | null;
  apyHoursWorked: number | null;
  homNewHours: number | null;
  apyPayDate: string | null;
  homNewPayDate: string | null;
  homNewPayRate: number | null;
  apyGrossPay: number | null;
  homGrossPay: number | null;
  homNewGrossPay: number | null;
  hotSumPrevSentHrsGrossWithCur: number | null;
  EecEmplStatus: string | null;
  homDocumentNumber: string;
}

export interface MaintenanceUpdate {
  homGenNumber: string;
  homInsertRunID: number;
  homPeriodEndDate: string;
  homIncludeExclude: string;
  homNewPeriodStartDate?: string;
  homNewPeriodEndDate?: string;
  homNewHours?: number;
  homNewPayDate?: string;
  homNewPayRate?: number;
  homNewGrossPay?: number;
}

export interface MaintenanceFilter {
  maintenanceType: 'need' | 'validation' | 'maintained' | 'all';
  pageSize: number;
  pageNumber: number;
  sortBy: string;
  sortDirection: 'ASC' | 'DESC';
}

export interface PaginatedResponse<T> {
  data: T[];
  totalRecords: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
}

