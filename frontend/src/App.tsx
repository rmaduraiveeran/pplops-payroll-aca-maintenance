import { useState, useEffect, useMemo, useCallback } from 'react';
import { Calendar, Loader2, AlertCircle, Database, Users, FileCheck, Filter, AlertTriangle, Download, FileSpreadsheet, FileText, X, FileDown } from 'lucide-react';
import Navigation from './components/Navigation';
import MaintenanceTable from './components/MaintenanceTable';
import { maintenanceApi } from './services/api';
import XLSX from 'xlsx-js-style';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import type {
  MaintenanceRecord,
  MaintenanceUpdate,
  MaintenanceType,
  PayPeriod,
  PaginatedResponse,
} from './types';

// Helper function to check if a date is a Saturday
const isSaturday = (dateString: string | null): boolean => {
  if (!dateString) return true; // No date is not a validation failure
  const date = new Date(dateString);
  return date.getDay() === 6; // 6 = Saturday
};

// Helper function to check if a record has validation failures
const hasValidationFailure = (record: MaintenanceRecord): boolean => {
  // Check 1: New Period End Date must be a Saturday (if set)
  if (record.homNewPeriodEndDate && !isSaturday(record.homNewPeriodEndDate)) {
    return true;
  }

  // Check 2: New Pay Rate cannot be negative
  if (record.homNewPayRate !== null && record.homNewPayRate < 0) {
    return true;
  }

  // Check 3: New Gross Pay cannot be negative
  if (record.homNewGrossPay !== null && record.homNewGrossPay < 0) {
    return true;
  }

  return false;
};

