import React, { useMemo, useState } from 'react';
import {
  FlaskConical,
  Search,
  CheckCircle2,
  AlertCircle,
  Pill,
  FileText,
  Printer,
  ShieldAlert,
  Plus,
  Check,
  ArrowUpCircle,
  Trash2,
  Stethoscope,
  Calendar,
  User,
  HeartHandshake,
} from 'lucide-react';
import type {
  ClinicalRecord,
  ConsultationRecord,
  Investigation,
  Patient,
} from '../types';
import { downloadTextFile } from '../utils/exportUtils';

export interface EmrAlertItem {
  id: string;
  title: string;
  detail: string;
  level: 'Critical' | 'Warning' | 'Info';
  acknowledged: boolean;
}

/* -------------------------------------------------------------------------- */
/* 1. Laboratory Test Modal                                                   */
/* -------------------------------------------------------------------------- */
export const LabTestModal: React.FC<{
  patient: Patient;
  investigations: Investigation[];
  onClose: () => void;
}> = ({ patient, investigations, onClose }) => {
  const [timeView, setTimeView] = useState<'Previous' | 'Present' | 'Compare'>(
    'Present'
  );
  const [filterMode, setFilterMode] = useState<'All' | 'Abnormal' | 'Normal'>(
    'All'
  );
  const [search, setSearch] = useState('');

  const parameters = useMemo(() => {
    const base = [
      {
        name: 'HIV 1 & 2 Antibody',
        presentVal: '0.18',
        prevVal: '0.16',
        unit: 'S/CO',
        ref: '< 1.00 Non-Reactive',
        abnormal: false,
      },
      {
        name: 'Syphilis (VDRL)',
        presentVal:
          investigations.find((i) => i.testName.includes('VDRL'))?.resultValue ||
          'Non-Reactive',
        prevVal: 'Non-Reactive',
        unit: 'titer',
        ref: 'Non-Reactive',
        abnormal: investigations.some(
          (i) => i.testName.includes('VDRL') && i.testResult === 'Reactive'
        ),
      },
      {
        name: 'Chlamydia (NAAT)',
        presentVal: 'Not Detected',
        prevVal: 'Not Detected',
        unit: 'Urine PCR',
        ref: 'Not Detected',
        abnormal: false,
      },
      {
        name: 'Gonorrhoea (NAAT)',
        presentVal: 'Not Detected',
        prevVal: 'Not Detected',
        unit: 'Urine PCR',
        ref: 'Not Detected',
        abnormal: false,
      },
      {
        name: 'Hepatitis B (HBsAg)',
        presentVal: 'Non-Reactive',
        prevVal: 'Non-Reactive',
        unit: 'IU/mL',
        ref: 'Non-Reactive',
        abnormal: false,
      },
      {
        name: 'Hepatitis C (Anti-HCV)',
        presentVal: 'Non-Reactive',
        prevVal: 'Non-Reactive',
        unit: 'S/CO',
        ref: 'Non-Reactive',
        abnormal: false,
      },
      {
        name: 'hs-CRP (Inflammation)',
        presentVal: patient.id === 'SH003' ? '14.2' : '2.1',
        prevVal: '2.4',
        unit: 'mg/L',
        ref: '< 5.0',
        abnormal: patient.id === 'SH003',
      },
      {
        name: 'WBC Count',
        presentVal: '7.4',
        prevVal: '6.9',
        unit: '10^3/µL',
        ref: '4.5 – 11.0',
        abnormal: false,
      },
    ];
    return base;
  }, [investigations, patient.id]);

  const abnormalCount = parameters.filter((p) => p.abnormal).length;
  const normalCount = parameters.length - abnormalCount;

  const visibleParams = parameters.filter((p) => {
    if (filterMode === 'Abnormal' && !p.abnormal) return false;
    if (filterMode === 'Normal' && p.abnormal) return false;
    if (search && !p.name.toLowerCase().includes(search.toLowerCase()))
      return false;
    return true;
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="soft-card w-full max-w-4xl max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl text-xs">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
            <h2 className="text-base font-bold text-slate-800">
              Laboratory Test
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Patient & Report Strip */}
        <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-slate-800">{patient.name}</div>
                <div className="text-[11px] text-slate-500">
                  UHID: {patient.id} | {patient.gender} | {patient.age} Years
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center">
                <FlaskConical className="w-4 h-4" />
              </div>
              <div>
                <div className="font-bold text-slate-800">
                  STI &amp; Sexual Health Panel
                </div>
                <div className="text-[11px] text-slate-500">
                  Blood (EDTA) &amp; Urine
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] text-slate-400">Report Date</div>
                <div className="font-bold text-slate-800">
                  21 Dec 2026, 09:45 AM
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 pt-1">
            {(['Previous', 'Present', 'Compare'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setTimeView(m)}
                className={`px-3 py-1 rounded-lg font-medium cursor-pointer transition-colors ${
                  timeView === m
                    ? 'bg-sky-500 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
            <FlaskConical className="w-4 h-4 text-sky-600" />
            Test Parameters
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search parameters..."
                className="soft-input pl-8 pr-3 py-1.5 text-xs w-44"
              />
            </div>
            {(
              [
                { id: 'All', label: `All (${parameters.length})` },
                { id: 'Abnormal', label: `Abnormal (${abnormalCount})` },
                { id: 'Normal', label: `Normal (${normalCount})` },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                onClick={() => setFilterMode(f.id)}
                className={`px-3 py-1.5 rounded-xl font-medium cursor-pointer ${
                  filterMode === f.id
                    ? 'bg-sky-500 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        {/* Parameters Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {visibleParams.map((p) => (
            <div
              key={p.name}
              className={`p-3.5 rounded-2xl border space-y-1.5 ${
                p.abnormal
                  ? 'bg-rose-50/70 border-rose-200'
                  : 'bg-white border-slate-200/80'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-semibold text-slate-800">{p.name}</span>
                {p.abnormal ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-600 shrink-0">
                    <AlertCircle className="w-3.5 h-3.5" />
                    High / Reactive
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Normal
                  </span>
                )}
              </div>

              {timeView === 'Compare' ? (
                <div className="flex items-baseline justify-between pt-1">
                  <div>
                    <div className="text-[10px] text-slate-400">Present</div>
                    <div
                      className={`text-base font-bold ${
                        p.abnormal ? 'text-rose-600' : 'text-slate-800'
                      }`}
                    >
                      {p.presentVal}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] text-slate-400">Previous</div>
                    <div className="text-sm font-semibold text-slate-500">
                      {p.prevVal}
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  className={`text-lg font-bold pt-0.5 ${
                    p.abnormal ? 'text-rose-600' : 'text-slate-800'
                  }`}
                >
                  {timeView === 'Previous' ? p.prevVal : p.presentVal}
                </div>
              )}

              <div className="text-[11px] text-slate-400">
                {p.unit} • Ref: {p.ref}
              </div>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
          <span className="text-[11px] text-slate-400">
            Laboratory test parameters • Integrated Sexual Health
          </span>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. Prescription Modal                                                      */
/* -------------------------------------------------------------------------- */
export const PrescriptionModal: React.FC<{
  patient: Patient;
  consultation?: ConsultationRecord;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}> = ({ patient, consultation, onClose, onShowToast }) => {
  const [rxView, setRxView] = useState<'Present' | 'Previous'>('Present');

  const presentMeds = consultation?.medications.length
    ? consultation.medications
    : [
        {
          id: '1',
          medication: 'Multivitamin Zinc',
          dosage: '1 Tab',
          frequency: 'Once Daily',
          duration: '14 Days',
        },
      ];

  const previousMeds = [
    {
      id: 'p1',
      medication: 'Folic Acid',
      dosage: '5 mg',
      frequency: '1 - 0 - 0 (OD)',
      duration: '30 Days',
    },
  ];

  const meds = rxView === 'Present' ? presentMeds : previousMeds;

  const handlePrint = () => {
    const content = [
      `BLOOMLIFE HOSPITAL — INTEGRATED SEXUAL HEALTH PRESCRIPTION`,
      `Patient: ${patient.name} (UHID: ${patient.id}) | Doctor: ${patient.doctor}`,
      `Prescription ID: RX-0520 | Date: 21 Dec 2026`,
      `------------------------------------------------------------`,
      ...meds.map(
        (m, i) =>
          `${i + 1}. ${m.medication} | ${m.dosage} | ${m.frequency} | ${m.duration}`
      ),
      ``,
      `Advice: ${
        consultation?.doctorInstructions ||
        'Follow dosage timing, complete full course, and attend follow-up.'
      }`,
    ].join('\n');
    downloadTextFile(`Prescription_${patient.id}.txt`, content);
    onShowToast(`Downloaded Prescription_${patient.id}.txt`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="soft-card w-full max-w-3xl max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl text-xs">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center">
              <Pill className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">
                BloomLife Hospital
              </h2>
              <div className="text-[11px] text-sky-600 font-medium">
                Prescription
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {(['Previous', 'Present'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setRxView(tab)}
                className={`px-3 py-1 rounded-lg font-medium cursor-pointer ${
                  rxView === tab
                    ? 'bg-sky-400 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab}
              </button>
            ))}
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer ml-1"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Info Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100">
          <div>
            <div className="text-[10px] text-slate-400">Patient</div>
            <div className="font-bold text-slate-800">{patient.name}</div>
            <div className="text-[10px] text-slate-500">UHID: {patient.id}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Prescription Date</div>
            <div className="font-bold text-slate-800">
              {rxView === 'Present' ? '21 Dec 2026' : patient.registrationDate}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Prescribed By</div>
            <div className="font-bold text-slate-800">{patient.doctor}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Prescription ID</div>
            <div className="font-bold text-slate-800">
              {rxView === 'Present' ? 'RX-0520' : 'RX-0488'}
            </div>
          </div>
        </div>

        {/* Medicines Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-sky-500/80 text-white text-[11px] font-semibold">
                <th className="py-2.5 px-3">S.No</th>
                <th className="py-2.5 px-3">Medicine / Supplement</th>
                <th className="py-2.5 px-3">Dosage</th>
                <th className="py-2.5 px-3">Frequency</th>
                <th className="py-2.5 px-3">Duration</th>
                <th className="py-2.5 px-3">Instructions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {meds.map((m, idx) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-3 font-medium text-slate-600">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-3">
                    <div className="font-bold text-slate-800">
                      {m.medication}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Integrated Sexual Health protocol
                    </div>
                  </td>
                  <td className="py-3 px-3 text-slate-700">{m.dosage}</td>
                  <td className="py-3 px-3 font-medium text-slate-800">
                    {m.frequency}
                  </td>
                  <td className="py-3 px-3 text-slate-700">{m.duration}</td>
                  <td className="py-3 px-3 text-slate-600">Take after food.</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Advice / Notes */}
        <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100 flex items-start gap-3">
          <FileText className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
          <div className="space-y-1 text-slate-600">
            <div className="font-bold text-slate-800">Advice / Notes</div>
            <p>• Follow the dosage and timing written above.</p>
            <p>
              •{' '}
              {consultation?.doctorInstructions ||
                'Avoid unprotected intercourse until treatment completion and follow-up clearance.'}
            </p>
            <p>• Take medicines as instructed by {patient.doctor}.</p>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium cursor-pointer"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Prescription
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. Visit Summary Modal                                                     */
/* -------------------------------------------------------------------------- */
export const VisitSummaryModal: React.FC<{
  patient: Patient;
  consultation?: ConsultationRecord;
  records: ClinicalRecord[];
  onClose: () => void;
  onShowToast: (msg: string) => void;
}> = ({ patient, consultation, records, onClose, onShowToast }) => {
  const handlePrintSummary = () => {
    const text = [
      `BLOOMLIFE HOSPITAL — VISIT SUMMARY`,
      `Patient: ${patient.name} (${patient.id}) | Doctor: ${patient.doctor}`,
      `Department: Integrated Sexual Health`,
      `Diagnosis: ${consultation?.primaryDiag ?? 'Sexual Health Evaluation'} (${consultation?.icdCode ?? 'Z11.3'})`,
      `Summary: ${consultation?.clinicalNotes || patient.relevantHistory || 'Routine checkup'}`,
    ].join('\n');
    downloadTextFile(`Visit_Summary_${patient.id}.txt`, text);
    onShowToast(`Downloaded Visit_Summary_${patient.id}.txt`);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="soft-card w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl text-xs">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Visit Summary
              </h2>
              <div className="text-[11px] text-slate-500">
                Patient consultation overview
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Metadata Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-2xl bg-slate-50/70 border border-slate-100">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-sky-600 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400">Visit Date</div>
              <div className="font-bold text-slate-800">21 Dec 2026</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-sky-600 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400">Visit Type</div>
              <div className="font-bold text-slate-800 truncate">
                {consultation?.consultationType ?? 'Sexual Health'}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-sky-600 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400">Attending Doctor</div>
              <div className="font-bold text-slate-800">{patient.doctor}</div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-emerald-600 shrink-0" />
            <div>
              <div className="text-[10px] text-slate-400">Department</div>
              <div className="font-bold text-slate-800">Sexual Health</div>
            </div>
          </div>
        </div>

        {/* Visit Entries */}
        <div className="p-4 rounded-2xl border border-slate-100 space-y-3">
          <div className="font-bold text-slate-800 flex items-center gap-2">
            <FileText className="w-4 h-4 text-sky-600" />
            Visit Summary
          </div>
          <div className="divide-y divide-slate-100">
            {(records.length > 0
              ? records.slice(0, 4)
              : [
                  {
                    id: 'v1',
                    date: '21 Dec 2026',
                    recordType: 'Consultation',
                    summary:
                      consultation?.clinicalNotes ||
                      patient.relevantHistory ||
                      'Routine sexual health consultation & screening.',
                  },
                ]
            ).map((r) => (
              <div
                key={r.id}
                className="py-2.5 flex items-start justify-between gap-3"
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                    <Stethoscope className="w-3.5 h-3.5" />
                  </div>
                  <div>
                    <div className="font-bold text-slate-800">
                      {r.recordType}
                    </div>
                    <div className="text-slate-600 mt-0.5">{r.summary}</div>
                  </div>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">
                  {r.date}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Clinical Context */}
        <div className="p-3.5 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-1">
          <div className="font-bold text-slate-800 flex items-center gap-1.5">
            <HeartHandshake className="w-4 h-4 text-emerald-600" />
            Clinical Context
          </div>
          <p className="text-slate-600">
            <strong>Primary Diagnosis:</strong>{' '}
            {consultation?.primaryDiag ?? 'Routine Screening'} (
            {consultation?.icdCode ?? 'Z11.3'}) •{' '}
            <strong>Next Scheduled Review:</strong>{' '}
            {consultation?.followUpDate ?? '28 Dec 2026'}.
          </p>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={handlePrintSummary}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Summary
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. Higher Alerts Modal                                                     */
/* -------------------------------------------------------------------------- */
export const HigherAlertsModal: React.FC<{
  patient: Patient;
  diagnosis: string;
  alerts: EmrAlertItem[];
  onAcknowledge: (id: string) => void;
  onEscalate: (id: string) => void;
  onDismiss: (id: string) => void;
  onAddAlert: (title: string, detail: string, level: EmrAlertItem['level']) => void;
  onClose: () => void;
  onShowToast: (msg: string) => void;
}> = ({
  patient,
  diagnosis,
  alerts,
  onAcknowledge,
  onEscalate,
  onDismiss,
  onAddAlert,
  onClose,
  onShowToast,
}) => {
  const [filter, setFilter] = useState<'All' | 'Critical' | 'Warning' | 'Info'>(
    'All'
  );
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [level, setLevel] = useState<EmrAlertItem['level']>('Warning');

  const criticalCount = alerts.filter((a) => a.level === 'Critical').length;
  const warningCount = alerts.filter((a) => a.level === 'Warning').length;
  const infoCount = alerts.filter((a) => a.level === 'Info').length;
  const ackCount = alerts.filter((a) => a.acknowledged).length;

  const visibleAlerts = alerts.filter(
    (a) => filter === 'All' || a.level === filter
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="soft-card w-full max-w-3xl max-h-[90vh] overflow-y-auto p-5 space-y-4 shadow-2xl text-xs">
        <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">
                Higher Alerts
              </h2>
              <div className="text-[11px] text-slate-500">
                Sexual health red-flag warnings, precautions &amp; active
                clinical escalations
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setAdding((a) => !a)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white font-semibold cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Alert
            </button>
            <button
              onClick={onClose}
              className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded-2xl bg-slate-50/70 border border-slate-100">
          <div>
            <div className="text-[10px] text-slate-400">Patient</div>
            <div className="font-bold text-slate-800">{patient.name}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Primary Diagnosis</div>
            <div className="font-bold text-slate-800 truncate">{diagnosis}</div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Critical Flags</div>
            <div className="font-bold text-rose-600">
              {criticalCount} Critical
            </div>
          </div>
          <div>
            <div className="text-[10px] text-slate-400">Reviewed</div>
            <div className="font-bold text-emerald-700">
              {ackCount} / {alerts.length} Acknowledged
            </div>
          </div>
        </div>

        {adding && (
          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Alert title (e.g., Partner Screening)"
                className="soft-input sm:col-span-2 px-3 py-1.5 text-xs"
              />
              <select
                value={level}
                onChange={(e) =>
                  setLevel(e.target.value as EmrAlertItem['level'])
                }
                className="soft-input px-2.5 py-1.5 text-xs"
              >
                <option value="Critical">Critical Red Flag</option>
                <option value="Warning">Warning Monitor</option>
                <option value="Info">Clinical Precaution</option>
              </select>
            </div>
            <input
              type="text"
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder="Clinical instructions or escalation notes..."
              className="soft-input w-full px-3 py-1.5 text-xs"
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setAdding(false)}
                className="px-3 py-1 text-slate-500 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (!title.trim()) return;
                  onAddAlert(
                    title.trim(),
                    detail.trim() || 'Follow-up clinical monitoring required.',
                    level
                  );
                  setTitle('');
                  setDetail('');
                  setAdding(false);
                }}
                className="px-3.5 py-1 rounded-lg bg-sky-500 text-white font-semibold cursor-pointer"
              >
                Save Alert
              </button>
            </div>
          </div>
        )}

        {/* Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: 'All', label: `All (${alerts.length})` },
              { id: 'Critical', label: `Critical (${criticalCount})` },
              { id: 'Warning', label: `Warning (${warningCount})` },
              { id: 'Info', label: `Info (${infoCount})` },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={`px-3 py-1 rounded-full font-semibold cursor-pointer ${
                filter === t.id
                  ? 'bg-sky-500 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Alert Cards */}
        <div className="space-y-2.5">
          {visibleAlerts.map((al) => {
            const cardStyle =
              al.level === 'Critical'
                ? 'bg-rose-50/70 border-rose-200'
                : al.level === 'Warning'
                  ? 'bg-amber-50/70 border-amber-200'
                  : 'bg-emerald-50/70 border-emerald-200';
            const badgeStyle =
              al.level === 'Critical'
                ? 'bg-rose-600 text-white'
                : al.level === 'Warning'
                  ? 'bg-amber-500 text-white'
                  : 'bg-teal-600 text-white';
            const badgeText =
              al.level === 'Critical'
                ? 'CRITICAL RED FLAG'
                : al.level === 'Warning'
                  ? 'WARNING MONITOR'
                  : 'CLINICAL PRECAUTION';

            return (
              <div
                key={al.id}
                className={`p-3.5 rounded-2xl border ${cardStyle} space-y-2.5`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-800">
                        {al.title}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${badgeStyle}`}
                      >
                        {badgeText}
                      </span>
                    </div>
                    <p className="text-slate-600 mt-1">{al.detail}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2">
                  <button
                    onClick={() => onAcknowledge(al.id)}
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-xl border text-xs font-medium cursor-pointer ${
                      al.acknowledged
                        ? 'bg-emerald-600 text-white border-emerald-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {al.acknowledged ? 'Acknowledged' : 'Acknowledge'}
                  </button>

                  {al.level !== 'Critical' && (
                    <button
                      onClick={() => onEscalate(al.id)}
                      className="inline-flex items-center gap-1 px-3 py-1 rounded-xl border border-rose-200 bg-white text-rose-600 hover:bg-rose-50 text-xs font-medium cursor-pointer"
                    >
                      <ArrowUpCircle className="w-3.5 h-3.5" />
                      Escalate to Critical
                    </button>
                  )}

                  <button
                    onClick={() => onDismiss(al.id)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 text-xs font-medium cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Resolve &amp; Dismiss
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            onClick={() => {
              downloadTextFile(
                `Alerts_${patient.id}.txt`,
                alerts
                  .map(
                    (a) =>
                      `[${a.level}] ${a.title} (${a.acknowledged ? 'Ack' : 'Unack'}): ${a.detail}`
                  )
                  .join('\n')
              );
              onShowToast(`Exported Alerts_${patient.id}.txt`);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Alerts
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
