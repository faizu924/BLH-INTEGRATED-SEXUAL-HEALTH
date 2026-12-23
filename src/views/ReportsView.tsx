import React, { useMemo, useState } from 'react';
import {
  BarChart3,
  Users,
  Calendar,
  Stethoscope,
  FlaskConical,
  Pill,
  FileText,
  Filter,
  Search,
  ChevronRight,
  Download,
  Printer,
  FileSpreadsheet,
  Eye,
} from 'lucide-react';
import type {
  Appointment,
  ConsultationRecord,
  Investigation,
  Patient,
} from '../types';
import { DOCTORS } from '../data/mockData';
import { downloadCSV, downloadTextFile } from '../utils/exportUtils';

interface ReportsViewProps {
  patients: Patient[];
  appointments: Appointment[];
  investigations: Investigation[];
  consultations: Record<string, ConsultationRecord>;
  onShowToast: (msg: string) => void;
}

interface GeneratedReportEntry {
  id: string;
  name: string;
  category: string;
  dateRange: string;
  doctor: string;
  rowCount: number;
  generatedAt: string;
}

const DEFAULT_REPORT_BY_CATEGORY: Record<string, string> = {
  'Patient Reports': 'Patient Registration Report',
  'Appointment Reports': 'Daily Appointment Report',
  'Consultation Reports': 'Doctor Consultation Report',
  'Investigation Reports': 'STI Screening Report',
  'Treatment Reports': 'Prescription Report',
};