function App() {
  const [payPeriod, setPayPeriod] = useState<PayPeriod | null>(null);
  const [selectedCompany, setSelectedCompany] = useState<string>('');
  const [selectedPayGroup, setSelectedPayGroup] = useState<string>('');
  const [selectedMaintenanceType, setSelectedMaintenanceType] = useState<MaintenanceType>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [allRecords, setAllRecords] = useState<MaintenanceRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [sortColumn, setSortColumn] = useState('homIncludeExclude, homNameFull, homEmployeeNumber');
  const [sortDirection, setSortDirection] = useState<'ASC' | 'DESC'>('ASC');

  useEffect(() => {
    loadPayPeriod();
    loadRecords();
  }, []);

  useEffect(() => {
    loadRecords();
  }, [selectedMaintenanceType, sortColumn, sortDirection]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCompany, selectedPayGroup, selectedMaintenanceType, searchQuery]);

  // Reset PayGroup when company changes
  useEffect(() => {
    setSelectedPayGroup('');
  }, [selectedCompany]);

  // Compute filtered records - use useMemo for better performance
  const filteredRecords = useMemo(() => {
    console.log('Computing filteredRecords - selectedCompany:', selectedCompany, 'allRecords count:', allRecords.length);

    let filtered = allRecords;

    // Filter by company if selected
    if (selectedCompany && selectedCompany.trim() !== '') {
      filtered = filtered.filter(record => record.homCompanyCode === selectedCompany);
      console.log('After company filter:', filtered.length, 'records');
    }

    // Filter by pay group if selected
    if (selectedPayGroup && selectedPayGroup.trim() !== '') {
      filtered = filtered.filter(record => record.homPayGroup === selectedPayGroup);
    }

    // Filter by search query (employee name, employee number, or company code)
    if (searchQuery && searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      filtered = filtered.filter(record =>
        record.homNameFull?.toLowerCase().includes(query) ||
        record.homEmployeeNumber?.toLowerCase().includes(query) ||
        record.homCompanyCode?.toLowerCase().includes(query)
      );
    }

    // Filter by maintenance type (client-side for validation failures)
    if (selectedMaintenanceType === 'validation') {
      filtered = filtered.filter(record => hasValidationFailure(record));
    } else if (selectedMaintenanceType === 'need') {
      filtered = filtered.filter(record => !record.homIncludeExclude || record.homIncludeExclude === 'A');
    } else if (selectedMaintenanceType === 'maintained') {
      filtered = filtered.filter(record => record.homIncludeExclude === 'I' || record.homIncludeExclude === 'E');
    }
    // 'all' shows all records

    return filtered;
  }, [allRecords, selectedCompany, selectedPayGroup, selectedMaintenanceType, searchQuery]);

  // Compute paginated records from filtered records
  const paginatedRecords = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const paginated = filteredRecords.slice(start, end);
    console.log('Paginated records:', paginated.length, 'companies:', [...new Set(paginated.map(r => r.homCompanyCode))]);
    return paginated;
  }, [filteredRecords, currentPage, pageSize]);

  const loadPayPeriod = async () => {
    try {
      const period = await maintenanceApi.getPayPeriod();
      setPayPeriod(period);
    } catch (err) {
      setError('Failed to load pay period');
      console.error(err);
    }
  };

  const loadRecords = async () => {
    setLoading(true);
    setError(null);
    try {
      // Load all records (large page) and filter client-side for company
      const response: PaginatedResponse<MaintenanceRecord> = await maintenanceApi.getMaintenanceRecords({
        maintenanceType: selectedMaintenanceType,
        pageSize: 5000, // Get all records
        pageNumber: 1,
        sortBy: sortColumn,
        sortDirection,
      });
      setAllRecords(response.data);
    } catch (err) {
      setError('Failed to load maintenance records');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Calculate total records and pages for pagination - use filteredRecords
  const { totalRecords, totalPages } = useMemo(() => {
    const total = filteredRecords.length;
    const pages = Math.max(1, Math.ceil(total / pageSize));
    return { totalRecords: total, totalPages: pages };
  }, [filteredRecords, pageSize]);

  const handleUpdate = async (update: MaintenanceUpdate) => {
    try {
      const result = await maintenanceApi.updateMaintenanceRecord(update);
      if (result.success) {
        await loadRecords();
      } else {
        setError(result.message || 'Failed to update record');
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || err?.response?.data?.error || 'Failed to update record';
      setError(errorMessage);
      console.error(err);
    }
  };

  // Bulk update handler - process multiple records
  const handleBulkUpdate = async (records: MaintenanceRecord[], action: 'I' | 'E') => {
    setError(null);

    // Check for validation issues before proceeding
    const recordsWithIssues = records.filter(r => hasValidationFailure(r));
    if (recordsWithIssues.length > 0 && action === 'I') {
      const confirmMsg = `${recordsWithIssues.length} record(s) have validation issues. Are you sure you want to include them?`;
      if (!window.confirm(confirmMsg)) {
        return;
      }
    }

    let successCount = 0;
    let failCount = 0;
    const failedRecords: string[] = [];

    for (const record of records) {
      try {
        const update: MaintenanceUpdate = {
          homGenNumber: record.homGenNumber,
          homInsertRunID: record.homInsertRunID,
          homPeriodEndDate: record.homPeriodEndDate, // Required field - original period end date
          homIncludeExclude: action,
          homNewPeriodStartDate: record.homNewPeriodEndDate ? undefined : undefined, // Only if provided
          homNewPeriodEndDate: record.homNewPeriodEndDate || undefined,
          homNewPayDate: record.homNewPayDate || undefined,
          homNewHours: record.homNewHours ?? undefined,
          homNewPayRate: record.homNewPayRate ?? undefined,
          homNewGrossPay: record.homNewGrossPay ?? undefined,
        };
        const result = await maintenanceApi.updateMaintenanceRecord(update);
        if (result.success) {
          successCount++;
        } else {
          failCount++;
          failedRecords.push(`${record.homEmployeeNumber} - ${record.homNameFull}: ${result.message}`);
        }
      } catch (err: any) {
        failCount++;
        const errorMsg = err?.response?.data?.message || err?.response?.data?.error || 'Unknown error';
        failedRecords.push(`${record.homEmployeeNumber} - ${record.homNameFull}: ${errorMsg}`);
        console.error('Bulk update error for record:', record.homGenNumber, err);
      }
    }

    // Reload records after bulk update
    await loadRecords();

    if (failCount > 0) {
      const errorDetails = failedRecords.length <= 3
        ? ` (${failedRecords.join(', ')})`
        : ` (${failedRecords.slice(0, 3).join(', ')} and ${failedRecords.length - 3} more)`;
      setError(`Bulk update: ${successCount} succeeded, ${failCount} failed${errorDetails}`);
    }
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortColumn(column);
      setSortDirection('ASC');
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const handlePageSizeChange = (size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  };

  // Get unique pay groups for selected company (for cascading filter)
  const payGroups = useMemo(() => {
    let filtered = allRecords;
    if (selectedCompany && selectedCompany.trim() !== '') {
      filtered = filtered.filter(r => r.homCompanyCode === selectedCompany);
    }
    const uniquePayGroups = [...new Set(filtered.map(r => r.homPayGroup).filter(Boolean))] as string[];
    return uniquePayGroups.sort();
  }, [allRecords, selectedCompany]);

  // Stats for dashboard cards
  const stats = useMemo(() => {
    let filteredRecords = allRecords;

    // Filter by company if selected
    if (selectedCompany && selectedCompany.trim() !== '') {
      filteredRecords = filteredRecords.filter(r => r.homCompanyCode === selectedCompany);
    }

    // Filter by pay group if selected
    if (selectedPayGroup && selectedPayGroup.trim() !== '') {
      filteredRecords = filteredRecords.filter(r => r.homPayGroup === selectedPayGroup);
    }

    // Filter by search query
    if (searchQuery && searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase().trim();
      filteredRecords = filteredRecords.filter(record =>
        record.homNameFull?.toLowerCase().includes(query) ||
        record.homEmployeeNumber?.toLowerCase().includes(query) ||
        record.homCompanyCode?.toLowerCase().includes(query)
      );
    }

    const included = filteredRecords.filter(r => r.homIncludeExclude === 'I').length;
    const excluded = filteredRecords.filter(r => r.homIncludeExclude === 'E').length;

    return {
      total: filteredRecords.length,
      needMaintenance: filteredRecords.filter(r => !r.homIncludeExclude || r.homIncludeExclude === 'A').length,
      maintained: included + excluded,
      included,
      excluded,
      validationFailures: filteredRecords.filter(r => hasValidationFailure(r)).length,
    };
  }, [allRecords, selectedCompany, selectedPayGroup, searchQuery]);

  // Export dropdown state
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportType, setExportType] = useState<'csv' | 'excel' | 'pdf' | 'report'>('excel');

  // Helper to get validation issues for a record
  const getRecordIssues = (r: MaintenanceRecord): string[] => {
    const issues: string[] = [];
    if (r.homNewPeriodEndDate && new Date(r.homNewPeriodEndDate).getDay() !== 6) issues.push('Period not Saturday');
    if (r.homNewPayRate !== null && r.homNewPayRate < 0) issues.push('Negative pay rate');
    if (r.homNewGrossPay !== null && r.homNewGrossPay < 0) issues.push('Negative gross pay');
    if (r.homNewHours !== null && r.homNewHours !== undefined && r.homNewHours < 0) issues.push('Negative hours');
    return issues;
  };

  // Open export modal with selected type
  const openExportModal = (type: 'csv' | 'excel' | 'pdf' | 'report') => {
    setExportType(type);
    setShowExportModal(true);
    setShowExportMenu(false);
  };

  // Export functions - accepts records array (current page or all filtered)
  const exportToCSV = useCallback((records: MaintenanceRecord[], scope: string) => {
    const headers = ['Employee Number', 'Name', 'Company', 'Pay Group', 'Pay Date', 'Type', 'Period End', 'Hours', 'Status', 'New Period End', 'New Hours', 'New Pay Rate', 'New Gross Pay', 'Validation Issues'];
    const csvData = records.map(r => {
      const issues = getRecordIssues(r);
      return [
        `"${r.homEmployeeNumber || ''}"`,
        `"${r.homNameFull || ''}"`,
        r.homCompanyCode || '',
        r.homPayGroup || '',
        r.homPayDate ? new Date(r.homPayDate).toLocaleDateString() : '',
        r.hotTypeDesc || '',
        r.homPeriodEndDate ? new Date(r.homPeriodEndDate).toLocaleDateString() : '',
        r.homHours?.toFixed(2) || '',
        r.homIncludeExclude === 'I' ? 'Include' : r.homIncludeExclude === 'E' ? 'Exclude' : 'Pending',
        r.homNewPeriodEndDate ? new Date(r.homNewPeriodEndDate).toLocaleDateString() : '',
        r.homNewHours?.toFixed(2) || '',
        r.homNewPayRate?.toFixed(2) || '',
        r.homNewGrossPay?.toFixed(2) || '',
        `"${issues.join('; ')}"`,
      ].join(',');
    });
    const csv = [headers.join(','), ...csvData].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `aca-maintenance-${selectedCompany || 'all'}-${scope}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
  }, [selectedCompany]);

  const exportToExcel = useCallback((records: MaintenanceRecord[], scope: string) => {
    // Calculate stats for the header tiles
    const included = records.filter(r => r.homIncludeExclude === 'I').length;
    const excluded = records.filter(r => r.homIncludeExclude === 'E').length;
    const pending = records.filter(r => !r.homIncludeExclude || r.homIncludeExclude === 'A').length;
    const withIssues = records.filter(r => getRecordIssues(r).length > 0).length;

    // Professional styling definitions
    const styles = {
      title: {
        font: { bold: true, sz: 18, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '1E3A5F' } },
        alignment: { horizontal: 'center', vertical: 'center' },
        border: {
          top: { style: 'medium', color: { rgb: '1E3A5F' } },
          bottom: { style: 'medium', color: { rgb: '1E3A5F' } },
          left: { style: 'medium', color: { rgb: '1E3A5F' } },
          right: { style: 'medium', color: { rgb: '1E3A5F' } }
        }
      },
      subtitle: {
        font: { sz: 11, color: { rgb: '374151' } },
        fill: { fgColor: { rgb: 'F3F4F6' } },
        alignment: { horizontal: 'left', vertical: 'center' },
        border: {
          left: { style: 'thin', color: { rgb: 'D1D5DB' } },
          right: { style: 'thin', color: { rgb: 'D1D5DB' } }
        }
      },
      summaryLabel: {
        font: { bold: true, sz: 14, color: { rgb: '1E3A5F' } },
        fill: { fgColor: { rgb: 'E0E7FF' } },
        alignment: { horizontal: 'left', vertical: 'center' },
        border: {
          top: { style: 'medium', color: { rgb: '6366F1' } },
          bottom: { style: 'thin', color: { rgb: '6366F1' } },
          left: { style: 'medium', color: { rgb: '6366F1' } },
          right: { style: 'medium', color: { rgb: '6366F1' } }
        }
      },
      statsHeader: {
        font: { bold: true, sz: 10, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '4F46E5' } },
        alignment: { horizontal: 'center', vertical: 'center' },
        border: {
          top: { style: 'thin', color: { rgb: '3730A3' } },
          bottom: { style: 'thin', color: { rgb: '3730A3' } },
          left: { style: 'thin', color: { rgb: '3730A3' } },
          right: { style: 'thin', color: { rgb: '3730A3' } }
        }
      },
      statsValue: {
        font: { bold: true, sz: 12, color: { rgb: '1F2937' } },
        fill: { fgColor: { rgb: 'EEF2FF' } },
        alignment: { horizontal: 'center', vertical: 'center' },
        border: {
          top: { style: 'thin', color: { rgb: '6366F1' } },
          bottom: { style: 'medium', color: { rgb: '6366F1' } },
          left: { style: 'thin', color: { rgb: '6366F1' } },
          right: { style: 'thin', color: { rgb: '6366F1' } }
        }
      },
      tableHeader: {
        font: { bold: true, sz: 10, color: { rgb: 'FFFFFF' } },
        fill: { fgColor: { rgb: '1E3A5F' } },
        alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
        border: {
          top: { style: 'medium', color: { rgb: '0F172A' } },
          bottom: { style: 'medium', color: { rgb: '0F172A' } },
          left: { style: 'thin', color: { rgb: '334155' } },
          right: { style: 'thin', color: { rgb: '334155' } }
        }
      },
      dataEven: {
        font: { sz: 10, color: { rgb: '1F2937' } },
        fill: { fgColor: { rgb: 'FFFFFF' } },
        alignment: { vertical: 'center' },
        border: {
          top: { style: 'thin', color: { rgb: 'E5E7EB' } },
          bottom: { style: 'thin', color: { rgb: 'E5E7EB' } },
          left: { style: 'thin', color: { rgb: 'E5E7EB' } },
          right: { style: 'thin', color: { rgb: 'E5E7EB' } }
        }
      },
      dataOdd: {
        font: { sz: 10, color: { rgb: '1F2937' } },
        fill: { fgColor: { rgb: 'F9FAFB' } },
        alignment: { vertical: 'center' },
        border: {
          top: { style: 'thin', color: { rgb: 'E5E7EB' } },
          bottom: { style: 'thin', color: { rgb: 'E5E7EB' } },
          left: { style: 'thin', color: { rgb: 'E5E7EB' } },
          right: { style: 'thin', color: { rgb: 'E5E7EB' } }
        }
      },
      pending: {
        font: { sz: 10, color: { rgb: '92400E' } },
        fill: { fgColor: { rgb: 'FEF3C7' } },
        alignment: { vertical: 'center' },
        border: {
          top: { style: 'thin', color: { rgb: 'FCD34D' } },
          bottom: { style: 'thin', color: { rgb: 'FCD34D' } },
          left: { style: 'thin', color: { rgb: 'FCD34D' } },
          right: { style: 'thin', color: { rgb: 'FCD34D' } }
        }
      },
      withIssues: {
        font: { sz: 10, color: { rgb: '991B1B' } },
        fill: { fgColor: { rgb: 'FEE2E2' } },
        alignment: { vertical: 'center' },
        border: {
          top: { style: 'thin', color: { rgb: 'FCA5A5' } },
          bottom: { style: 'thin', color: { rgb: 'FCA5A5' } },
          left: { style: 'thin', color: { rgb: 'FCA5A5' } },
          right: { style: 'thin', color: { rgb: 'FCA5A5' } }
        }
      }
    };

    // Create workbook
    const wb = XLSX.utils.book_new();

    // Build worksheet data with styling
    const wsData: (string | number | { v: string | number; t?: string; s?: object })[][] = [];

    // Row 0: Title
    wsData.push([
      { v: 'ACA Hours Maintenance Report', s: styles.title },
      { v: '', s: styles.title }, { v: '', s: styles.title }, { v: '', s: styles.title },
      { v: '', s: styles.title }, { v: '', s: styles.title }, { v: '', s: styles.title },
      { v: '', s: styles.title }, { v: '', s: styles.title }, { v: '', s: styles.title },
      { v: '', s: styles.title }, { v: '', s: styles.title }, { v: '', s: styles.title }
    ]);

    // Row 1-3: Subtitle info
    wsData.push([
      { v: `Company: ${selectedCompany || 'All Companies'}`, s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }
    ]);
    wsData.push([
      { v: `Pay Period: ${payPeriod ? new Date(payPeriod.periodStartDt).toLocaleDateString() + ' - ' + new Date(payPeriod.periodEndDt).toLocaleDateString() : 'N/A'}`, s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }
    ]);
    wsData.push([
      { v: `Generated: ${new Date().toLocaleString()}`, s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle },
      { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }, { v: '', s: styles.subtitle }
    ]);

    // Row 4: Empty spacer
    wsData.push([]);

    // Row 5: Summary Statistics label
    wsData.push([
      { v: 'Summary Statistics', s: styles.summaryLabel },
      { v: '', s: styles.summaryLabel }, { v: '', s: styles.summaryLabel },
      { v: '', s: styles.summaryLabel }, { v: '', s: styles.summaryLabel }
    ]);

    // Row 6: Stats headers
    wsData.push([
      { v: 'Total Records', s: styles.statsHeader },
      { v: 'Included', s: styles.statsHeader },
      { v: 'Excluded', s: styles.statsHeader },
      { v: 'Pending', s: styles.statsHeader },
      { v: 'With Issues', s: styles.statsHeader }
    ]);

    // Row 7: Stats values
    wsData.push([
      { v: records.length, s: styles.statsValue },
      { v: included, s: styles.statsValue },
      { v: excluded, s: styles.statsValue },
      { v: pending, s: styles.statsValue },
      { v: withIssues, s: styles.statsValue }
    ]);

    // Row 8: Empty spacer
    wsData.push([]);

    // Row 9: Table headers
    wsData.push([
      { v: '#', s: styles.tableHeader },
      { v: 'Employee Number', s: styles.tableHeader },
      { v: 'Name', s: styles.tableHeader },
      { v: 'Company', s: styles.tableHeader },
      { v: 'Pay Group', s: styles.tableHeader },
      { v: 'Type', s: styles.tableHeader },
      { v: 'Hours', s: styles.tableHeader },
      { v: 'Status', s: styles.tableHeader },
      { v: 'New Period End', s: styles.tableHeader },
      { v: 'New Hours', s: styles.tableHeader },
      { v: 'New Pay Rate', s: styles.tableHeader },
      { v: 'New Gross Pay', s: styles.tableHeader },
      { v: 'Issues', s: styles.tableHeader }
    ]);

    // Data rows (starting at row 10)
    records.forEach((r, idx) => {
      const issues = getRecordIssues(r);
      const hasIssue = issues.length > 0;
      const isPending = !r.homIncludeExclude || r.homIncludeExclude === 'A';

      // Determine row style based on status
      let rowStyle = idx % 2 === 0 ? styles.dataEven : styles.dataOdd;
      if (hasIssue) {
        rowStyle = styles.withIssues;
      } else if (isPending) {
        rowStyle = styles.pending;
      }

      wsData.push([
        { v: idx + 1, s: rowStyle },
        { v: r.homEmployeeNumber || '', s: rowStyle },
        { v: r.homNameFull || '', s: rowStyle },
        { v: r.homCompanyCode || '', s: rowStyle },
        { v: r.homPayGroup || '', s: rowStyle },
        { v: r.hotTypeDesc || '', s: rowStyle },
        { v: r.homHours ?? '', s: { ...rowStyle, alignment: { ...rowStyle.alignment, horizontal: 'right' } } },
        { v: r.homIncludeExclude === 'I' ? '✓ Include' : r.homIncludeExclude === 'E' ? '✗ Exclude' : '⚠ Pending', s: { ...rowStyle, alignment: { ...rowStyle.alignment, horizontal: 'center' } } },
        { v: r.homNewPeriodEndDate ? new Date(r.homNewPeriodEndDate).toLocaleDateString() : '', s: rowStyle },
        { v: r.homNewHours ?? '', s: { ...rowStyle, alignment: { ...rowStyle.alignment, horizontal: 'right' } } },
        { v: r.homNewPayRate ?? '', s: { ...rowStyle, alignment: { ...rowStyle.alignment, horizontal: 'right' } } },
        { v: r.homNewGrossPay ?? '', s: { ...rowStyle, alignment: { ...rowStyle.alignment, horizontal: 'right' } } },
        { v: issues.join('; '), s: rowStyle }
      ]);
    });

    // Create worksheet from styled data
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // Set column widths
    ws['!cols'] = [
      { wch: 5 }, { wch: 18 }, { wch: 28 }, { wch: 12 }, { wch: 12 }, { wch: 18 },
      { wch: 10 }, { wch: 12 }, { wch: 16 }, { wch: 12 }, { wch: 14 }, { wch: 14 }, { wch: 40 }
    ];

    // Set row heights
    ws['!rows'] = [
      { hpt: 30 }, // Title row
      { hpt: 20 }, { hpt: 20 }, { hpt: 20 }, // Subtitle rows
      { hpt: 12 }, // Spacer
      { hpt: 24 }, // Summary label
      { hpt: 20 }, { hpt: 22 }, // Stats header/value
      { hpt: 12 }, // Spacer
      { hpt: 24 }, // Table header
    ];

    // Add auto-filter to the data range
    const dataEndRow = 10 + records.length;
    ws['!autofilter'] = { ref: `A10:M${dataEndRow}` };

    // Merge cells
    ws['!merges'] = [
      { s: { r: 0, c: 0 }, e: { r: 0, c: 12 } }, // Title row - full width
      { s: { r: 1, c: 0 }, e: { r: 1, c: 12 } }, // Company row
      { s: { r: 2, c: 0 }, e: { r: 2, c: 12 } }, // Pay period row
      { s: { r: 3, c: 0 }, e: { r: 3, c: 12 } }, // Generated row
      { s: { r: 5, c: 0 }, e: { r: 5, c: 4 } }, // Summary Statistics label
    ];

    XLSX.utils.book_append_sheet(wb, ws, 'Maintenance Records');

    // Write to file
    XLSX.writeFile(wb, `aca-maintenance-${selectedCompany || 'all'}-${scope}-${new Date().toISOString().split('T')[0]}.xlsx`);
  }, [selectedCompany, payPeriod]);

  const exportToPDF = useCallback((records: MaintenanceRecord[], scope: string) => {
    const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

    // Title
    doc.setFontSize(18);
    doc.setTextColor(30, 64, 175);
    doc.text('ACA Hours Maintenance Report', 14, 15);

    // Subtitle
    doc.setFontSize(10);
    doc.setTextColor(100, 116, 139);
    doc.text(`Company: ${selectedCompany || 'All Companies'} | Generated: ${new Date().toLocaleString()} | Records: ${records.length}`, 14, 22);

    if (payPeriod) {
      doc.text(`Pay Period: ${new Date(payPeriod.periodStartDt).toLocaleDateString()} - ${new Date(payPeriod.periodEndDt).toLocaleDateString()}`, 14, 27);
    }

    // Table data
    const tableData = records.map((r, idx) => {
      const issues = getRecordIssues(r);
      return [
        idx + 1,
        r.homEmployeeNumber || '',
        r.homNameFull || '',
        r.homCompanyCode || '',
        r.hotTypeDesc || '-',
        r.homHours?.toFixed(2) || '-',
        r.homIncludeExclude === 'I' ? '✓ Include' : r.homIncludeExclude === 'E' ? '✗ Exclude' : '⚠ Pending',
        r.homNewPeriodEndDate ? new Date(r.homNewPeriodEndDate).toLocaleDateString() : '-',
        r.homNewHours?.toFixed(2) || '-',
        issues.join(', ') || '-',
      ];
    });

    // Generate table with color coding
    autoTable(doc, {
      head: [['#', 'EE Number', 'Name', 'Company', 'Type', 'Hours', 'Status', 'New Period End', 'New Hours', 'Issues']],
      body: tableData,
      startY: 32,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [30, 58, 95], textColor: 255, fontStyle: 'bold' },
      columnStyles: {
        0: { cellWidth: 8 },
        1: { cellWidth: 22 },
        2: { cellWidth: 40 },
        3: { cellWidth: 18 },
        4: { cellWidth: 18 },
        5: { cellWidth: 15 },
        6: { cellWidth: 22 },
        7: { cellWidth: 25 },
        8: { cellWidth: 18 },
        9: { cellWidth: 50 },
      },
      didParseCell: (data) => {
        if (data.section === 'body') {
          const rowData = records[data.row.index];
          const issues = getRecordIssues(rowData);

          if (issues.length > 0) {
            data.cell.styles.fillColor = [254, 226, 226]; // Red for issues
            data.cell.styles.textColor = [220, 38, 38];
          } else if (rowData.homIncludeExclude === 'I') {
            data.cell.styles.fillColor = [236, 253, 245]; // Green for include
          } else if (rowData.homIncludeExclude === 'E') {
            data.cell.styles.fillColor = [254, 242, 242]; // Light red for exclude
          } else {
            data.cell.styles.fillColor = [255, 251, 235]; // Yellow for pending
          }
        }
      },
    });

    // Footer
    const pageCount = doc.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150);
      doc.text(`Page ${i} of ${pageCount} | ACA Maintenance System`, 14, doc.internal.pageSize.height - 10);
    }

    doc.save(`aca-maintenance-${selectedCompany || 'all'}-${scope}-${new Date().toISOString().split('T')[0]}.pdf`);
  }, [selectedCompany, payPeriod]);

  const generateReport = useCallback((records: MaintenanceRecord[], scope: string) => {
    // Calculate stats for the records being exported
    const total = records.length;
    const maintained = records.filter(r => r.homIncludeExclude === 'I' || r.homIncludeExclude === 'E').length;
    const needMaintenance = records.filter(r => !r.homIncludeExclude || r.homIncludeExclude === 'A').length;
    const validationFailures = records.filter(r => getRecordIssues(r).length > 0).length;

    const html = `<!DOCTYPE html>
<html><head><title>ACA Maintenance Report</title>
<style>
  body { font-family: 'Segoe UI', Arial, sans-serif; padding: 40px; background: #f8fafc; }
  .container { max-width: 1200px; margin: 0 auto; background: white; padding: 40px; border-radius: 16px; box-shadow: 0 4px 20px rgba(0,0,0,0.1); }
  h1 { color: #1e40af; margin-bottom: 5px; }
  .subtitle { color: #64748b; margin-bottom: 30px; }
  .scope-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 600; margin-left: 10px; }
  .scope-page { background: #dbeafe; color: #1d4ed8; }
  .scope-all { background: #dcfce7; color: #15803d; }
  .stats { display: flex; gap: 16px; margin: 30px 0; flex-wrap: wrap; }
  .stat-card { background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%); padding: 20px; border-radius: 12px; min-width: 140px; border-left: 4px solid #3b82f6; }
  .stat-card.maintained { border-left-color: #10b981; }
  .stat-card.pending { border-left-color: #f59e0b; }
  .stat-card.issues { border-left-color: #ef4444; }
  .stat-value { font-size: 28px; font-weight: bold; color: #1e293b; }
  .stat-pct { font-size: 14px; color: #64748b; }
  .stat-label { color: #64748b; font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; }
  table { width: 100%; border-collapse: collapse; margin-top: 30px; font-size: 13px; }
  th { background: #1e3a5f; color: white; padding: 12px 10px; text-align: left; font-weight: 600; }
  td { border-bottom: 1px solid #e2e8f0; padding: 10px; }
  tr:hover { background: #f1f5f9; }
  .row-include { background: #ecfdf5; }
  .row-exclude { background: #fef2f2; }
  .row-pending { background: #fffbeb; }
  .row-issue { background: #fee2e2; border-left: 3px solid #ef4444; }
  .status-include { color: #059669; font-weight: 600; }
  .status-exclude { color: #dc2626; font-weight: 600; }
  .status-pending { color: #d97706; font-weight: 600; }
  .issue-text { color: #dc2626; font-size: 11px; }
  .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; color: #94a3b8; font-size: 11px; display: flex; justify-content: space-between; }
  .legend { display: flex; gap: 20px; margin: 20px 0; font-size: 12px; }
  .legend-item { display: flex; align-items: center; gap: 6px; }
  .legend-color { width: 16px; height: 16px; border-radius: 4px; }
  .legend-color.include { background: #ecfdf5; border: 1px solid #10b981; }
  .legend-color.exclude { background: #fef2f2; border: 1px solid #ef4444; }
  .legend-color.pending { background: #fffbeb; border: 1px solid #f59e0b; }
  .legend-color.issue { background: #fee2e2; border: 1px solid #ef4444; }
  @media print { body { background: white; } .container { box-shadow: none; } }
</style></head>
<body>
<div class="container">
  <h1>📊 ACA Hours Maintenance Report <span class="scope-badge ${scope === 'page' ? 'scope-page' : 'scope-all'}">${scope === 'page' ? 'Current Page' : 'All Records'}</span></h1>
  <p class="subtitle">
    <strong>Company:</strong> ${selectedCompany || 'All Companies'}
    ${selectedPayGroup ? `| <strong>Pay Group:</strong> ${selectedPayGroup}` : ''}
    | <strong>Generated:</strong> ${new Date().toLocaleString()}
  </p>
  <p><strong>Pay Period:</strong> ${payPeriod ? `${new Date(payPeriod.periodStartDt).toLocaleDateString()} - ${new Date(payPeriod.periodEndDt).toLocaleDateString()}` : 'N/A'}</p>

  <div class="stats">
    <div class="stat-card"><div class="stat-value">${total}</div><div class="stat-label">Total Records</div></div>
    <div class="stat-card maintained"><div class="stat-value">${maintained}</div><div class="stat-pct">${total > 0 ? Math.round((maintained/total)*100) : 0}% complete</div><div class="stat-label">Maintained</div></div>
    <div class="stat-card pending"><div class="stat-value">${needMaintenance}</div><div class="stat-pct">${total > 0 ? Math.round((needMaintenance/total)*100) : 0}% remaining</div><div class="stat-label">Need Maintenance</div></div>
    <div class="stat-card issues"><div class="stat-value">${validationFailures}</div><div class="stat-pct">${total > 0 ? Math.round((validationFailures/total)*100) : 0}% flagged</div><div class="stat-label">Validation Issues</div></div>
  </div>

  <div class="legend">
    <div class="legend-item"><div class="legend-color include"></div><span>Included</span></div>
    <div class="legend-item"><div class="legend-color exclude"></div><span>Excluded</span></div>
    <div class="legend-item"><div class="legend-color pending"></div><span>Pending</span></div>
    <div class="legend-item"><div class="legend-color issue"></div><span>Has Issues</span></div>
  </div>

  <h2>Records Detail (${records.length} records)</h2>
  <table>
    <thead><tr><th>#</th><th>EE Number</th><th>Name</th><th>Company</th><th>Type</th><th>Hours</th><th>Status</th><th>New Period End</th><th>New Hours</th><th>Issues</th></tr></thead>
    <tbody>
      ${records.map((r, idx) => {
        const issues = getRecordIssues(r);
        const hasIssue = issues.length > 0;
        const rowClass = hasIssue ? 'row-issue' : r.homIncludeExclude === 'I' ? 'row-include' : r.homIncludeExclude === 'E' ? 'row-exclude' : 'row-pending';
        const statusClass = r.homIncludeExclude === 'I' ? 'status-include' : r.homIncludeExclude === 'E' ? 'status-exclude' : 'status-pending';
        return `<tr class="${rowClass}">
          <td>${idx + 1}</td>
          <td>${r.homEmployeeNumber}</td>
          <td>${r.homNameFull}</td>
          <td>${r.homCompanyCode}</td>
          <td>${r.hotTypeDesc || '-'}</td>
          <td>${r.homHours?.toFixed(2) || '-'}</td>
          <td class="${statusClass}">${r.homIncludeExclude === 'I' ? '✓ Include' : r.homIncludeExclude === 'E' ? '✗ Exclude' : '⚠ Pending'}</td>
          <td>${r.homNewPeriodEndDate ? new Date(r.homNewPeriodEndDate).toLocaleDateString() : '-'}</td>
          <td>${r.homNewHours?.toFixed(2) || '-'}</td>
          <td class="issue-text">${issues.join(', ') || '-'}</td>
        </tr>`;
      }).join('')}
    </tbody>
  </table>
  <div class="footer">
    <span>Report generated by ACA Maintenance System</span>
    <span>Total: ${records.length} records exported</span>
  </div>
</div>
</body></html>`;

    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
  }, [selectedCompany, selectedPayGroup, payPeriod]);

  // Handle export based on selected scope
  const handleExport = useCallback((scope: 'page' | 'all') => {
    const records = scope === 'page' ? paginatedRecords : filteredRecords;
    const scopeLabel = scope === 'page' ? 'page' : 'all';

    switch (exportType) {
      case 'csv':
        exportToCSV(records, scopeLabel);
        break;
      case 'excel':
        exportToExcel(records, scopeLabel);
        break;
      case 'pdf':
        exportToPDF(records, scopeLabel);
        break;
      case 'report':
        generateReport(records, scopeLabel);
        break;
    }
    setShowExportModal(false);
  }, [exportType, paginatedRecords, filteredRecords, exportToCSV, exportToExcel, exportToPDF, generateReport]);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navigation
        onCompanyChange={setSelectedCompany}
        onMaintenanceTypeChange={setSelectedMaintenanceType}
        onPayGroupChange={setSelectedPayGroup}
        onSearchChange={setSearchQuery}
        selectedCompany={selectedCompany}
        selectedMaintenanceType={selectedMaintenanceType}
        selectedPayGroup={selectedPayGroup}
        searchQuery={searchQuery}
        payGroups={payGroups}
      />

      <main className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Stats Dashboard - Clean Card Design */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          {/* Pay Period Card */}
          <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden flex">
            <div className="w-16 bg-blue-500 flex items-center justify-center">
              <Calendar className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 p-4">
              <p className="text-lg font-bold text-gray-800">
                {payPeriod ? (
                  <>
                    {new Date(payPeriod.periodStartDt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - {new Date(payPeriod.periodEndDt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </>
                ) : (
                  'Loading...'
                )}
              </p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Pay Period</p>
            </div>
          </div>

          {/* Total Records Card */}
          <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden flex">
            <div className="w-16 bg-sky-500 flex items-center justify-center">
              <Database className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 p-4">
              <p className="text-2xl font-bold text-gray-800">{stats.total.toLocaleString()}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Total Records</p>
            </div>
          </div>

          {/* Need Maintenance Card */}
          <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden flex">
            <div className="w-16 bg-orange-500 flex items-center justify-center flex-col">
              <Filter className="w-6 h-6 text-white" />
              <p className="text-[10px] text-white font-bold mt-1">
                {stats.total > 0 ? Math.round((stats.needMaintenance / stats.total) * 100) : 0}%
              </p>
            </div>
            <div className="flex-1 p-4">
              <p className="text-2xl font-bold text-gray-800">{stats.needMaintenance.toLocaleString()}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Need Maintenance</p>
            </div>
          </div>

          {/* Validation Failures Card */}
          <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden flex">
            <div className="w-16 bg-red-500 flex items-center justify-center flex-col">
              <AlertTriangle className="w-6 h-6 text-white" />
              <p className="text-[10px] text-white font-bold mt-1">
                {stats.total > 0 ? Math.round((stats.validationFailures / stats.total) * 100) : 0}%
              </p>
            </div>
            <div className="flex-1 p-4">
              <p className="text-2xl font-bold text-gray-800">{stats.validationFailures.toLocaleString()}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider mt-1">Validation Failures</p>
            </div>
          </div>

          {/* Maintained Card */}
          <div className="bg-white rounded-xl shadow-md hover:shadow-lg transition-all duration-300 overflow-hidden flex">
            <div className="w-16 bg-emerald-500 flex items-center justify-center flex-col">
              <FileCheck className="w-6 h-6 text-white" />
              <p className="text-[10px] text-white font-bold mt-1">
                {stats.total > 0 ? Math.round((stats.maintained / stats.total) * 100) : 0}%
              </p>
            </div>
            <div className="flex-1 p-4">
              <p className="text-2xl font-bold text-gray-800">{stats.maintained.toLocaleString()}</p>
              <p className="text-xs text-gray-500 uppercase tracking-wider">Maintained</p>
              <p className="text-[10px] text-gray-400 mt-0.5">
                <span className="text-emerald-600">✓ {stats.included} included</span>
                <span className="mx-1">|</span>
                <span className="text-red-500">✗ {stats.excluded} excluded</span>
              </p>
            </div>
          </div>
        </div>

        {/* Export & Actions Bar */}
        <div className="flex items-center justify-between mb-4 bg-white rounded-xl shadow-sm px-4 py-3">
          <div className="text-sm text-gray-500">
            Showing <span className="font-semibold text-gray-700">{paginatedRecords.length}</span> of <span className="font-semibold text-gray-700">{filteredRecords.length}</span> records
            {selectedCompany && <span> for <span className="font-semibold text-blue-600">{selectedCompany}</span></span>}
            {selectedPayGroup && <span> • <span className="font-semibold text-blue-600">{selectedPayGroup}</span></span>}
            <span className="ml-2 text-gray-400">(Page {currentPage})</span>
          </div>
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(!showExportMenu)}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-lg shadow-sm hover:from-blue-600 hover:to-blue-700 transition-all"
            >
              <Download className="w-4 h-4" />
              <span className="text-sm font-medium">Export</span>
            </button>
            {showExportMenu && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-20">
                <div className="px-4 py-2 border-b border-gray-100">
                  <p className="text-xs text-gray-400 uppercase tracking-wider">Select Export Format</p>
                </div>
                <button onClick={() => openExportModal('csv')} className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-gray-50 transition-colors">
                  <FileText className="w-4 h-4 text-green-600" />
                  <div className="text-left">
                    <span className="text-sm text-gray-700 block">Export to CSV</span>
                    <span className="text-[10px] text-gray-400">Plain text format</span>
                  </div>
                </button>
                <button onClick={() => openExportModal('excel')} className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-gray-50 transition-colors">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                  <div className="text-left">
                    <span className="text-sm text-gray-700 block">Export to Excel (.xlsx)</span>
                    <span className="text-[10px] text-gray-400">Color-coded spreadsheet</span>
                  </div>
                </button>
                <button onClick={() => openExportModal('pdf')} className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-gray-50 transition-colors">
                  <FileDown className="w-4 h-4 text-red-600" />
                  <div className="text-left">
                    <span className="text-sm text-gray-700 block">Export to PDF</span>
                    <span className="text-[10px] text-gray-400">Printable document</span>
                  </div>
                </button>
                <hr className="my-2 border-gray-100" />
                <button onClick={() => openExportModal('report')} className="w-full flex items-center space-x-3 px-4 py-2.5 hover:bg-gray-50 transition-colors">
                  <FileCheck className="w-4 h-4 text-blue-600" />
                  <div className="text-left">
                    <span className="text-sm text-gray-700 block">Generate Report</span>
                    <span className="text-[10px] text-gray-400">Interactive HTML report</span>
                  </div>
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Export Scope Modal */}
        {showExportModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 px-6 py-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white flex items-center space-x-2">
                  <Download className="w-5 h-5" />
                  <span>Export {exportType.toUpperCase()}</span>
                </h3>
                <button onClick={() => setShowExportModal(false)} className="text-white/80 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="p-6">
                <p className="text-gray-600 mb-4">Select which records to export:</p>
                <div className="space-y-3">
                  <button
                    onClick={() => handleExport('page')}
                    className="w-full flex items-center justify-between p-4 border-2 border-gray-200 rounded-xl hover:border-blue-500 hover:bg-blue-50 transition-all group"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center group-hover:bg-blue-200">
                        <Filter className="w-5 h-5 text-blue-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-800">Current Page</p>
                        <p className="text-sm text-gray-500">Export {paginatedRecords.length} records displayed on screen</p>
                      </div>
                    </div>
                    <span className="text-2xl font-bold text-blue-600">{paginatedRecords.length}</span>
                  </button>
                  <button
                    onClick={() => handleExport('all')}
                    className="w-full flex items-center justify-between p-4 border-2 border-gray-200 rounded-xl hover:border-emerald-500 hover:bg-emerald-50 transition-all group"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center group-hover:bg-emerald-200">
                        <Database className="w-5 h-5 text-emerald-600" />
                      </div>
                      <div className="text-left">
                        <p className="font-semibold text-gray-800">All Filtered Records</p>
                        <p className="text-sm text-gray-500">Export all {filteredRecords.length} matching records</p>
                      </div>
                    </div>
                    <span className="text-2xl font-bold text-emerald-600">{filteredRecords.length}</span>
                  </button>
                </div>
              </div>
              <div className="bg-gray-50 px-6 py-3 flex justify-end">
                <button onClick={() => setShowExportModal(false)} className="px-4 py-2 text-gray-600 hover:text-gray-800">
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl shadow-md animate-fade-in">
            <div className="flex items-center space-x-3">
              <AlertCircle className="w-6 h-6 text-red-600" />
              <p className="text-red-700 font-medium">{error}</p>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-16 bg-white rounded-2xl shadow-lg">
            <Loader2 className="w-16 h-16 text-primary-600 animate-spin" />
            <p className="mt-4 text-gray-600 font-medium">Loading maintenance records...</p>
          </div>
        )}

        {/* Data Table */}
        {!loading && paginatedRecords.length > 0 && (
          <div className="animate-fade-in">
            <MaintenanceTable
              key={`table-${selectedCompany}-${selectedPayGroup}-${selectedMaintenanceType}-${currentPage}-${searchQuery}`}
              records={paginatedRecords}
              onUpdate={handleUpdate}
              onBulkUpdate={handleBulkUpdate}
              currentPage={currentPage}
              totalPages={totalPages}
              pageSize={pageSize}
              totalRecords={totalRecords}
              onPageChange={handlePageChange}
              onPageSizeChange={handlePageSizeChange}
              onSort={handleSort}
              sortColumn={sortColumn}
              sortDirection={sortDirection}
            />
          </div>
        )}

        {/* No Records */}
        {!loading && paginatedRecords.length === 0 && !error && (
          <div className="bg-white rounded-2xl shadow-lg text-center py-16 animate-fade-in">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No Records Found</h3>
            <p className="text-gray-500">
              {selectedCompany
                ? `No maintenance records found for company ${selectedCompany}.`
                : 'Select a company to filter records or view all records.'}
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
