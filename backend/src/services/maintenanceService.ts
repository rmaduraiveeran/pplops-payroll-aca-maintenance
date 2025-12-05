import { getConnection, sql } from '../config/database.js';
import {
  MaintenanceRecord,
  MaintenanceUpdate,
  MaintenanceFilter,
  PaginatedResponse,
  PayPeriod,
  Company,
} from '../types/index.js';

export class MaintenanceService {
  async getPayPeriod(): Promise<PayPeriod> {
    const pool = await getConnection();
    const result = await pool
      .request()
      .execute('usp_ACAEquifaxHrGetStartEndDates');

    // The stored procedure returns rows with acaKey and acaValue1 columns
    // We need to find PERIODSTARTDATE and PERIODENDDATE keys
    if (result.recordset.length > 0) {
      let periodStartDt: string | null = null;
      let periodEndDt: string | null = null;

      for (const row of result.recordset) {
        if (row.acaKey === 'PERIODSTARTDATE') {
          periodStartDt = row.acaValue1;
        } else if (row.acaKey === 'PERIODENDDATE') {
          periodEndDt = row.acaValue1;
        }
      }

      if (periodStartDt && periodEndDt) {
        return { periodStartDt, periodEndDt };
      }
    }
    throw new Error('No pay period found');
  }

  async getCompanies(): Promise<Company[]> {
    const pool = await getConnection();
    const result = await pool
      .request()
      .input('p_GetOnlyUnMaintained', sql.Bit, 0)
      .execute('usp_ACAEquifaxHrGetMassUpdateCompanies');

    return result.recordset;
  }

  async hasUnmaintainedRecords(periodEndDate: string): Promise<boolean> {
    const pool = await getConnection();
    const result = await pool
      .request()
      .input('periodEndDate', sql.VarChar, periodEndDate)
      .execute('usp_ACAEquifaxHrHasUnmaintenancedRecords');

    return result.recordset[0]?.hasUnmaintained || false;
  }

  async getMaintenanceRecords(
    filter: MaintenanceFilter
  ): Promise<PaginatedResponse<MaintenanceRecord>> {
    const pool = await getConnection();

    const getOnlyUnMaintained = filter.maintenanceType === 'need';

    // Parameter names must match stored procedure: @p_GetOnlyUnMaintained, @p_PageSize, @p_PageIndex, @p_SortBy, @p_SortDirection
    const result = await pool
      .request()
      .input('p_GetOnlyUnMaintained', sql.Bit, getOnlyUnMaintained)
      .input('p_PageSize', sql.Int, filter.pageSize)
      .input('p_PageIndex', sql.Int, filter.pageNumber)
      .input('p_SortBy', sql.VarChar, filter.sortBy || 'homIncludeExclude, homNameFull, homEmployeeNumber')
      .input('p_SortDirection', sql.VarChar, filter.sortDirection || 'ASC')
      .execute('usp_ACAEquifaxHrMaintenanceGetRecords_V3');

    const data = (result.recordsets as any)[0] || [];
    const totalRecords = (result.recordsets as any)[1]?.[0]?.TotalRecords || 0;

    return {
      data,
      totalRecords,
      currentPage: filter.pageNumber,
      totalPages: Math.ceil(totalRecords / filter.pageSize),
      pageSize: filter.pageSize,
    };
  }

  async updateMaintenanceRecord(update: MaintenanceUpdate): Promise<{ success: boolean; message: string }> {
    const pool = await getConnection();

    // Build XML format expected by the stored procedure
    const xmlData = `<ACAHoursMaintenance>
      <Record>
        <homGenNumber>${update.homGenNumber}</homGenNumber>
        <homInsertRunID>${update.homInsertRunID}</homInsertRunID>
        <homPeriodEndDate>${update.homPeriodEndDate}</homPeriodEndDate>
        <homIncludeExclude>${update.homIncludeExclude}</homIncludeExclude>
        <homNewPeriodStartDate>${update.homNewPeriodStartDate || ''}</homNewPeriodStartDate>
        <homNewPeriodEndDate>${update.homNewPeriodEndDate || ''}</homNewPeriodEndDate>
        <homNewHours>${update.homNewHours !== undefined && update.homNewHours !== null ? update.homNewHours : ''}</homNewHours>
        <homNewPayDate>${update.homNewPayDate || ''}</homNewPayDate>
        <homNewPayRate>${update.homNewPayRate !== undefined && update.homNewPayRate !== null ? update.homNewPayRate : ''}</homNewPayRate>
        <homNewGrossPay>${update.homNewGrossPay !== undefined && update.homNewGrossPay !== null ? update.homNewGrossPay : ''}</homNewGrossPay>
      </Record>
    </ACAHoursMaintenance>`;

    const result = await pool
      .request()
      .input('dataXml', sql.Xml, xmlData)
      .execute('usp_ACAEquifaxHrUpdateMaintenanceRecords');

    // The stored procedure returns 1 if update was successful, 0 if record was already used in a run
    const canUpdate = result.recordset[0]?.[''] === true || result.recordset[0]?.[''] === 1;

    if (!canUpdate) {
      return { success: false, message: 'Cannot update: Record has already been used in a run.' };
    }

    return { success: true, message: 'Record updated successfully.' };
  }

  async getMassUpdateData(companyCode: string, employeeNumber: string): Promise<MaintenanceRecord[]> {
    const pool = await getConnection();
    
    const result = await pool
      .request()
      .input('companyCode', sql.VarChar, companyCode)
      .input('employeeNumber', sql.VarChar, employeeNumber)
      .execute('usp_ACAEquifaxHrGetMassUpdateData');

    return result.recordset;
  }

  async saveMassUpdate(updates: MaintenanceUpdate[]): Promise<void> {
    for (const update of updates) {
      await this.updateMaintenanceRecord(update);
    }
  }
}