export const ReportsView: React.FC<ReportsViewProps> = ({
  patients,
  appointments,
  investigations,
  consultations,
  onShowToast,
}) => {
  const [activeCategory, setActiveCategory] = useState('Patient Reports');
  const [selectedReport, setSelectedReport] = useState(
    'Patient Registration Report'
  );
  const [fromDate, setFromDate] = useState('01 Dec 2026');
  const [toDate, setToDate] = useState('21 Dec 2026');
  const [doctor, setDoctor] = useState('All Doctors');
  const [reportType, setReportType] = useState('All Report Types');
  const [patientType, setPatientType] = useState('All Patients');
  const [anonymizeExport, setAnonymizeExport] = useState(false);
  const [includeClinicalNotes, setIncludeClinicalNotes] = useState(true);
  const [generatedList, setGeneratedList] = useState<GeneratedReportEntry[]>([
    {
      id: 'RPT-1042',
      name: 'STI Screening Report',
      category: 'Investigation Reports',
      dateRange: '01 Dec 2026 – 21 Dec 2026',
      doctor: 'All Doctors',
      rowCount: investigations.length,
      generatedAt: '21 Dec 2026, 10:15 AM',
    },
    {
      id: 'RPT-1041',
      name: 'Daily Appointment Report',
      category: 'Appointment Reports',
      dateRange: '21 Dec 2026 – 21 Dec 2026',
      doctor: 'Dr. Smith',
      rowCount: 6,
      generatedAt: '21 Dec 2026, 09:40 AM',
    },
    {
      id: 'RPT-1040',
      name: 'Patient Registration Report',
      category: 'Patient Reports',
      dateRange: '01 Dec 2026 – 20 Dec 2026',
      doctor: 'All Doctors',
      rowCount: patients.length,
      generatedAt: '20 Dec 2026, 04:30 PM',
    },
  ]);

  const sidebarItems = [
    {
      label: 'Patient Reports',
      count: patients.length,
      icon: <Users className="w-4 h-4" />,
    },
    {
      label: 'Appointment Reports',
      count: appointments.length,
      icon: <Calendar className="w-4 h-4" />,
    },
    {
      label: 'Consultation Reports',
      count: Object.keys(consultations).length,
      icon: <Stethoscope className="w-4 h-4" />,
    },
    {
      label: 'Investigation Reports',
      count: investigations.length,
      icon: <FlaskConical className="w-4 h-4" />,
    },
    {
      label: 'Treatment Reports',
      count: Object.values(consultations).reduce(
        (sum, c) => sum + c.medications.length,
        0
      ),
      icon: <Pill className="w-4 h-4" />,
    },
    {
      label: 'Generated Reports',
      count: generatedList.length,
      icon: <FileText className="w-4 h-4" />,
    },
  ];

  const reportGroups = [
    {
      category: 'Patient Reports',
      title: 'A. Patient Reports',
      subtitle: 'Reports related to patient registration and category',
      icon: <Users className="w-5 h-5 text-sky-600" />,
      cardBg: 'bg-sky-50/40 border-sky-100',
      iconBg: 'bg-sky-100/80',
      items: [
        'Patient Registration Report',
        'New Patient Report',
        'Existing Patient Report',
      ],
    },
    {
      category: 'Appointment Reports',
      title: 'B. Appointment Reports',
      subtitle: 'Appointment statistics and booking reports',
      icon: <Calendar className="w-5 h-5 text-violet-600" />,
      cardBg: 'bg-violet-50/40 border-violet-100',
      iconBg: 'bg-violet-100/80',
      items: [
        'Daily Appointment Report',
        'Monthly Appointment Report',
        'Cancelled Appointment Report',
        'No-Show Report',
      ],
    },
    {
      category: 'Consultation Reports',
      title: 'C. Consultation Reports',
      subtitle: 'Consultation and follow-up related reports',
      icon: <Stethoscope className="w-5 h-5 text-emerald-600" />,
      cardBg: 'bg-emerald-50/40 border-emerald-100',
      iconBg: 'bg-emerald-100/80',
      items: [
        'Doctor Consultation Report',
        'Daily Consultation Report',
        'Follow-up Report',
      ],
    },
    {
      category: 'Investigation Reports',
      title: 'D. Investigation Reports',
      subtitle: 'Laboratory and screening investigation reports',
      icon: <FlaskConical className="w-5 h-5 text-amber-600" />,
      cardBg: 'bg-amber-50/40 border-amber-100',
      iconBg: 'bg-amber-100/80',
      items: [
        'STI Screening Report',
        'HIV Screening Report',
        'Laboratory Investigation Report',
        'Pending Investigation Report',
      ],
    },
    {
      category: 'Treatment Reports',
      title: 'E. Treatment Reports',
      subtitle: 'Treatment, prescription and care summary reports',
      icon: <Pill className="w-5 h-5 text-rose-500" />,
      cardBg: 'bg-rose-50/40 border-rose-100',
      iconBg: 'bg-rose-100/80',
      items: ['Prescription Report', 'Treatment Summary Report'],
    },
  ];

  // Dynamic report preview rows based on selectedReport + filters
  const previewData = useMemo(() => {
    const docMatch = (d: string) => doctor === 'All Doctors' || d === doctor;
    const pTypeMatch = (pid: string) => {
      if (patientType === 'All Patients') return true;
      const p = patients.find((pt) => pt.id === pid);
      if (!p) return true;
      return patientType === 'New Patients'
        ? p.patientType === 'New'
        : p.patientType === 'Existing';
    };

    if (
      selectedReport.includes('Prescription') ||
      selectedReport.includes('Treatment Summary')
    ) {
      const rows: (string | number)[][] = [];
      Object.values(consultations).forEach((c) => {
        const pt = patients.find((p) => p.id === c.patientId);
        if (!pt || !docMatch(pt.doctor) || !pTypeMatch(pt.id)) return;
        if (selectedReport.includes('Prescription')) {
          c.medications.forEach((m) => {
            rows.push([
              pt.id,
              pt.name,
              pt.doctor,
              `${m.medication} ${m.dosage}`,
              m.frequency,
              m.duration,
            ]);
          });
        } else {
          rows.push([
            pt.id,
            pt.name,
            pt.doctor,
            c.primaryDiag,
            c.icdCode,
            c.treatmentRec,
          ]);
        }
      });
      return selectedReport.includes('Prescription')
        ? {
            headers: [
              'UHID',
              'Patient',
              'Doctor',
              'Medication',
              'Frequency',
              'Duration',
            ],
            rows,
          }
        : {
            headers: [
              'UHID',
              'Patient',
              'Doctor',
              'Diagnosis',
              'ICD-10',
              'Treatment Plan',
            ],
            rows,
          };
    }

    if (selectedReport.includes('Consultation')) {
      const rows = Object.values(consultations)
        .map((c) => {
          const pt = patients.find((p) => p.id === c.patientId);
          return pt ? { c, pt } : null;
        })
        .filter((x): x is { c: ConsultationRecord; pt: Patient } => Boolean(x))
        .filter(({ pt }) => docMatch(pt.doctor) && pTypeMatch(pt.id))
        .map(({ c, pt }) => [
          pt.id,
          pt.name,
          pt.doctor,
          c.consultationType,
          `${c.primaryDiag} (${c.icdCode})`,
          c.followUpRequired ? c.followUpDate : 'No follow-up',
        ]);
      return {
        headers: [
          'UHID',
          'Patient',
          'Doctor',
          'Consultation Type',
          'Diagnosis',
          'Follow-up',
        ],
        rows,
      };
    }

    if (
      selectedReport.toLowerCase().includes('appointment') ||
      selectedReport.toLowerCase().includes('no-show') ||
      selectedReport.toLowerCase().includes('follow-up')
    ) {
      const rows = appointments.filter((a) => {
        if (!docMatch(a.doctor) || !pTypeMatch(a.patientId)) return false;
        if (selectedReport.includes('Cancelled'))
          return a.status === 'Cancelled';
        if (selectedReport.includes('No-Show')) return a.status === 'No Show';
        if (selectedReport.includes('Follow-up'))
          return a.type.toLowerCase().includes('follow-up');
        if (selectedReport.includes('Daily')) return a.date === '21 Dec 2026';
        return true;
      });
      return {
        headers: [
          'Appointment ID',
          'Patient',
          'Doctor',
          'Date',
          'Type',
          'Status',
        ],
        rows: rows.map((r) => [
          r.id,
          r.patientName,
          r.doctor,
          r.date,
          r.type,
          r.status,
        ]),
      };
    }

    if (
      selectedReport.toLowerCase().includes('investigation') ||
      selectedReport.toLowerCase().includes('screening')
    ) {
      const rows = investigations.filter((i) => {
        if (!docMatch(i.doctor) || !pTypeMatch(i.patientId)) return false;
        if (selectedReport.includes('HIV'))
          return i.testCategory === 'HIV Screening';
        if (selectedReport.includes('Pending')) return i.status === 'Pending';
        return true;
      });
      return {
        headers: [
          'Test ID',
          'Patient',
          'Test Name',
          'Doctor',
          'Order Date',
          'Status',
        ],
        rows: rows.map((i) => [
          i.id,
          i.patientName,
          i.testName,
          i.doctor,
          i.orderDate,
          i.status,
        ]),
      };
    }

    const rows = patients.filter((p) => {
      if (!docMatch(p.doctor)) return false;
      if (
        patientType === 'New Patients' ||
        selectedReport.includes('New Patient')
      )
        return p.patientType === 'New';
      if (
        patientType === 'Existing Patients' ||
        selectedReport.includes('Existing Patient')
      )
        return p.patientType === 'Existing';
      return true;
    });
    return {
      headers: [
        'UHID',
        'Patient Name',
        'Gender',
        'Doctor',
        'Reg Date',
        'Status',
      ],
      rows: rows.map((p) => [
        p.id,
        p.name,
        p.gender,
        p.doctor,
        p.registrationDate,
        p.status,
      ]),
    };
  }, [
    selectedReport,
    doctor,
    patientType,
    patients,
    appointments,
    investigations,
    consultations,
  ]);

  const handleSelectSidebar = (label: string) => {
    setActiveCategory(label);
    const defaultRep = DEFAULT_REPORT_BY_CATEGORY[label];
    if (defaultRep) {
      setSelectedReport(defaultRep);
      onShowToast(`Switched to ${label} — showing "${defaultRep}".`);
    } else {
      onShowToast('Viewing Generated Reports history.');
    }
  };

  const handleGenerateReport = () => {
    const newEntry: GeneratedReportEntry = {
      id: `RPT-${1043 + generatedList.length}`,
      name: selectedReport,
      category:
        activeCategory === 'Generated Reports'
          ? 'Custom Report'
          : activeCategory,
      dateRange: `${fromDate} – ${toDate}`,
      doctor,
      rowCount: previewData.rows.length,
      generatedAt: 'Just now',
    };
    setGeneratedList((prev) => [newEntry, ...prev]);
    onShowToast(
      `Generated "${selectedReport}" (${previewData.rows.length} records).`
    );
  };

  const getExportRows = () => {
    if (!anonymizeExport) return previewData.rows;
    return previewData.rows.map((row, idx) =>
      row.map((cell, cIdx) => {
        const header = previewData.headers[cIdx]?.toLowerCase() ?? '';
        if (header.includes('uhid')) return `ANON-${String(idx + 1).padStart(3, '0')}`;
        if (header.includes('patient')) return `Patient #${idx + 1}`;
        return cell;
      })
    );
  };

  const handleExportExcel = (reportName = selectedReport) => {
    downloadCSV(
      `${reportName.replace(/\s+/g, '_')}.csv`,
      previewData.headers,
      getExportRows()
    );
    onShowToast(
      `Exported ${reportName} as CSV/Excel${anonymizeExport ? ' (Anonymized)' : ''}.`
    );
  };

  const handleExportPDF = (reportName = selectedReport) => {
    const content = [
      `BLOOMLIFE HOSPITAL — ${reportName.toUpperCase()}`,
      `Department: Integrated Sexual Health`,
      `Date Range: ${fromDate} to ${toDate} | Doctor: ${doctor}`,
      `Confidentiality: ${anonymizeExport ? 'Anonymized Export' : 'Authorized Clinical View'}`,
      `Include Clinical Notes: ${includeClinicalNotes ? 'Yes' : 'No'}`,
      `=======================================================`,
      previewData.headers.join(' | '),
      ...getExportRows().map((r) => r.join(' | ')),
    ].join('\n');
    downloadTextFile(`${reportName.replace(/\s+/g, '_')}.txt`, content);
    onShowToast(`Downloaded ${reportName} summary.`);
  };

  const visibleGroups =
    activeCategory === 'Generated Reports'
      ? []
      : reportGroups.filter((g) => g.category === activeCategory);

  return (
    <div className="space-y-4">
      {/* Horizontal Reports Category Bar (Full Width) */}
      <div className="soft-card p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 px-1 shrink-0">
          <BarChart3 className="w-4 h-4 text-sky-600" />
          <h2 className="text-sm font-bold text-slate-800">Reports</h2>
        </div>

        <nav className="flex flex-wrap items-center gap-1.5 flex-1 justify-start lg:justify-end">
          {sidebarItems.map((item) => {
            const active = activeCategory === item.label;
            return (
              <button
                key={item.label}
                onClick={() => handleSelectSidebar(item.label)}
                className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-sky-50 text-sky-700 border-sky-200/80'
                    : 'bg-slate-50/70 text-slate-600 border-transparent hover:bg-slate-100/80'
                }`}
              >
                <span className={active ? 'text-sky-600' : 'text-slate-400'}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                    active
                      ? 'bg-sky-100 text-sky-700'
                      : 'bg-white text-slate-500 border border-slate-200/60'
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content (Full Width) */}
      <div className="space-y-4">
        {/* Report Filters */}
        <div className="soft-card p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-slate-800">
            <Filter className="w-4 h-4 text-sky-600" />
            Report Filters
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                From Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                To Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Doctor
              </label>
              <select
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                className="soft-input w-full px-2.5 py-2 text-xs"
              >
                <option>All Doctors</option>
                {DOCTORS.map((d) => (
                  <option key={d}>{d}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Report Type
              </label>
              <select
                value={reportType}
                onChange={(e) => setReportType(e.target.value)}
                className="soft-input w-full px-2.5 py-2 text-xs"
              >
                <option>All Report Types</option>
                <option>Summary</option>
                <option>Detailed</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Patient Type
              </label>
              <select
                value={patientType}
                onChange={(e) => setPatientType(e.target.value)}
                className="soft-input w-full px-2.5 py-2 text-xs"
              >
                <option>All Patients</option>
                <option>New Patients</option>
                <option>Existing Patients</option>
              </select>
            </div>
            <button
              onClick={handleGenerateReport}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold shadow-2xs cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              Generate Report
            </button>
          </div>
        </div>

        {/* Category Reports OR Generated Reports History */}
        {activeCategory === 'Generated Reports' ? (
          <div className="soft-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-base font-bold text-slate-800">
                <FileText className="w-4 h-4 text-sky-600" />
                Generated Reports History
              </div>
              <span className="text-xs text-slate-500">
                {generatedList.length} saved report(s)
              </span>
            </div>

            <div className="overflow-x-auto border border-slate-100 rounded-xl">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase">
                    <th className="py-2.5 px-3">Report ID</th>
                    <th className="py-2.5 px-3">Report Name</th>
                    <th className="py-2.5 px-3">Category</th>
                    <th className="py-2.5 px-3">Date Range</th>
                    <th className="py-2.5 px-3">Doctor</th>
                    <th className="py-2.5 px-3">Generated</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {generatedList.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3 font-medium text-slate-700">
                        {rep.id}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        {rep.name}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {rep.category}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {rep.dateRange}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {rep.doctor}
                      </td>
                      <td className="py-2.5 px-3 text-slate-500">
                        {rep.generatedAt}
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => {
                              setSelectedReport(rep.name);
                              setActiveCategory(
                                rep.category === 'Custom Report'
                                  ? 'Patient Reports'
                                  : rep.category
                              );
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-sky-50 text-sky-600 font-medium cursor-pointer"
                          >
                            <Eye className="w-3 h-3" />
                            View
                          </button>
                          <button
                            onClick={() => handleExportExcel(rep.name)}
                            className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
                            title="Download CSV"
                          >
                            <Download className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            {/* Selected Category Card + Export Options */}
            <div className="soft-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-base font-bold text-slate-800">
                  <FileText className="w-4 h-4 text-sky-600" />
                  {activeCategory}
                </div>
                <span className="text-xs text-slate-500">
                  Select a report below to preview &amp; export
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleGroups.map((group) => (
                  <div
                    key={group.title}
                    className={`p-4 rounded-2xl border ${group.cardBg} space-y-3`}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={`w-10 h-10 rounded-xl ${group.iconBg} flex items-center justify-center shrink-0`}
                      >
                        {group.icon}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-slate-800">
                          {group.title}
                        </h3>
                        <p className="text-[11px] text-slate-500">
                          {group.subtitle}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      {group.items.map((item) => {
                        const active = selectedReport === item;
                        return (
                          <button
                            key={item}
                            onClick={() => {
                              setSelectedReport(item);
                              onShowToast(`Loaded "${item}" preview.`);
                            }}
                            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                              active
                                ? 'bg-sky-50 border-sky-300 text-sky-800 font-semibold'
                                : 'bg-white border-slate-200/70 hover:border-sky-200 hover:bg-sky-50/40 text-slate-700'
                            }`}
                          >
                            <span className="flex items-center gap-2">
                              <FileText className="w-3.5 h-3.5 text-slate-400" />
                              {item}
                            </span>
                            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                {/* Export Options Card */}
                <div className="p-4 rounded-2xl border bg-sky-50/40 border-sky-100 flex flex-col justify-between space-y-3.5">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-100/80 flex items-center justify-center shrink-0">
                      <Download className="w-5 h-5 text-sky-600" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800">
                        Export Options
                      </h3>
                      <p className="text-[11px] text-slate-500">
                        Export &ldquo;{selectedReport}&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* Report Export Summary & Privacy Controls */}
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-white/90 border border-sky-100 text-[11px]">
                      <div>
                        <span className="text-slate-400 block">Records Ready</span>
                        <span className="font-bold text-slate-800">
                          {previewData.rows.length} Entries
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400 block">Period</span>
                        <span className="font-semibold text-slate-700 truncate block">
                          {fromDate} – {toDate}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1.5 px-1 text-xs text-slate-700">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={anonymizeExport}
                          onChange={(e) => setAnonymizeExport(e.target.checked)}
                          className="accent-sky-500 rounded"
                        />
                        <span>Anonymize Patient Names &amp; UHID</span>
                      </label>
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={includeClinicalNotes}
                          onChange={(e) =>
                            setIncludeClinicalNotes(e.target.checked)
                          }
                          className="accent-sky-500 rounded"
                        />
                        <span>Include ICD-10 &amp; Screening Status</span>
                      </label>
                    </div>

                    <div className="px-2.5 py-2 rounded-xl bg-violet-50/60 border border-violet-100 text-[11px] text-slate-600">
                      Exports follow <strong>Integrated Sexual Health</strong>{' '}
                      confidentiality &amp; STI/HIV data protection guidelines.
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5">
                    <button
                      onClick={() => handleExportPDF()}
                      className="p-3 rounded-xl bg-white border border-slate-200/70 hover:border-rose-200 hover:bg-rose-50/40 flex flex-col items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <FileText className="w-6 h-6 text-rose-500" />
                      PDF
                    </button>
                    <button
                      onClick={() => handleExportExcel()}
                      className="p-3 rounded-xl bg-white border border-slate-200/70 hover:border-emerald-200 hover:bg-emerald-50/40 flex flex-col items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                      Excel
                    </button>
                    <button
                      onClick={() => window.print?.()}
                      className="p-3 rounded-xl bg-white border border-slate-200/70 hover:border-violet-200 hover:bg-violet-50/40 flex flex-col items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      <Printer className="w-6 h-6 text-violet-600" />
                      Print
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Live Report Preview Table */}
            <div className="soft-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-800">
                    Report Preview: {selectedReport}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {fromDate} – {toDate} • {doctor} •{' '}
                    {previewData.rows.length} record(s)
                  </p>
                </div>
                <button
                  onClick={() => handleExportExcel()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 text-sky-700 border border-sky-200/60 text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download CSV
                </button>
              </div>

              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase">
                      {previewData.headers.map((h) => (
                        <th key={h} className="py-2.5 px-3">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-xs">
                    {previewData.rows.length === 0 ? (
                      <tr>
                        <td
                          colSpan={previewData.headers.length}
                          className="py-6 text-center text-slate-400"
                        >
                          No records match the current filters.
                        </td>
                      </tr>
                    ) : (
                      previewData.rows.map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/70">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="py-2 px-3 text-slate-700">
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
