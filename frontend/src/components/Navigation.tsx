import { useState, useEffect, useRef } from 'react';
import { ChevronDown, Building2, ClipboardList, AlertCircle, CheckCircle, ListChecks, X, Search } from 'lucide-react';
import type { Company, MaintenanceType } from '../types';
import { maintenanceApi } from '../services/api';

interface NavigationProps {
  onCompanyChange: (company: string) => void;
  onMaintenanceTypeChange: (type: MaintenanceType) => void;
  onPayGroupChange: (payGroup: string) => void;
  onSearchChange: (search: string) => void;
  selectedCompany: string;
  selectedMaintenanceType: MaintenanceType;
  selectedPayGroup: string;
  searchQuery: string;
  payGroups: string[];
}

const Navigation: React.FC<NavigationProps> = ({
  onCompanyChange,
  onMaintenanceTypeChange,
  onPayGroupChange,
  onSearchChange,
  selectedCompany,
  selectedMaintenanceType,
  selectedPayGroup,
  searchQuery,
  payGroups,
}) => {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [isCompanyDropdownOpen, setIsCompanyDropdownOpen] = useState(false);
  const [isMaintenanceDropdownOpen, setIsMaintenanceDropdownOpen] = useState(false);
  const [isPayGroupDropdownOpen, setIsPayGroupDropdownOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const companyDropdownRef = useRef<HTMLDivElement>(null);
  const maintenanceDropdownRef = useRef<HTMLDivElement>(null);
  const payGroupDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadCompanies();
  }, []);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (companyDropdownRef.current && !companyDropdownRef.current.contains(event.target as Node)) {
        setIsCompanyDropdownOpen(false);
      }
      if (maintenanceDropdownRef.current && !maintenanceDropdownRef.current.contains(event.target as Node)) {
        setIsMaintenanceDropdownOpen(false);
      }
      if (payGroupDropdownRef.current && !payGroupDropdownRef.current.contains(event.target as Node)) {
        setIsPayGroupDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const loadCompanies = async () => {
    try {
      const data = await maintenanceApi.getCompanies();
      setCompanies(data);
    } catch (error) {
      console.error('Error loading companies:', error);
    }
  };

  const maintenanceTypes = [
    { value: 'all' as MaintenanceType, label: 'All Records', icon: ListChecks, color: 'text-blue-600', bgColor: 'bg-blue-100' },
    { value: 'need' as MaintenanceType, label: 'Need Maintenance', icon: AlertCircle, color: 'text-amber-600', bgColor: 'bg-amber-100' },
    { value: 'maintained' as MaintenanceType, label: 'Maintained', icon: CheckCircle, color: 'text-green-600', bgColor: 'bg-green-100' },
    { value: 'validation' as MaintenanceType, label: 'Validation Failures', icon: ClipboardList, color: 'text-red-600', bgColor: 'bg-red-100' },
  ];

  const selectedMaintenanceTypeData = maintenanceTypes.find(t => t.value === selectedMaintenanceType);

  const filteredCompanies = companies.filter(c =>
    c.homCompanyCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <nav className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 shadow-2xl border-b border-slate-700">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center space-x-8">
            {/* Logo/Title */}
            <div className="flex-shrink-0 flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <Building2 className="w-8 h-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">ACA Maintenance</h1>
                <p className="text-xs text-slate-400">Hours & Records Management</p>
              </div>
            </div>

            {/* Divider */}
            <div className="h-10 w-px bg-slate-700"></div>

            {/* Company Dropdown */}
            <div className="relative" ref={companyDropdownRef}>
              <button
                onClick={() => {
                  setIsCompanyDropdownOpen(!isCompanyDropdownOpen);
                  setIsMaintenanceDropdownOpen(false);
                  setIsPayGroupDropdownOpen(false);
                }}
                className="flex items-center space-x-3 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white transition-all duration-200 min-w-[180px]"
              >
                <div className="p-1.5 bg-blue-500/20 rounded-lg">
                  <Building2 className="w-4 h-4 text-blue-400" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Company</p>
                  <p className="font-semibold text-sm">
                    {selectedCompany || 'All Companies'}
                  </p>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isCompanyDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isCompanyDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl z-50 animate-fade-in border border-gray-100 overflow-hidden">
                  {/* Search */}
                  <div className="p-3 border-b border-gray-100">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search companies..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="py-2 max-h-80 overflow-y-auto">
                    {/* All Companies Option */}
                    <button
                      onClick={() => {
                        onCompanyChange('');
                        setIsCompanyDropdownOpen(false);
                        setSearchTerm('');
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors duration-150 ${
                        !selectedCompany ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <ListChecks className="w-4 h-4 text-gray-600" />
                        </div>
                        <span className="font-medium text-gray-700">All Companies</span>
                      </div>
                    </button>

                    {filteredCompanies.map((company) => (
                      <button
                        key={company.homCompanyCode}
                        onClick={() => {
                          onCompanyChange(company.homCompanyCode);
                          setIsCompanyDropdownOpen(false);
                          setSearchTerm('');
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-blue-50 transition-colors duration-150 ${
                          selectedCompany === company.homCompanyCode ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Building2 className="w-4 h-4 text-blue-600" />
                          </div>
                          <div>
                            <span className="font-semibold text-gray-800">{company.homCompanyCode}</span>
                            {company.companyName && (
                              <p className="text-xs text-gray-500">{company.companyName}</p>
                            )}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* PayGroup Dropdown */}
            <div className="relative" ref={payGroupDropdownRef}>
              <button
                onClick={() => {
                  setIsPayGroupDropdownOpen(!isPayGroupDropdownOpen);
                  setIsCompanyDropdownOpen(false);
                  setIsMaintenanceDropdownOpen(false);
                }}
                className="flex items-center space-x-3 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white transition-all duration-200 min-w-[160px]"
              >
                <div className="p-1.5 bg-purple-500/20 rounded-lg">
                  <ListChecks className="w-4 h-4 text-purple-400" />
                </div>
                <div className="flex-1 text-left">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Pay Group</p>
                  <p className="font-semibold text-sm">
                    {selectedPayGroup || 'All'}
                  </p>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isPayGroupDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isPayGroupDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl z-50 animate-fade-in border border-gray-100 overflow-hidden">
                  <div className="py-2 max-h-60 overflow-y-auto">
                    {/* All PayGroups Option */}
                    <button
                      onClick={() => {
                        onPayGroupChange('');
                        setIsPayGroupDropdownOpen(false);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-purple-50 transition-colors duration-150 ${
                        !selectedPayGroup ? 'bg-purple-50 border-l-4 border-purple-500' : ''
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="p-2 bg-gray-100 rounded-lg">
                          <ListChecks className="w-4 h-4 text-gray-600" />
                        </div>
                        <span className="font-medium text-gray-700">All Pay Groups</span>
                      </div>
                    </button>

                    {payGroups.map((pg) => (
                      <button
                        key={pg}
                        onClick={() => {
                          onPayGroupChange(pg);
                          setIsPayGroupDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 hover:bg-purple-50 transition-colors duration-150 ${
                          selectedPayGroup === pg ? 'bg-purple-50 border-l-4 border-purple-500' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-purple-100 rounded-lg">
                            <ListChecks className="w-4 h-4 text-purple-600" />
                          </div>
                          <span className="font-semibold text-gray-800">{pg}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Maintenance Type Dropdown */}
            <div className="relative" ref={maintenanceDropdownRef}>
              <button
                onClick={() => {
                  setIsMaintenanceDropdownOpen(!isMaintenanceDropdownOpen);
                  setIsCompanyDropdownOpen(false);
                  setIsPayGroupDropdownOpen(false);
                }}
                className="flex items-center space-x-3 px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white transition-all duration-200 min-w-[220px]"
              >
                {selectedMaintenanceTypeData && (
                  <div className={`p-1.5 ${selectedMaintenanceTypeData.bgColor} bg-opacity-30 rounded-lg`}>
                    <selectedMaintenanceTypeData.icon className={`w-4 h-4 ${selectedMaintenanceTypeData.color}`} />
                  </div>
                )}
                <div className="flex-1 text-left">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">Filter By</p>
                  <p className="font-semibold text-sm">
                    {selectedMaintenanceTypeData?.label || 'Select Type'}
                  </p>
                </div>
                <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform duration-200 ${isMaintenanceDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {isMaintenanceDropdownOpen && (
                <div className="absolute top-full left-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl z-50 animate-fade-in border border-gray-100 overflow-hidden">
                  <div className="p-2">
                    {maintenanceTypes.map((type) => (
                      <button
                        key={type.value}
                        onClick={() => {
                          onMaintenanceTypeChange(type.value);
                          setIsMaintenanceDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-3 rounded-xl hover:bg-gray-50 transition-all duration-150 mb-1 ${
                          selectedMaintenanceType === type.value ? 'bg-gray-50 ring-2 ring-gray-200' : ''
                        }`}
                      >
                        <div className="flex items-center space-x-3">
                          <div className={`p-2.5 ${type.bgColor} rounded-xl`}>
                            <type.icon className={`w-5 h-5 ${type.color}`} />
                          </div>
                          <div>
                            <span className="font-semibold text-gray-800">{type.label}</span>
                            <p className="text-xs text-gray-500">
                              {type.value === 'all' && 'View all maintenance records'}
                              {type.value === 'need' && 'Records requiring attention'}
                              {type.value === 'maintained' && 'Already processed records'}
                              {type.value === 'validation' && 'Records with validation errors'}
                            </p>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Smart Search */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, employee # or company..."
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-80 pl-12 pr-10 py-2.5 bg-slate-800 border border-slate-600 rounded-xl text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-600 rounded-lg transition-colors"
                >
                  <X className="w-4 h-4 text-slate-400" />
                </button>
              )}
            </div>

            {/* Active Filters Display */}
            {selectedCompany && (
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400">Company:</span>
                <div className="flex items-center space-x-2 px-3 py-1.5 bg-blue-500/20 rounded-full">
                  <span className="text-sm font-medium text-blue-300">{selectedCompany}</span>
                  <button
                    onClick={() => onCompanyChange('')}
                    className="p-0.5 hover:bg-blue-500/30 rounded-full transition-colors"
                  >
                    <X className="w-3 h-3 text-blue-300" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;

