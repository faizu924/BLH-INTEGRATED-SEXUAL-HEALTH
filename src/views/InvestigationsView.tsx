import React, { useMemo, useRef, useState } from 'react';
import {
  FlaskConical,
  ClipboardPlus,
  Droplets,
  Hourglass,
  CheckCircle2,
  Search,
  Filter,
  Download,
  Eye,
  Pencil,
  X,
  UploadCloud,
  FileText,
  Trash2,
  RotateCcw,
  Save,
} from 'lucide-react';
import type { Investigation, Patient } from '../types';
import { DOCTORS } from '../data/mockData';
import { StatusBadge } from '../components/StatusBadge';
import { downloadCSV } from '../utils/exportUtils';

interface InvestigationsViewProps {
  investigations: Investigation[];
  patients: Patient[];
  onPlaceOrder: (inv: Investigation) => void;
  onSaveResult: (id: string, updates: Partial<Investigation>) => void;
  onShowToast: (msg: string) => void;
}

const CATEGORIES = [
  'All Tests',
  'HIV Screening',
  'Syphilis Screening',
  'Gonorrhoea Testing',
  'Chlamydia Testing',
  'Hepatitis B',
  'Hepatitis C',
  'Other Lab Tests',
];

export const InvestigationsView: React.FC<InvestigationsViewProps> = ({
  investigations,
  patients,
  onPlaceOrder,
  onSaveResult,
  onShowToast,
}) => {
  const [activeCategory, setActiveCategory] = useState('All Tests');
  const [searchText, setSearchText] = useState('');
  const [showStatusFilter, setShowStatusFilter] = useState(false);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedInvId, setSelectedInvId] = useState('INV0002');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Order Form state
  const [orderPatientId, setOrderPatientId] = useState('SH003');
  const [testCategory, setTestCategory] = useState('Chlamydia Testing');
  const [testName, setTestName] = useState('Chlamydia (NAAT)');
  const [doctor, setDoctor] = useState(DOCTORS[0]);
  const [orderDate, setOrderDate] = useState('21 Dec 2026');
  const [sampleType, setSampleType] = useState<'Urine' | 'Blood' | 'Swab'>(
    'Urine'
  );
  const [priority, setPriority] = useState('Routine');
  const [clinicalNotes, setClinicalNotes] = useState(
    'STI screening as per clinical evaluation.'
  );

  // Result Entry state
  const selectedInv =
    investigations.find((i) => i.id === selectedInvId) ?? investigations[0];
  const [testResult, setTestResult] = useState(
    selectedInv?.testResult ?? 'Reactive'
  );
  const [resultValue, setResultValue] = useState(
    selectedInv?.resultValue ?? '1:8'
  );
  const [refRange, setRefRange] = useState(
    selectedInv?.referenceRange ?? 'Non-Reactive'
  );
  const [labRemarks, setLabRemarks] = useState(
    selectedInv?.labRemarks ??
      'Reactive. Correlate clinically and confirm with TPHA if required.'
  );
  const [uploadedFile, setUploadedFile] = useState(
    selectedInv?.reportFile ?? ''
  );

  const selectInvestigation = (inv: Investigation) => {
    setSelectedInvId(inv.id);
    setTestResult(inv.testResult ?? 'Non-Reactive');
    setResultValue(inv.resultValue ?? '');
    setRefRange(inv.referenceRange ?? 'Non-Reactive');
    setLabRemarks(inv.labRemarks ?? '');
    setUploadedFile(inv.reportFile ?? '');
    setDrawerOpen(true);
  };

  const filteredInvestigations = useMemo(() => {
    const q = searchText.toLowerCase();
    return investigations.filter((inv) => {
      const catMatch =
        activeCategory === 'All Tests' || inv.testCategory === activeCategory;
      const stMatch = statusFilter === 'All' || inv.status === statusFilter;
      const searchMatch =
        !q ||
        inv.id.toLowerCase().includes(q) ||
        inv.patientName.toLowerCase().includes(q) ||
        inv.testName.toLowerCase().includes(q);
      return catMatch && stMatch && searchMatch;
    });
  }, [investigations, activeCategory, statusFilter, searchText]);

  const handleOrder = () => {
    const patient = patients.find((p) => p.id === orderPatientId);
    if (!patient) return;
    const nextNum = investigations.length + 1;
    const newInv: Investigation = {
      id: `INV${String(nextNum).padStart(4, '0')}`,
      patientId: patient.id,
      patientName: patient.name,
      avatarBg: patient.avatarBg,
      avatarText: patient.avatarText,
      testCategory,
      testName,
      sample: sampleType,
      orderDate,
      doctor,
      status: 'Pending',
    };
    onPlaceOrder(newInv);
    selectInvestigation(newInv);
    onShowToast(`Investigation ${newInv.id} ordered for ${patient.name}.`);
  };

  const handleExport = () => {
    downloadCSV(
      'integrated-sexual-health-investigations.csv',
      ['Test ID', 'Patient ID', 'Patient Name', 'Test Name', 'Sample', 'Order Date', 'Status', 'Result'],
      filteredInvestigations.map((i) => [
        i.id,
        i.patientId,
        i.patientName,
        i.testName,
        i.sample,
        i.orderDate,
        i.status,
        i.testResult ?? '-',
      ])
    );
    onShowToast(`Exported ${filteredInvestigations.length} investigations.`);
  };

  const collectedCount = investigations.filter(
    (i) => i.status === 'Sample Collected'
  ).length;
  const pendingCount = investigations.filter(
    (i) => i.status === 'Pending'
  ).length;
  const completedCount = investigations.filter(
    (i) => i.status === 'Completed'
  ).length;

  const kpis = [
    {
      label: 'Total Tests',
      value: String(investigations.length + 1276),
      icon: <FlaskConical className="w-5 h-5 text-sky-600" />,
      bg: 'bg-gradient-to-br from-sky-50/90 to-white border-sky-100',
      iconBg: 'bg-sky-100/80',
    },
    {
      label: 'New Orders',
      value: String(investigations.length + 76),
      icon: <ClipboardPlus className="w-5 h-5 text-violet-600" />,
      bg: 'bg-gradient-to-br from-violet-50/90 to-white border-violet-100',
      iconBg: 'bg-violet-100/80',
    },
    {
      label: 'Sample Collected',
      value: String(collectedCount + 62),
      icon: <Droplets className="w-5 h-5 text-amber-600" />,
      bg: 'bg-gradient-to-br from-amber-50/90 to-white border-amber-100',
      iconBg: 'bg-amber-100/80',
    },
    {
      label: 'Pending Results',
      value: String(pendingCount + 24),
      icon: <Hourglass className="w-5 h-5 text-rose-500" />,
      bg: 'bg-gradient-to-br from-rose-50/90 to-white border-rose-100',
      iconBg: 'bg-rose-100/80',
    },
    {
      label: 'Completed Results',
      value: String(completedCount + 1104),
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-gradient-to-br from-emerald-50/90 to-white border-emerald-100',
      iconBg: 'bg-emerald-100/80',
    },
  ];

  return (
    <div className="space-y-4">
      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {kpis.map((k) => (
          <div
            key={k.label}
            className={`p-4 rounded-2xl border ${k.bg} flex items-center gap-3.5 shadow-2xs`}
          >
            <div
              className={`w-11 h-11 rounded-xl ${k.iconBg} flex items-center justify-center shrink-0`}
            >
              {k.icon}
            </div>
            <div>
              <div className="text-xs font-medium text-slate-500">
                {k.label}
              </div>
              <div className="text-2xl font-bold text-slate-800">{k.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Category Filter Pills */}
      <div className="soft-card p-3 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 px-2">
          <FlaskConical className="w-4 h-4 text-sky-600" />
          Investigation Categories
        </div>
        {CATEGORIES.map((cat) => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-sky-500 text-white shadow-2xs'
                  : 'bg-slate-50 text-slate-600 hover:bg-sky-50 hover:text-sky-700 border border-slate-200/70'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* 3-Column Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Investigation Order */}
        <div className="xl:col-span-3 soft-card p-4 space-y-3 min-w-0">
          <div className="flex items-center gap-2 pb-2.5 border-b border-slate-100">
            <ClipboardPlus className="w-4 h-4 text-sky-600" />
            <h2 className="text-sm font-bold text-slate-800">
              Investigation Order
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Patient Name <span className="text-rose-500">*</span>
              </label>
              <select
                value={orderPatientId}
                onChange={(e) => setOrderPatientId(e.target.value)}
                className="soft-input w-full px-2 py-2 text-xs"
              >
                {patients.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Patient UHID
              </label>
              <input
                type="text"
                readOnly
                value={orderPatientId}
                className="soft-input w-full px-2.5 py-2 text-xs bg-slate-50 text-slate-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Consultation ID
              </label>
              <input
                type="text"
                readOnly
                value="CONS-0145"
                className="soft-input w-full px-2.5 py-2 text-xs bg-slate-50 text-slate-500"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Test Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={testCategory}
                onChange={(e) => setTestCategory(e.target.value)}
                className="soft-input w-full px-2 py-2 text-xs"
              >
                {CATEGORIES.slice(1).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Test Name <span className="text-rose-500">*</span>
              </label>
              <select
                value={testName}
                onChange={(e) => setTestName(e.target.value)}
                className="soft-input w-full px-2 py-2 text-xs"
              >
                <option>Chlamydia (NAAT)</option>
                <option>Gonorrhoea (NAAT)</option>
                <option>HIV 1 &amp; 2 Antibody</option>
                <option>Syphilis (VDRL)</option>
                <option>Hepatitis B (HBsAg)</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Doctor Name <span className="text-rose-500">*</span>
              </label>
              <select
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                className="soft-input w-full px-2 py-2 text-xs"
              >
                {DOCTORS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Order Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={orderDate}
                onChange={(e) => setOrderDate(e.target.value)}
                className="soft-input w-full px-2.5 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Sample Type <span className="text-rose-500">*</span>
              </label>
              <select
                value={sampleType}
                onChange={(e) =>
                  setSampleType(e.target.value as 'Urine' | 'Blood' | 'Swab')
                }
                className="soft-input w-full px-2 py-2 text-xs"
              >
                <option value="Urine">Urine</option>
                <option value="Blood">Blood</option>
                <option value="Swab">Swab</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Priority <span className="text-rose-500">*</span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="soft-input w-full px-2.5 py-2 text-xs"
              >
                <option>Routine</option>
                <option>Urgent</option>
                <option>STAT</option>
              </select>
            </div>

            <div className="col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Clinical Notes
              </label>
              <textarea
                rows={2}
                value={clinicalNotes}
                onChange={(e) => setClinicalNotes(e.target.value)}
                className="soft-input w-full px-2.5 py-2 text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              onClick={() => setClinicalNotes('')}
              className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              onClick={handleOrder}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold cursor-pointer"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              Place Order
            </button>
          </div>
        </div>

        {/* Center: Investigation List */}
        <div
          className={`${
            drawerOpen ? 'xl:col-span-6' : 'xl:col-span-9'
          } soft-card p-4 space-y-3.5 min-w-0`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-sky-600" />
              <h2 className="text-sm font-bold text-slate-800">
                Investigation List
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search by Test ID, Patient Name..."
                  className="soft-input pl-8 pr-3 py-1.5 text-xs w-48"
                />
              </div>
              <button
                onClick={() => setShowStatusFilter((s) => !s)}
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-xs font-medium cursor-pointer ${
                  showStatusFilter
                    ? 'bg-sky-500 text-white border-sky-500'
                    : 'bg-sky-50 text-sky-700 border-sky-200/60'
                }`}
              >
                <Filter className="w-3.5 h-3.5" />
                Filter
              </button>
              <button
                onClick={handleExport}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-medium hover:bg-slate-50 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Export
              </button>
            </div>
          </div>

          {showStatusFilter && (
            <div className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
              <span className="text-slate-500 font-medium">Status:</span>
              {['All', 'Pending', 'Sample Collected', 'Completed'].map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg cursor-pointer ${
                    statusFilter === st
                      ? 'bg-sky-500 text-white font-semibold'
                      : 'bg-white border border-slate-200 text-slate-600'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}

          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase">
                  <th className="py-2.5 px-2.5">Test ID</th>
                  <th className="py-2.5 px-2.5">Patient</th>
                  <th className="py-2.5 px-2.5">Test Name</th>
                  <th className="py-2.5 px-2">Sample</th>
                  <th className="py-2.5 px-2.5">Order Date</th>
                  <th className="py-2.5 px-2.5">Status</th>
                  <th className="py-2.5 px-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredInvestigations.map((inv) => (
                  <tr
                    key={inv.id}
                    onClick={() => selectInvestigation(inv)}
                    className={`cursor-pointer ${
                      selectedInv?.id === inv.id && drawerOpen
                        ? 'bg-sky-50/70'
                        : 'hover:bg-slate-50/80'
                    }`}
                  >
                    <td className="py-2.5 px-2.5 font-medium text-slate-700">
                      {inv.id}
                    </td>
                    <td className="py-2.5 px-2.5">
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-6 h-6 rounded-full ${inv.avatarBg} ${inv.avatarText} flex items-center justify-center text-[10px] font-semibold shrink-0`}
                        >
                          {inv.patientName.charAt(0)}
                        </span>
                        <span className="font-semibold text-slate-800 whitespace-nowrap">
                          {inv.patientName}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-2.5 text-slate-700 whitespace-nowrap">
                      {inv.testName}
                    </td>
                    <td className="py-2.5 px-2 text-slate-600">{inv.sample}</td>
                    <td className="py-2.5 px-2.5 text-slate-600 whitespace-nowrap">
                      {inv.orderDate}
                    </td>
                    <td className="py-2.5 px-2.5">
                      <StatusBadge status={inv.status} />
                    </td>
                    <td className="py-2.5 px-2.5 text-right">
                      <div
                        className="inline-flex items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          onClick={() => selectInvestigation(inv)}
                          className="p-1 rounded border border-slate-200/80 text-slate-500 hover:text-sky-600 cursor-pointer"
                          title="View / Enter Result"
                        >
                          <Eye className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => selectInvestigation(inv)}
                          className="p-1 rounded border border-slate-200/80 text-slate-500 hover:text-violet-600 cursor-pointer"
                          title="Edit Result"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Result Entry Drawer */}
        {drawerOpen && selectedInv && (
          <div className="xl:col-span-3 soft-card p-4 space-y-3 text-xs min-w-0">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                <FlaskConical className="w-4 h-4 text-sky-600" />
                Result Entry – {selectedInv.id}
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5">
              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Test Name ({selectedInv.patientName})
                </label>
                <input
                  type="text"
                  readOnly
                  value={selectedInv.testName}
                  className="soft-input w-full px-3 py-2 text-xs bg-slate-50 text-slate-700 font-medium"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Test Result <span className="text-rose-500">*</span>
                </label>
                <select
                  value={testResult}
                  onChange={(e) => setTestResult(e.target.value)}
                  className="soft-input w-full px-2.5 py-2 text-xs"
                >
                  <option>Reactive</option>
                  <option>Non-Reactive</option>
                  <option>Positive</option>
                  <option>Negative</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Result Value
                </label>
                <input
                  type="text"
                  value={resultValue}
                  onChange={(e) => setResultValue(e.target.value)}
                  placeholder="e.g., 1:8 or 0.18 S/CO"
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Reference Range
                </label>
                <input
                  type="text"
                  value={refRange}
                  onChange={(e) => setRefRange(e.target.value)}
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Lab Remarks
                </label>
                <textarea
                  rows={2}
                  value={labRemarks}
                  onChange={(e) => setLabRemarks(e.target.value)}
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">
                  Upload Report
                </label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setUploadedFile(file.name);
                      onShowToast(`Attached ${file.name}`);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-sky-200 rounded-xl bg-sky-50/40 hover:bg-sky-50 p-3 text-center space-y-1 cursor-pointer transition-colors"
                >
                  <UploadCloud className="w-5 h-5 text-sky-500 mx-auto" />
                  <div className="font-medium text-slate-700">
                    Click to upload report file
                  </div>
                  <div className="text-[10px] text-slate-400">
                    (PDF, JPG, PNG – Max 10 MB)
                  </div>
                </button>
              </div>

              {uploadedFile && (
                <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-rose-500 shrink-0" />
                    <div className="truncate">
                      <div className="font-semibold text-slate-700 truncate">
                        {uploadedFile}
                      </div>
                      <div className="text-[10px] text-slate-400">Attached</div>
                    </div>
                  </div>
                  <button
                    onClick={() => setUploadedFile('')}
                    className="text-rose-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setDrawerOpen(false)}
                className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  onSaveResult(selectedInv.id, {
                    status: 'Completed',
                    testResult,
                    resultValue,
                    referenceRange: refRange,
                    labRemarks,
                    reportFile: uploadedFile || undefined,
                  });
                  onShowToast(`Saved result for ${selectedInv.id}.`);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Result
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
