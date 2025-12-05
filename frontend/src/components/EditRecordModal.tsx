import { useState, useEffect, useMemo } from 'react';
import { X, Save, Calendar, DollarSign, Clock, AlertTriangle, CheckCircle, User, Building2, Hash, FileText, ArrowRight } from 'lucide-react';
import type { MaintenanceRecord, MaintenanceUpdate } from '../types';

interface EditRecordModalProps {
  record: MaintenanceRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (update: MaintenanceUpdate) => Promise<void>;
}

const EditRecordModal: React.FC<EditRecordModalProps> = ({ record, isOpen, onClose, onSave }) => {
  const [formData, setFormData] = useState<Partial<MaintenanceUpdate>>({});
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (record) {
      setFormData({
        homGenNumber: record.homGenNumber,
        homInsertRunID: record.homInsertRunID,
        homPeriodEndDate: record.homPeriodEndDate,
        homIncludeExclude: record.homIncludeExclude || 'I',
        homNewPeriodEndDate: record.homNewPeriodEndDate || record.homPeriodEndDate || '',
        homNewHours: record.homNewHours ?? record.homHours ?? undefined,
        homNewPayDate: record.homNewPayDate || record.homPayDate || '',
        homNewPayRate: record.homNewPayRate ?? undefined,
        homNewGrossPay: record.homNewGrossPay ?? record.apyGrossPay ?? undefined,
      });
      setErrors({});
    }
  }, [record]);

  const formatDateForInput = (dateString: string | null | undefined): string => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  const formatDateDisplay = (dateString: string | null | undefined): string => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const isSaturday = (dateString: string): boolean => {
    if (!dateString) return true;
    const date = new Date(dateString);
    return date.getDay() === 6;
  };

  // Validation issues for this record
  const validationIssues = useMemo(() => {
    if (!record) return [];
    const issues: { field: string; message: string; severity: 'error' | 'warning' }[] = [];

    const checkDate = formData.homNewPeriodEndDate || record.homNewPeriodEndDate;
    if (checkDate && !isSaturday(checkDate)) {
      issues.push({ field: 'Period End Date', message: 'Must be a Saturday', severity: 'error' });
    }
    if ((formData.homNewPayRate !== undefined && formData.homNewPayRate < 0) ||
        (record.homNewPayRate !== null && record.homNewPayRate < 0)) {
      issues.push({ field: 'Pay Rate', message: 'Negative value', severity: 'error' });
    }
    if ((formData.homNewGrossPay !== undefined && formData.homNewGrossPay < 0) ||
        (record.homNewGrossPay !== null && record.homNewGrossPay < 0)) {
      issues.push({ field: 'Gross Pay', message: 'Negative value', severity: 'error' });
    }
    if ((formData.homNewHours !== undefined && formData.homNewHours < 0) ||
        (record.homNewHours !== null && record.homNewHours < 0)) {
      issues.push({ field: 'Hours', message: 'Negative value', severity: 'warning' });
    }
    return issues;
  }, [record, formData]);

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (formData.homNewPeriodEndDate && !isSaturday(formData.homNewPeriodEndDate)) {
      newErrors.homNewPeriodEndDate = 'Period End Date must be a Saturday';
    }
    if (formData.homNewPayRate !== undefined && formData.homNewPayRate < 0) {
      newErrors.homNewPayRate = 'Pay Rate cannot be negative';
    }
    if (formData.homNewGrossPay !== undefined && formData.homNewGrossPay < 0) {
      newErrors.homNewGrossPay = 'Gross Pay cannot be negative';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) return;

    setSaving(true);
    try {
      await onSave(formData as MaintenanceUpdate);
      onClose();
    } catch (err) {
      console.error('Error saving record:', err);
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen || !record) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" onClick={onClose} />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-3xl transform transition-all max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-t-2xl px-6 py-4 sticky top-0 z-10">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-bold text-white">Edit Maintenance Record</h2>
                <p className="text-blue-100 text-sm mt-0.5">
                  {record.homNameFull} • {record.homEmployeeNumber} • {record.homCompanyCode}
                </p>
              </div>
              <button onClick={onClose} className="p-2 hover:bg-white/20 rounded-lg transition-colors">
                <X className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Validation Summary */}
            {validationIssues.length > 0 && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertTriangle className="w-5 h-5 text-red-500" />
                  <h4 className="text-sm font-bold text-red-700">Validation Issues ({validationIssues.length})</h4>
                </div>
                <div className="space-y-1">
                  {validationIssues.map((issue, idx) => (
                    <div key={idx} className="flex items-center text-sm">
                      <span className={`w-2 h-2 rounded-full mr-2 ${issue.severity === 'error' ? 'bg-red-500' : 'bg-amber-500'}`}></span>
                      <span className="font-medium text-gray-700">{issue.field}:</span>
                      <span className="ml-1 text-gray-600">{issue.message}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Employee Info Card */}
            <div className="bg-slate-50 rounded-xl p-4">
              <div className="grid grid-cols-4 gap-4 text-sm">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase">Employee</p>
                    <p className="font-semibold text-slate-700">{record.homNameFull}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Hash className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase">EE Number</p>
                    <p className="font-semibold text-slate-700">{record.homEmployeeNumber}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Building2 className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase">Company</p>
                    <p className="font-semibold text-slate-700">{record.homCompanyCode}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-slate-400" />
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase">Type</p>
                    <p className="font-semibold text-slate-700">{record.hotTypeDesc || '-'}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Status Selection */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</label>
              <div className="flex space-x-3">
                <label className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl border-2 cursor-pointer transition-all ${
                  formData.homIncludeExclude === 'I'
                    ? 'border-emerald-500 bg-emerald-50 text-emerald-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}>
                  <input type="radio" name="status" value="I" checked={formData.homIncludeExclude === 'I'}
                    onChange={(e) => setFormData({ ...formData, homIncludeExclude: e.target.value })} className="sr-only" />
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-semibold">Include</span>
                </label>
                <label className={`flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl border-2 cursor-pointer transition-all ${
                  formData.homIncludeExclude === 'E'
                    ? 'border-red-500 bg-red-50 text-red-700'
                    : 'border-gray-200 hover:border-gray-300 text-gray-600'
                }`}>
                  <input type="radio" name="status" value="E" checked={formData.homIncludeExclude === 'E'}
                    onChange={(e) => setFormData({ ...formData, homIncludeExclude: e.target.value })} className="sr-only" />
                  <X className="w-5 h-5" />
                  <span className="font-semibold">Exclude</span>
                </label>
              </div>
            </div>

            {/* Data Comparison Table */}
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <table className="w-full text-sm">
                <thead className="bg-slate-100">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-xs font-bold text-slate-600 uppercase">Field</th>
                    <th className="px-4 py-2.5 text-left text-xs font-bold text-slate-600 uppercase">Original</th>
                    <th className="px-4 py-2.5 text-center text-xs font-bold text-slate-400"></th>
                    <th className="px-4 py-2.5 text-left text-xs font-bold text-blue-600 uppercase">New Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {/* Period End Date */}
                  <tr className={errors.homNewPeriodEndDate ? 'bg-red-50' : ''}>
                    <td className="px-4 py-3 font-medium text-gray-700">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-blue-500" />
                        <span>Period End Date</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{formatDateDisplay(record.homPeriodEndDate)}</td>
                    <td className="px-4 py-3 text-center"><ArrowRight className="w-4 h-4 text-gray-300 mx-auto" /></td>
                    <td className="px-4 py-3">
                      <input type="date" value={formatDateForInput(formData.homNewPeriodEndDate)}
                        onChange={(e) => setFormData({ ...formData, homNewPeriodEndDate: e.target.value })}
                        className={`w-full px-3 py-2 border rounded-lg text-sm ${errors.homNewPeriodEndDate ? 'border-red-300 bg-red-50' : 'border-gray-200'}`} />
                      {errors.homNewPeriodEndDate && <p className="text-red-500 text-xs mt-1">{errors.homNewPeriodEndDate}</p>}
                    </td>
                  </tr>
                  {/* Pay Date */}
                  <tr>
                    <td className="px-4 py-3 font-medium text-gray-700">
                      <div className="flex items-center space-x-2">
                        <Calendar className="w-4 h-4 text-blue-500" />
                        <span>Pay Date</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{formatDateDisplay(record.homPayDate)}</td>
                    <td className="px-4 py-3 text-center"><ArrowRight className="w-4 h-4 text-gray-300 mx-auto" /></td>
                    <td className="px-4 py-3">
                      <input type="date" value={formatDateForInput(formData.homNewPayDate)}
                        onChange={(e) => setFormData({ ...formData, homNewPayDate: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm" />
                    </td>
                  </tr>
                  {/* Hours */}
                  <tr>
                    <td className="px-4 py-3 font-medium text-gray-700">
                      <div className="flex items-center space-x-2">
                        <Clock className="w-4 h-4 text-amber-500" />
                        <span>Hours</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 font-mono">{record.homHours?.toFixed(2) ?? '-'}</td>
                    <td className="px-4 py-3 text-center"><ArrowRight className="w-4 h-4 text-gray-300 mx-auto" /></td>
                    <td className="px-4 py-3">
                      <input type="number" step="0.01" value={formData.homNewHours ?? ''} placeholder="0.00"
                        onChange={(e) => setFormData({ ...formData, homNewHours: e.target.value ? parseFloat(e.target.value) : undefined })}
                        className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm font-mono" />
                    </td>
                  </tr>
                  {/* Pay Rate */}
                  <tr className={errors.homNewPayRate ? 'bg-red-50' : ''}>
                    <td className="px-4 py-3 font-medium text-gray-700">
                      <div className="flex items-center space-x-2">
                        <DollarSign className="w-4 h-4 text-green-500" />
                        <span>Pay Rate</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 font-mono">-</td>
                    <td className="px-4 py-3 text-center"><ArrowRight className="w-4 h-4 text-gray-300 mx-auto" /></td>
                    <td className="px-4 py-3">
                      <input type="number" step="0.01" value={formData.homNewPayRate ?? ''} placeholder="0.00"
                        onChange={(e) => setFormData({ ...formData, homNewPayRate: e.target.value ? parseFloat(e.target.value) : undefined })}
                        className={`w-full px-3 py-2 border rounded-lg text-sm font-mono ${errors.homNewPayRate ? 'border-red-300 bg-red-50' : 'border-gray-200'}`} />
                      {errors.homNewPayRate && <p className="text-red-500 text-xs mt-1">{errors.homNewPayRate}</p>}
                    </td>
                  </tr>
                  {/* Gross Pay */}
                  <tr className={errors.homNewGrossPay ? 'bg-red-50' : ''}>
                    <td className="px-4 py-3 font-medium text-gray-700">
                      <div className="flex items-center space-x-2">
                        <DollarSign className="w-4 h-4 text-green-500" />
                        <span>Gross Pay</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-gray-600 font-mono">${record.apyGrossPay?.toFixed(2) ?? '-'}</td>
                    <td className="px-4 py-3 text-center"><ArrowRight className="w-4 h-4 text-gray-300 mx-auto" /></td>
                    <td className="px-4 py-3">
                      <input type="number" step="0.01" value={formData.homNewGrossPay ?? ''} placeholder="0.00"
                        onChange={(e) => setFormData({ ...formData, homNewGrossPay: e.target.value ? parseFloat(e.target.value) : undefined })}
                        className={`w-full px-3 py-2 border rounded-lg text-sm font-mono ${errors.homNewGrossPay ? 'border-red-300 bg-red-50' : 'border-gray-200'}`} />
                      {errors.homNewGrossPay && <p className="text-red-500 text-xs mt-1">{errors.homNewGrossPay}</p>}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-gray-50 rounded-b-2xl px-6 py-4 flex items-center justify-end space-x-3 sticky bottom-0">
            <button onClick={onClose} className="px-6 py-2.5 text-gray-600 font-medium hover:bg-gray-200 rounded-xl transition-colors">
              Cancel
            </button>
            <button onClick={handleSave} disabled={saving}
              className="px-6 py-2.5 bg-blue-600 text-white font-medium rounded-xl hover:bg-blue-700 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2">
              {saving ? (
                <><div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /><span>Saving...</span></>
              ) : (
                <><Save className="w-4 h-4" /><span>Save Changes</span></>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditRecordModal;

