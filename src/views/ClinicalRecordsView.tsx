import React, { useEffect, useMemo, useState } from 'react';
import {
  Search,
  FileText,
  User,
  ClipboardList,
  Stethoscope,
  HeartHandshake,
  FlaskConical,
  Tag,
  Pill,
  HeartPulse,
  CalendarCheck,
  Lock,
  History,
  Download,
  Eye,
  X,
} from 'lucide-react';
import type {
  ClinicalRecord,
  ConsultationRecord,
  DepartmentPage,
  Investigation,
  Patient,
} from '../types';
import { StatusBadge } from '../components/StatusBadge';
import { downloadTextFile } from '../utils/exportUtils';

interface ClinicalRecordsViewProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (id: string) => void;
  records: ClinicalRecord[];
  investigations: Investigation[];
  consultations: Record<string, ConsultationRecord>;
  onNavigate: (page: DepartmentPage) => void;
  onShowToast: (msg: string) => void;
}

const RECORD_TABS = [
  'All Records',
  'Consultations',
  'Investigations',
  'Diagnoses',
  'Prescriptions',
  'Treatments',
  'Follow-ups',
] as const;

export const ClinicalRecordsView: React.FC<ClinicalRecordsViewProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
  records,
  investigations,
  consultations,
  onNavigate,
  onShowToast,
}) => {
  const [searchBy, setSearchBy] = useState<'UHID' | 'Name'>('UHID');
  const [searchVal, setSearchVal] = useState(selectedPatientId);
  const [activeSideNav, setActiveSideNav] = useState('Clinical Records');
  const [activeSubTab, setActiveSubTab] =
    useState<(typeof RECORD_TABS)[number]>('All Records');
  const [viewingRecord, setViewingRecord] = useState<ClinicalRecord | null>(
    null
  );
  const [auditOpen, setAuditOpen] = useState(false);

  useEffect(() => {
    setSearchVal(selectedPatientId);
  }, [selectedPatientId]);

  const patient =
    patients.find((p) => p.id === selectedPatientId) ?? patients[0];

  const handleSearch = () => {
    const q = searchVal.trim().toLowerCase();
    const match = patients.find((p) =>
      searchBy === 'UHID'
        ? p.id.toLowerCase() === q
        : p.name.toLowerCase().includes(q)
    );
    if (match) {
      onSelectPatient(match.id);
      onShowToast(`Loaded clinical records for ${match.name} (${match.id}).`);
    } else {
      onShowToast('No matching patient found.');
    }
  };

  const patientRecords = useMemo(() => {
    const base = records.filter((r) => r.patientId === patient.id);
    if (base.length > 0) return base;
    return [
      {
        id: `CR-${patient.id}`,
        patientId: patient.id,
        date: patient.lastVisit,
        recordType: 'Consultation' as const,
        doctor: patient.doctor,
        summary:
          patient.relevantHistory ||
          `Registered and evaluated by ${patient.doctor}.`,
      },
    ];
  }, [records, patient]);

  const filteredRecords = useMemo(() => {
    return patientRecords.filter((r) => {
      if (activeSideNav === 'Consultation History')
        return r.recordType === 'Consultation';
      if (activeSideNav === 'Sexual Health Assessment')
        return r.recordType === 'Sexual Health Assessment';
      if (activeSideNav === 'Investigation Reports')
        return r.recordType === 'Investigation';
      if (activeSideNav === 'Diagnosis History')
        return r.recordType === 'Diagnosis';
      if (activeSideNav === 'Prescription History')
        return r.recordType === 'Prescription';
      if (activeSideNav === 'Treatment History')
        return r.recordType === 'Treatment';
      if (activeSideNav === 'Follow-up History')
        return r.recordType === 'Follow-up';

      if (activeSubTab === 'All Records') return true;
      if (activeSubTab === 'Consultations')
        return r.recordType === 'Consultation';
      if (activeSubTab === 'Investigations')
        return r.recordType === 'Investigation';
      if (activeSubTab === 'Diagnoses') return r.recordType === 'Diagnosis';
      if (activeSubTab === 'Prescriptions')
        return r.recordType === 'Prescription';
      if (activeSubTab === 'Treatments') return r.recordType === 'Treatment';
      if (activeSubTab === 'Follow-ups') return r.recordType === 'Follow-up';
      return true;
    });
  }, [patientRecords, activeSubTab, activeSideNav]);

  const patientInvestigations = investigations.filter(
    (i) => i.patientId === patient.id
  );
  const patientConsultation = consultations[patient.id];

  const handleDownloadSummary = () => {
    const lines = [
      `BLOOMLIFE HOSPITAL — CLINICAL RECORD SUMMARY`,
      `Patient: ${patient.name} (UHID: ${patient.id})`,
      `Age/Gender: ${patient.age} Years / ${patient.gender}`,
      `Assigned Doctor: ${patient.doctor}`,
      `---------------------------------------------`,
      ...patientRecords.map(
        (r) => `[${r.date}] (${r.recordType}) ${r.id} — ${r.summary}`
      ),
    ].join('\n');
    downloadTextFile(`Clinical_History_${patient.id}.txt`, lines);
    onShowToast(`Downloaded Clinical_History_${patient.id}.txt`);
  };

  const sideNavItems = [
    { label: 'Clinical Records', icon: <FileText className="w-4 h-4" /> },
    { label: 'Personal Details', icon: <User className="w-4 h-4" /> },
    { label: 'Medical History', icon: <ClipboardList className="w-4 h-4" /> },
    { label: 'Consultation History', icon: <Stethoscope className="w-4 h-4" /> },
    {
      label: 'Sexual Health Assessment',
      icon: <HeartHandshake className="w-4 h-4" />,
    },
    { label: 'Investigation Reports', icon: <FlaskConical className="w-4 h-4" /> },
    { label: 'Diagnosis History', icon: <Tag className="w-4 h-4" /> },
    { label: 'Prescription History', icon: <Pill className="w-4 h-4" /> },
    { label: 'Treatment History', icon: <HeartPulse className="w-4 h-4" /> },
    { label: 'Follow-up History', icon: <CalendarCheck className="w-4 h-4" /> },
  ];

  const recordTypeBadge = (type: ClinicalRecord['recordType']) => {
    const map: Record<ClinicalRecord['recordType'], string> = {
      Consultation: 'bg-sky-50 text-sky-700 border-sky-200/60',
      Investigation: 'bg-violet-50 text-violet-700 border-violet-200/60',
      Diagnosis: 'bg-amber-50 text-amber-700 border-amber-200/60',
      Prescription: 'bg-rose-50 text-rose-700 border-rose-200/60',
      Treatment: 'bg-emerald-50 text-emerald-700 border-emerald-200/60',
      'Follow-up': 'bg-cyan-50 text-cyan-700 border-cyan-200/60',
      'Sexual Health Assessment':
        'bg-purple-50 text-purple-700 border-purple-200/60',
    };
    return (
      <span
        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${map[type]}`}
      >
        {type}
      </span>
    );
  };

  return (
    <div className="space-y-4">
      <div className="soft-card p-3.5 flex flex-wrap items-center gap-3">
        <span className="text-xs font-semibold text-slate-600">Search By</span>
        <select
          value={searchBy}
          onChange={(e) => setSearchBy(e.target.value as 'UHID' | 'Name')}
          className="soft-input px-3 py-1.5 text-xs w-28"
        >
          <option value="UHID">UHID</option>
          <option value="Name">Name</option>
        </select>
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchVal}
            onChange={(e) => setSearchVal(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            className="soft-input w-full pl-8 pr-3 py-1.5 text-xs"
          />
        </div>
        <button
          onClick={handleSearch}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" />
          Search
        </button>

        <div className="ml-auto flex items-center gap-2 text-xs">
          <span className="text-slate-400">Quick Select:</span>
          <select
            value={patient.id}
            onChange={(e) => onSelectPatient(e.target.value)}
            className="soft-input px-2.5 py-1.5 text-xs font-medium"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.id} — {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-3 soft-card p-4 space-y-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div
                className={`w-10 h-10 rounded-full ${patient.avatarBg} ${patient.avatarText} flex items-center justify-center text-sm font-bold`}
              >
                {patient.name.charAt(0)}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800">
                  {patient.name}
                </div>
                <div className="text-[11px] text-slate-500">
                  UHID: {patient.id}
                </div>
              </div>
            </div>
            <StatusBadge status={patient.status} />
          </div>

          <div className="grid grid-cols-2 gap-y-2 text-xs pb-3 border-b border-slate-100">
            <span className="text-slate-400">Age</span>
            <span className="font-semibold text-slate-700">
              {patient.age} Years
            </span>
            <span className="text-slate-400">Gender</span>
            <span className="font-semibold text-slate-700">
              {patient.gender}
            </span>
            <span className="text-slate-400">Mobile</span>
            <span className="font-semibold text-slate-700">
              {patient.mobile}
            </span>
            <span className="text-slate-400">Blood Group</span>
            <span className="font-semibold text-slate-700">
              {patient.bloodGroup}
            </span>
            <span className="text-slate-400">Marital Status</span>
            <span className="font-semibold text-slate-700">
              {patient.maritalStatus}
            </span>
          </div>

          <nav className="space-y-1">
            {sideNavItems.map((item) => {
              const active = activeSideNav === item.label;
              return (
                <button
                  key={item.label}
                  onClick={() => {
                    setActiveSideNav(item.label);
                    setActiveSubTab('All Records');
                  }}
                  className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-sky-50 text-sky-700 font-semibold border border-sky-100'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span className={active ? 'text-sky-600' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="lg:col-span-9 soft-card p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-sky-600" />
              <h2 className="text-base font-bold text-slate-800">
                {activeSideNav} — {patient.name} ({patient.id})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => onNavigate('consultation')}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold shadow-2xs cursor-pointer"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                Open Consultation
              </button>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-xs font-medium">
                <Lock className="w-3.5 h-3.5" />
                Access: Authorized
              </span>
              <button
                onClick={() => setAuditOpen(true)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <History className="w-3.5 h-3.5" />
                View Audit History
              </button>
              <button
                onClick={handleDownloadSummary}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Summary
              </button>
            </div>
          </div>

          {activeSideNav === 'Personal Details' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 p-4 rounded-xl bg-slate-50/70 border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block">Full Name</span>
                <span className="font-semibold text-slate-800">{patient.name}</span>
              </div>
              <div>
                <span className="text-slate-400 block">UHID</span>
                <span className="font-semibold text-slate-800">{patient.id}</span>
              </div>
              <div>
                <span className="text-slate-400 block">DOB / Age</span>
                <span className="font-semibold text-slate-800">
                  {patient.dob} ({patient.age} Y)
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Mobile</span>
                <span className="font-semibold text-slate-800">{patient.mobile}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Email</span>
                <span className="font-semibold text-slate-800">
                  {patient.email ?? 'Not provided'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Assigned Doctor</span>
                <span className="font-semibold text-slate-800">{patient.doctor}</span>
              </div>
            </div>
          ) : activeSideNav === 'Medical History' ? (
            <div className="space-y-3 p-4 rounded-xl bg-slate-50/70 border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 block">Existing Conditions</span>
                <span className="font-semibold text-slate-800">
                  {patient.medicalConditions || 'None reported'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Current Medications</span>
                <span className="font-semibold text-slate-800">
                  {patient.medications || 'None'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Drug Allergies</span>
                <span className="font-semibold text-slate-800">
                  {patient.allergies || 'No known drug allergies'}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Clinical Notes</span>
                <span className="font-medium text-slate-700">
                  {patient.relevantHistory ||
                    patientConsultation?.clinicalNotes ||
                    'No additional history.'}
                </span>
              </div>
            </div>
          ) : (
            <>
              {activeSideNav === 'Clinical Records' && (
                <div className="flex items-center gap-1 overflow-x-auto border-b border-slate-100 pb-1">
                  {RECORD_TABS.map((tab) => {
                    const active = activeSubTab === tab;
                    return (
                      <button
                        key={tab}
                        onClick={() => setActiveSubTab(tab)}
                        className={`px-3 py-2 text-xs font-medium whitespace-nowrap rounded-t-lg border-b-2 transition-colors cursor-pointer ${
                          active
                            ? 'bg-sky-50/70 text-sky-700 border-sky-500 font-semibold'
                            : 'text-slate-500 border-transparent hover:bg-slate-50'
                        }`}
                      >
                        {tab}
                      </button>
                    );
                  })}
                </div>
              )}

              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase">
                      <th className="py-3 px-3">Record ID</th>
                      <th className="py-3 px-3">Date</th>
                      <th className="py-3 px-3">Record Type</th>
                      <th className="py-3 px-3">Doctor</th>
                      <th className="py-3 px-3">Description / Summary</th>
                      <th className="py-3 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[13px]">
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-8 text-center text-slate-400 text-xs"
                        >
                          No records found in this category for {patient.name}.
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((rec) => (
                        <tr key={rec.id} className="hover:bg-slate-50/80">
                          <td className="py-2.5 px-3 font-medium text-slate-700 whitespace-nowrap">
                            {rec.id}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                            {rec.date}
                          </td>
                          <td className="py-2.5 px-3">
                            {recordTypeBadge(rec.recordType)}
                          </td>
                          <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                            {rec.doctor}
                          </td>
                          <td className="py-2.5 px-3 text-slate-700">
                            {rec.summary}
                          </td>
                          <td className="py-2.5 px-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                onClick={() => setViewingRecord(rec)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-sky-50 text-xs font-medium text-slate-700 cursor-pointer"
                              >
                                <Eye className="w-3 h-3" />
                                View
                              </button>
                              <button
                                onClick={() => {
                                  downloadTextFile(
                                    `${rec.id}_${patient.id}.txt`,
                                    `Record: ${rec.id}\nPatient: ${patient.name} (${patient.id})\nDate: ${rec.date}\nType: ${rec.recordType}\nDoctor: ${rec.doctor}\nSummary: ${rec.summary}`
                                  );
                                  onShowToast(`Downloaded ${rec.id}.txt`);
                                }}
                                className="p-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-500 cursor-pointer"
                              >
                                <Download className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>

              {patientInvestigations.length > 0 && (
                <div className="p-3 rounded-xl bg-violet-50/40 border border-violet-100 text-xs flex flex-wrap items-center justify-between gap-2">
                  <span className="text-slate-700">
                    <strong>{patientInvestigations.length}</strong> lab
                    investigation(s) linked to {patient.name}.
                  </span>
                  <span className="text-violet-700 font-medium">
                    Latest: {patientInvestigations[0].testName} (
                    {patientInvestigations[0].status})
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {viewingRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-md p-5 space-y-3 shadow-xl text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-800">
                Clinical Record — {viewingRecord.id}
              </span>
              <button
                onClick={() => setViewingRecord(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2">
              <div>
                <span className="text-slate-400">Patient:</span>{' '}
                <strong className="text-slate-800">
                  {patient.name} ({patient.id})
                </strong>
              </div>
              <div>
                <span className="text-slate-400">Date:</span>{' '}
                <strong className="text-slate-800">{viewingRecord.date}</strong>
              </div>
              <div>
                <span className="text-slate-400">Doctor:</span>{' '}
                <strong className="text-slate-800">
                  {viewingRecord.doctor}
                </strong>
              </div>
              <div>
                <span className="text-slate-400">Type:</span>{' '}
                {recordTypeBadge(viewingRecord.recordType)}
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-slate-700">
                {viewingRecord.summary}
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setViewingRecord(null)}
                className="px-4 py-1.5 rounded-xl bg-sky-500 text-white font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {auditOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-md p-5 space-y-3 shadow-xl text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-800">
                Access Audit Log — {patient.id}
              </span>
              <button
                onClick={() => setAuditOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-2 text-slate-600">
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <strong>21 Dec 2026, 10:45 AM</strong> — Viewed by Dr. Smith
                (Authorized)
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <strong>21 Dec 2026, 09:30 AM</strong> — Lab result updated by
                Dr. Lab Analyst
              </div>
              <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-100">
                <strong>18 Dec 2026, 11:15 AM</strong> — Record created by Dr.
                John
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                onClick={() => setAuditOpen(false)}
                className="px-4 py-1.5 rounded-xl bg-sky-500 text-white font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
