import { useState, useEffect } from 'react';
import {
  ChevronUp,
  ChevronDown,
  Edit2,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ArrowUpDown,
  User,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Square,
  CheckSquare,
  MinusSquare
} from 'lucide-react';
import type { MaintenanceRecord, MaintenanceUpdate } from '../types';
import EditRecordModal from './EditRecordModal';

interface MaintenanceTableProps {
  records: MaintenanceRecord[];
  onUpdate: (update: MaintenanceUpdate) => Promise<void>;
  onBulkUpdate?: (records: MaintenanceRecord[], action: 'I' | 'E') => Promise<void>;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalRecords: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
  onSort: (column: string) => void;
  sortColumn: string;
  sortDirection: 'ASC' | 'DESC';
}

const MaintenanceTable: React.FC<MaintenanceTableProps> = ({
  records,
  onUpdate,
  onBulkUpdate,
  currentPage,
  totalPages,
  pageSize,
  totalRecords,
  onPageChange,
  onPageSizeChange,
  onSort,
  sortColumn,
  sortDirection,
}) => {
  const [editingRecord, setEditingRecord] = useState<MaintenanceRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedRecords, setSelectedRecords] = useState<Set<string>>(new Set());
  const [bulkProcessing, setBulkProcessing] = useState(false);

  // Clear selection when records change (page change, filter change)
  useEffect(() => {
    setSelectedRecords(new Set());
  }, [records]);

  // Create a unique key combining multiple fields to ensure uniqueness
  const getRecordKey = (record: MaintenanceRecord) =>
    `${record.homGenNumber}-${record.homInsertRunID}-${record.homPeriodEndDate}-${record.homDocumentNumber}`;

  const toggleRecordSelection = (record: MaintenanceRecord) => {
    const key = getRecordKey(record);
    const newSelection = new Set(selectedRecords);
    if (newSelection.has(key)) {
      newSelection.delete(key);
    } else {
      newSelection.add(key);
    }
    setSelectedRecords(newSelection);
  };

  const toggleSelectAll = () => {
    if (selectedRecords.size === records.length) {
      setSelectedRecords(new Set());
    } else {
      setSelectedRecords(new Set(records.map(r => getRecordKey(r))));
    }
  };

  const getSelectedRecords = (): MaintenanceRecord[] => {
    return records.filter(r => selectedRecords.has(getRecordKey(r)));
  };

  const handleBulkAction = async (action: 'I' | 'E') => {
    if (!onBulkUpdate || selectedRecords.size === 0) return;
    const selected = getSelectedRecords();
    if (selected.length === 0) return;

    setBulkProcessing(true);
    try {
      await onBulkUpdate(selected, action);
      setSelectedRecords(new Set());
    } finally {
      setBulkProcessing(false);
    }
  };

  // Count selected records with validation issues
  const getSelectedWithIssuesCount = (): number => {
    return getSelectedRecords().filter(r => hasAnyValidation(r)).length;
  };

  const handleEdit = (record: MaintenanceRecord) => {
    setEditingRecord(record);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingRecord(null);
  };

  const handleSaveFromModal = async (update: MaintenanceUpdate) => {
    await onUpdate(update);
    handleCloseModal();
  };

  const SortIcon = ({ column }: { column: string }) => {
    if (sortColumn !== column) return <ArrowUpDown className="w-3.5 h-3.5 opacity-40" />;
    return sortDirection === 'ASC' ?
      <ChevronUp className="w-4 h-4 text-blue-500" /> :
      <ChevronDown className="w-4 h-4 text-blue-500" />;
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' });
  };

  const formatNumber = (num: number | null, decimals: number = 2) => {
    if (num === null || num === undefined) return '-';
    return num.toFixed(decimals);
  };

  const formatCurrency = (num: number | null) => {
    if (num === null || num === undefined) return '-';
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(num);
  };

  // Validation check helpers
  const isPeriodEndSaturday = (record: MaintenanceRecord): boolean => {
    if (!record.homNewPeriodEndDate) return false;
    const date = new Date(record.homNewPeriodEndDate);
    return date.getDay() !== 6; // 6 = Saturday, so NOT Saturday = issue
  };

  const isNegativePayRate = (record: MaintenanceRecord): boolean => {
    return (record.homNewPayRate !== null && record.homNewPayRate < 0);
  };

  const isNegativeGrossPay = (record: MaintenanceRecord): boolean => {
    return (record.homNewGrossPay !== null && record.homNewGrossPay < 0);
  };

  const isNegativeHours = (record: MaintenanceRecord): boolean => {
    return (record.homNewHours !== null && record.homNewHours < 0);
  };

  const hasAnyValidation = (record: MaintenanceRecord): boolean => {
    return isPeriodEndSaturday(record) || isNegativePayRate(record) || isNegativeGrossPay(record) || isNegativeHours(record);
  };

  return (
    <>
      {/* Edit Modal */}
      <EditRecordModal
        record={editingRecord}
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        onSave={handleSaveFromModal}
      />

      <div className="space-y-4">
        {/* Bulk Actions Bar */}
        {selectedRecords.size > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 animate-fade-in">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2">
                  <div className="bg-blue-600 text-white text-lg font-bold px-3 py-1 rounded-lg">
                    {getSelectedRecords().length}
                  </div>
                  <span className="text-blue-800 font-semibold">record{getSelectedRecords().length !== 1 ? 's' : ''} selected</span>
                </div>
                {getSelectedWithIssuesCount() > 0 && (
                  <div className="flex items-center space-x-1 text-amber-700 bg-amber-100 px-2 py-1 rounded-lg">
                    <AlertTriangle className="w-4 h-4" />
                    <span className="text-sm font-medium">{getSelectedWithIssuesCount()} with validation issues</span>
                  </div>
                )}
                <button onClick={() => setSelectedRecords(new Set())} className="text-sm text-blue-600 hover:text-blue-800 underline">
                  Clear selection
                </button>
              </div>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => handleBulkAction('I')}
                  disabled={bulkProcessing}
                  className="flex items-center space-x-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-wait"
                >
                  {bulkProcessing ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  <span>Bulk Include ({getSelectedRecords().length})</span>
                </button>
                <button
                  onClick={() => handleBulkAction('E')}
                  disabled={bulkProcessing}
                  className="flex items-center space-x-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-wait"
                >
                  {bulkProcessing ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <XCircle className="w-4 h-4" />
                  )}
                  <span>Bulk Exclude ({getSelectedRecords().length})</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Table Container */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-gradient-to-r from-slate-800 to-slate-700">
                <th className="px-3 py-4 text-center" onClick={(e) => { e.stopPropagation(); toggleSelectAll(); }}>
                  <button className="p-1 hover:bg-slate-600 rounded transition-colors">
                    {selectedRecords.size === 0 ? (
                      <Square className="w-5 h-5 text-white" />
                    ) : selectedRecords.size === records.length ? (
                      <CheckSquare className="w-5 h-5 text-blue-400" />
                    ) : (
                      <MinusSquare className="w-5 h-5 text-blue-400" />
                    )}
                  </button>
                </th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">
                  Actions
                </th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider cursor-pointer hover:bg-slate-600 transition-colors" onClick={() => onSort('homEmployeeNumber')}>
                  <div className="flex items-center space-x-1">
                    <span>EE #</span>
                    <SortIcon column="homEmployeeNumber" />
                  </div>
                </th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider cursor-pointer hover:bg-slate-600 transition-colors" onClick={() => onSort('homNameFull')}>
                  <div className="flex items-center space-x-1">
                    <span>Employee Name</span>
                    <SortIcon column="homNameFull" />
                  </div>
                </th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider cursor-pointer hover:bg-slate-600 transition-colors" onClick={() => onSort('homCompanyCode')}>
                  <div className="flex items-center space-x-1">
                    <span>Company</span>
                    <SortIcon column="homCompanyCode" />
                  </div>
                </th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider cursor-pointer hover:bg-slate-600 transition-colors" onClick={() => onSort('homPayDate')}>
                  <div className="flex items-center space-x-1">
                    <span>Pay Date</span>
                    <SortIcon column="homPayDate" />
                  </div>
                </th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Type</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Period End</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Hours</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Status</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">New Period</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Prev Hrs</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">New Hrs</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Prev Pay</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">New Pay</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Rate</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">Prev Gross</th>
                <th className="px-4 py-4 text-left text-xs font-bold text-white uppercase tracking-wider">New Gross</th>
              </tr>
            </thead>
          <tbody className="divide-y divide-gray-100">
            {records.map((record, index) => {
              const isTerminated = record.EecEmplStatus === 'T';
              const needsMaintenance = !record.homIncludeExclude || record.homIncludeExclude === 'A';
              const hasValidation = hasAnyValidation(record);
              const isSelected = selectedRecords.has(getRecordKey(record));

              return (
                <tr
                  key={`${getRecordKey(record)}-${index}`}
                  className={`
                    transition-all duration-150 hover:bg-blue-50/50 cursor-pointer
                    ${isSelected ? 'bg-blue-100/70 ring-1 ring-blue-300' : hasValidation ? 'bg-red-50/80 border-l-4 border-l-red-500' : isTerminated ? 'bg-red-50/70' : needsMaintenance ? 'bg-amber-50/50' : index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}
                  `}
                  onClick={() => handleEdit(record)}
                >
                  <td className="px-3 py-3 whitespace-nowrap text-center" onClick={(e) => { e.stopPropagation(); toggleRecordSelection(record); }}>
                    <button className="p-1 hover:bg-gray-100 rounded transition-colors">
                      {isSelected ? (
                        <CheckSquare className="w-5 h-5 text-blue-600" />
                      ) : (
                        <Square className="w-5 h-5 text-gray-400" />
                      )}
                    </button>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                    <button onClick={() => handleEdit(record)} className="p-1.5 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors">
                      <Edit2 className="w-4 h-4 text-blue-600" />
                    </button>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-mono text-sm font-semibold text-gray-800">{record.homEmployeeNumber}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <div className="p-1.5 bg-gray-100 rounded-full">
                        <User className="w-3.5 h-3.5 text-gray-500" />
                      </div>
                      <div>
                        <span className="text-sm font-medium text-gray-900">{record.homNameFull}</span>
                        {isTerminated && (
                          <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-red-100 text-red-700">
                            <AlertTriangle className="w-3 h-3 mr-0.5" />
                            Term
                          </span>
                        )}
                        {hasValidation && (
                          <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-red-500 text-white">
                            <AlertTriangle className="w-3 h-3 mr-0.5" />
                            Issue
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700">
                      {record.homCompanyCode}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{formatDate(record.homPayDate)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="text-xs font-medium text-gray-500">{record.hotTypeDesc}</span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{formatDate(record.homPeriodEndDate)}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`font-mono text-sm ${isNegativeHours(record) ? 'text-red-600 font-bold bg-red-100 px-2 py-0.5 rounded' : 'text-gray-800'}`}>
                      {formatNumber(record.homHours)}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${
                      record.homIncludeExclude === 'I' ? 'bg-green-100 text-green-700' :
                      record.homIncludeExclude === 'E' ? 'bg-red-100 text-red-700' :
                      'bg-amber-100 text-amber-700'
                    }`}>
                      {record.homIncludeExclude === 'I' ? '✓ Include' : record.homIncludeExclude === 'E' ? '✗ Exclude' : '⚠ Pending'}
                    </span>
                  </td>
                  <td className={`px-4 py-3 whitespace-nowrap text-sm ${isPeriodEndSaturday(record) ? 'bg-red-100' : ''}`}>
                    <span className={isPeriodEndSaturday(record) ? 'text-red-600 font-bold' : 'text-gray-600'}>
                      {formatDate(record.homNewPeriodEndDate)}
                      {isPeriodEndSaturday(record) && <span className="ml-1 text-[10px]">⚠ Not Sat</span>}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap font-mono text-sm text-gray-600">{formatNumber(record.apyHoursWorked)}</td>
                  <td className={`px-4 py-3 whitespace-nowrap font-mono text-sm ${isNegativeHours(record) ? 'bg-red-100' : ''}`}>
                    <span className={isNegativeHours(record) ? 'text-red-600 font-bold' : 'text-gray-800'}>
                      {formatNumber(record.homNewHours)}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{formatDate(record.apyPayDate)}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600">{formatDate(record.homNewPayDate)}</td>
                  <td className={`px-4 py-3 whitespace-nowrap font-mono text-sm ${isNegativePayRate(record) ? 'bg-red-100' : ''}`}>
                    <span className={isNegativePayRate(record) ? 'text-red-600 font-bold' : 'text-gray-800'}>
                      {formatNumber(record.homNewPayRate)}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap font-mono text-sm text-gray-600">{formatCurrency(record.apyGrossPay)}</td>
                  <td className={`px-4 py-3 whitespace-nowrap font-mono text-sm font-medium ${isNegativeGrossPay(record) ? 'bg-red-100' : ''}`}>
                    <span className={isNegativeGrossPay(record) ? 'text-red-600 font-bold' : 'text-gray-800'}>
                      {formatCurrency(record.homNewGrossPay)}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row items-center justify-between bg-white px-6 py-4 rounded-2xl shadow-lg border border-gray-100 gap-4">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm">
            <span className="text-gray-500">Showing</span>
            <span className="px-2 py-1 bg-slate-100 rounded-lg font-semibold text-slate-700">
              {totalRecords > 0 ? (currentPage - 1) * pageSize + 1 : 0}
            </span>
            <span className="text-gray-500">to</span>
            <span className="px-2 py-1 bg-slate-100 rounded-lg font-semibold text-slate-700">
              {Math.min(currentPage * pageSize, totalRecords)}
            </span>
            <span className="text-gray-500">of</span>
            <span className="px-2 py-1 bg-blue-100 rounded-lg font-bold text-blue-700">
              {totalRecords.toLocaleString()}
            </span>
            <span className="text-gray-500">records</span>
          </div>
          <div className="h-6 w-px bg-gray-200"></div>
          <div className="flex items-center space-x-2">
            <label htmlFor="pageSize" className="text-sm text-gray-500">
              Per page:
            </label>
            <select
              id="pageSize"
              value={pageSize}
              onChange={(e) => onPageSizeChange(parseInt(e.target.value))}
              className="px-3 py-1.5 text-sm font-medium border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
            >
              <option value="10">10</option>
              <option value="25">25</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="150">150</option>
              <option value="200">200</option>
            </select>
          </div>
        </div>

        <div className="flex items-center space-x-1">
          <button
            onClick={() => onPageChange(1)}
            disabled={currentPage === 1}
            className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
            title="First page"
          >
            <ChevronsLeft className="w-5 h-5 text-slate-600" />
          </button>
          <button
            onClick={() => onPageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
            title="Previous page"
          >
            <ChevronLeft className="w-5 h-5 text-slate-600" />
          </button>

          <div className="flex items-center space-x-1 px-2">
            {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
              let pageNum;
              if (totalPages <= 5) {
                pageNum = i + 1;
              } else if (currentPage <= 3) {
                pageNum = i + 1;
              } else if (currentPage >= totalPages - 2) {
                pageNum = totalPages - 4 + i;
              } else {
                pageNum = currentPage - 2 + i;
              }

              return (
                <button
                  key={pageNum}
                  onClick={() => onPageChange(pageNum)}
                  className={`min-w-[36px] h-9 rounded-lg font-medium transition-all duration-150 ${
                    currentPage === pageNum
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                      : 'hover:bg-slate-100 text-slate-600'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => onPageChange(currentPage + 1)}
            disabled={currentPage === totalPages || totalPages === 0}
            className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
            title="Next page"
          >
            <ChevronRight className="w-5 h-5 text-slate-600" />
          </button>
          <button
            onClick={() => onPageChange(totalPages)}
            disabled={currentPage === totalPages || totalPages === 0}
            className="p-2 rounded-lg hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-150"
            title="Last page"
          >
            <ChevronsRight className="w-5 h-5 text-slate-600" />
          </button>
        </div>
      </div>
      </div>
    </>
  );
};

export default MaintenanceTable;
