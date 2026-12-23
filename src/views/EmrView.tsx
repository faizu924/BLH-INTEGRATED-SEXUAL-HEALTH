import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  User,
  Stethoscope,
  Calendar,
  Activity,
  FlaskConical,
  Pill,
  Heart,
  FileText,
  Camera,
  Send,
  Plus,
  Clock,
  ShieldCheck,
  MessageCircle,
  Mic,
} from 'lucide-react';
import type {
  Appointment,
  ClinicalRecord,
  ConsultationRecord,
  DepartmentPage,
  Investigation,
  MedicationItem,
  Patient,
} from '../types';
import { StatusBadge } from '../components/StatusBadge';
import {
  HigherAlertsModal,
  LabTestModal,
  PrescriptionModal,
  VisitSummaryModal,
  type EmrAlertItem,
} from '../components/EmrModals';
import { downloadTextFile } from '../utils/exportUtils';

interface EmrViewProps {
  patients: Patient[];
  selectedPatientId: string;
  onSelectPatient: (id: string) => void;
  records: ClinicalRecord[];
  investigations: Investigation[];
  consultations: Record<string, ConsultationRecord>;
  appointments: Appointment[];
  onSaveConsultation: (record: ConsultationRecord, complete: boolean) => void;
  onNavigate: (page: DepartmentPage) => void;
  onShowToast: (msg: string) => void;
}

export const EmrView: React.FC<EmrViewProps> = ({
  patients,
  selectedPatientId,
  onSelectPatient,
  records,
  investigations,
  consultations,
  appointments,
  onSaveConsultation,
  onNavigate,
  onShowToast,
}) => {
  const patient =
    patients.find((p) => p.id === selectedPatientId) ?? patients[0];
  const consultation = consultations[patient.id];

  const patientInvestigations = useMemo(
    () => investigations.filter((i) => i.patientId === patient.id),
    [investigations, patient.id]
  );

  const patientAppointments = useMemo(
    () => appointments.filter((a) => a.patientId === patient.id),
    [appointments, patient.id]
  );

  const patientRecords = useMemo(
    () => records.filter((r) => r.patientId === patient.id),
    [records, patient.id]
  );

  // Interactive Alerts & Modals
  const [alertsByPatient, setAlertsByPatient] = useState<
    Record<string, EmrAlertItem[]>
  >({});
  const [labModalOpen, setLabModalOpen] = useState(false);
  const [rxModalOpen, setRxModalOpen] = useState(false);
  const [visitSummaryModalOpen, setVisitSummaryModalOpen] = useState(false);
  const [alertsModalOpen, setAlertsModalOpen] = useState(false);

  const defaultAlerts: EmrAlertItem[] = useMemo(() => {
    const list: EmrAlertItem[] = [];
    if (
      patient.allergies &&
      !patient.allergies.toLowerCase().includes('no known') &&
      patient.allergies.toLowerCase() !== 'none'
    ) {
      list.push({
        id: `al-allergy-${patient.id}`,
        title: `Allergy Alert: ${patient.allergies}`,
        detail: 'Verify antimicrobial selection before prescribing.',
        level: 'Critical',
        acknowledged: false,
      });
    }
    const pendingInv = patientInvestigations.find(
      (i) => i.status === 'Pending'
    );
    if (pendingInv) {
      list.push({
        id: `al-lab-${patient.id}`,
        title: `Pending Lab: ${pendingInv.testName}`,
        detail: `Ordered on ${pendingInv.orderDate}. Review result on receipt.`,
        level: 'Warning',
        acknowledged: false,
      });
    }
    list.push({
      id: `al-conf-${patient.id}`,
      title: 'Confidentiality Protocol Active',
      detail:
        'Follow Integrated Sexual Health privacy & counselling guidelines.',
      level: 'Info',
      acknowledged: false,
    });
    return list;
  }, [patient, patientInvestigations]);

  const activeAlerts = alertsByPatient[patient.id] ?? defaultAlerts;

  const updatePatientAlerts = (
    updater: (list: EmrAlertItem[]) => EmrAlertItem[]
  ) => {
    setAlertsByPatient((prev) => ({
      ...prev,
      [patient.id]: updater(prev[patient.id] ?? defaultAlerts),
    }));
  };

  const [messages, setMessages] = useState<
    Record<string, { sender: string; text: string; time: string }[]>
  >({});
  const [msgInput, setMsgInput] = useState('');

  // Patient Vitals state & modal
  const [vitalsByPatient, setVitalsByPatient] = useState<
    Record<
      string,
      {
        bp: string;
        pulse: string;
        weight: string;
        temp: string;
        bmi: string;
        spo2: string;
        height: string;
        respRate: string;
      }
    >
  >({});
  const [vitalsModalOpen, setVitalsModalOpen] = useState(false);

  const currentVitals = vitalsByPatient[patient.id] ?? {
    bp: '118/76',
    pulse: '74',
    weight: '70',
    temp: '98.4',
    bmi: '23.1',
    spo2: '99',
    height: '174',
    respRate: '16',
  };

  const [editVitals, setEditVitals] = useState(currentVitals);

  const openVitalsModal = () => {
    setEditVitals(currentVitals);
    setVitalsModalOpen(true);
  };

  const handleSaveVitals = () => {
    setVitalsByPatient((prev) => ({
      ...prev,
      [patient.id]: editVitals,
    }));
    setVitalsModalOpen(false);
    onShowToast(`Updated today's vitals for ${patient.name}.`);
  };

  // Today's Consultation Form Modal State
  const [consultModalOpen, setConsultModalOpen] = useState(false);
  const [modalBp, setModalBp] = useState('118/76');
  const [modalWeight, setModalWeight] = useState('70.0');
  const [modalPulse, setModalPulse] = useState('74');
  const [modalTemp, setModalTemp] = useState('98.4');
  const [modalDiag, setModalDiag] = useState('');
  const [modalMeds, setModalMeds] = useState<MedicationItem[]>([]);
  const [modalReferral, setModalReferral] = useState(false);
  const [modalAdvice, setModalAdvice] = useState('');
  const [modalNextVisit, setModalNextVisit] = useState('28 Dec 2026');
  const [labChecks, setLabChecks] = useState<Record<string, boolean>>({
    'HIV 1 & 2 Antibody': true,
    'Syphilis (VDRL)': true,
    'Chlamydia & Gonorrhoea (NAAT)': false,
  });
  const [newTestInput, setNewTestInput] = useState('');
  const [addingTest, setAddingTest] = useState(false);
  const [counsellingChecks, setCounsellingChecks] = useState<
    Record<string, boolean>
  >({
    'HIV Pre/Post Counselling': true,
    'Partner Notification': false,
    'Contraception Guidance': false,
  });
  const [vaccineChecks, setVaccineChecks] = useState<Record<string, boolean>>({
    'Hepatitis B': true,
    'HPV Vaccine': true,
    'PrEP Eligibility': false,
  });

  const openConsultModal = () => {
    setModalDiag(
      consultation?.clinicalNotes ||
        `${consultation?.primaryDiag ?? 'Sexual Health Evaluation'} — ${
          patient.relevantHistory || 'STI screening advised.'
        }`
    );
    setModalMeds(
      consultation?.medications.length
        ? consultation.medications.map((m) => ({ ...m }))
        : [
            {
              id: '1',
              medication: 'Doxycycline',
              dosage: '100 mg',
              frequency: 'BD',
              duration: '7 Days',
            },
          ]
    );
    setModalReferral(consultation?.referralRequired ?? false);
    setModalAdvice(
      consultation?.doctorInstructions ||
        'Complete medication course, abstain until results reviewed, safe practices advised.'
    );
    setModalNextVisit(consultation?.followUpDate || '28 Dec 2026');
    setConsultModalOpen(true);
  };

  const handleSaveConsultModal = () => {
    const updated: ConsultationRecord = {
      patientId: patient.id,
      consultationType:
        consultation?.consultationType ?? 'Sexual Health Consultation',
      appointmentDate:
        consultation?.appointmentDate ?? '21 Dec 2026, 10:15 AM',
      primaryComplaint:
        consultation?.primaryComplaint ?? 'Sexual health evaluation',
      duration: consultation?.duration ?? '1 Week',
      severity: consultation?.severity ?? 'Mild',
      symptoms: consultation?.symptoms ?? '',
      prevTreatment: consultation?.prevTreatment ?? '',
      sexualHistory: consultation?.sexualHistory ?? '',
      exposureHistory: consultation?.exposureHistory ?? '',
      prevSti: consultation?.prevSti ?? 'No',
      protectionHistory:
        consultation?.protectionHistory ?? 'Occasional condom use',
      reproConcerns: consultation?.reproConcerns ?? '',
      clinicalConcerns: consultation?.clinicalConcerns ?? '',
      genExam: `BP ${modalBp}, Pulse ${modalPulse}, Wt ${modalWeight} kg, Temp ${modalTemp} °F`,
      physExam: consultation?.physExam ?? '',
      examFindings: consultation?.examFindings ?? '',
      examConsent: true,
      primaryDiag: consultation?.primaryDiag ?? 'Urethritis',
      secondaryDiag: consultation?.secondaryDiag ?? 'Suspected STI',
      icdCode: consultation?.icdCode ?? 'N34.1',
      clinicalNotes: modalDiag,
      treatmentRec: modalAdvice,
      counselling: Object.values(counsellingChecks).some(Boolean),
      invRequired: Object.values(labChecks).some(Boolean),
      referralRequired: modalReferral,
      medications: modalMeds,
      followUpRequired: true,
      followUpDate: modalNextVisit,
      doctorInstructions: modalAdvice,
    };
    onSaveConsultation(updated, true);
    setConsultModalOpen(false);
  };

  const handlePrintRx = () => {
    const rx = [
      `BLOOMLIFE HOSPITAL — INTEGRATED SEXUAL HEALTH PRESCRIPTION`,
      `Patient: ${patient.name} (UHID: ${patient.id}) | Doctor: ${patient.doctor}`,
      `Date: 21 Dec 2026 | BP: ${modalBp} | Weight: ${modalWeight} kg`,
      `------------------------------------------------------------`,
      `Assessment: ${modalDiag}`,
      `Medications:`,
      ...modalMeds.map(
        (m, i) =>
          `  ${i + 1}. ${m.medication} — ${m.dosage} (${m.frequency}) for ${m.duration}`
      ),
      `Advice: ${modalAdvice}`,
      `Next Visit: ${modalNextVisit}`,
    ].join('\n');
    downloadTextFile(`Rx_${patient.id}.txt`, rx);
    onShowToast(`Generated Rx_${patient.id}.txt for printing.`);
  };

  const handleSendMessage = () => {
    if (!msgInput.trim()) return;
    setMessages((prev) => ({
      ...prev,
      [patient.id]: [
        ...(prev[patient.id] ?? []),
        {
          sender: patient.doctor,
          text: msgInput.trim(),
          time: 'Just now',
        },
      ],
    }));
    setMsgInput('');
  };

  const nextApt = patientAppointments.find(
    (a) => a.status === 'Scheduled' || a.status === 'Confirmed'
  );

  const timelineSteps = [
    {
      date: patient.registrationDate,
      title: 'Initial Consultation',
      sub: 'Baseline checkup',
      status: 'Completed',
      border: 'border-emerald-200',
      badge: 'bg-emerald-50 text-emerald-700',
      dot: 'bg-teal-600',
      icon: <User className="w-3.5 h-3.5 text-white" />,
    },
    {
      date: patient.lastVisit,
      title: 'Sexual Health',
      sub: 'Risk & counselling',
      status: 'Completed',
      border: 'border-rose-200',
      badge: 'bg-rose-50 text-rose-700',
      dot: 'bg-rose-500',
      icon: <Heart className="w-3.5 h-3.5 text-white" />,
    },
    {
      date: patientInvestigations[0]?.orderDate ?? patient.lastVisit,
      title: 'Lab Test',
      sub: patientInvestigations[0]?.testName ?? 'STI Screening',
      status: patientInvestigations[0]?.status ?? 'Completed',
      border: 'border-violet-200',
      badge: 'bg-violet-50 text-violet-700',
      dot: 'bg-violet-600',
      icon: <FlaskConical className="w-3.5 h-3.5 text-white" />,
    },
    {
      date: '21 Dec 2026',
      title: 'Report Review',
      sub: 'Results discussed',
      status: 'Reviewed',
      border: 'border-amber-200',
      badge: 'bg-amber-50 text-amber-700',
      dot: 'bg-amber-500',
      icon: <FileText className="w-3.5 h-3.5 text-white" />,
    },
    {
      date: '21 Dec 2026',
      title: 'Treatment Plan',
      sub: consultation ? consultation.primaryDiag : 'Care advised',
      status: 'Active',
      border: 'border-sky-200',
      badge: 'bg-sky-50 text-sky-700',
      dot: 'bg-sky-600',
      icon: <Pill className="w-3.5 h-3.5 text-white" />,
    },
    {
      date: consultation?.followUpDate ?? '28 Dec 2026',
      title: 'Next Appointment',
      sub: 'Follow-up visit',
      status: 'Upcoming',
      border: 'border-emerald-200',
      badge: 'bg-emerald-50 text-emerald-700',
      dot: 'bg-emerald-500',
      icon: <Camera className="w-3.5 h-3.5 text-white" />,
    },
  ];

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => onNavigate('appointments')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 hover:text-sky-700 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Appointments
        </button>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Patient EMR:</span>
          <select
            value={patient.id}
            onChange={(e) => onSelectPatient(e.target.value)}
            className="soft-input px-2.5 py-1 text-xs font-medium"
          >
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Patient Banner Card */}
      <div className="soft-card px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className={`w-11 h-11 rounded-xl ${patient.avatarBg} ${patient.avatarText} flex items-center justify-center text-lg font-bold shrink-0`}
          >
            {patient.name.charAt(0)}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg font-bold text-slate-800 leading-tight">
                {patient.name}
              </h1>
              <StatusBadge status={patient.status} />
            </div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-[11px] text-slate-500 mt-0.5">
              <span>
                {patient.age} yrs – {patient.dob}
              </span>
              <span>•</span>
              <span>
                UHID <strong className="text-slate-700">{patient.id}</strong>
              </span>
              <span>•</span>
              <span>
                Blood group{' '}
                <strong className="text-slate-700">{patient.bloodGroup}</strong>
              </span>
              <span>•</span>
              <span className="font-medium text-slate-700">{patient.mobile}</span>
            </div>
          </div>
        </div>

        <button
          onClick={() => onNavigate('consultation')}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold shadow-2xs cursor-pointer"
        >
          <Stethoscope className="w-3.5 h-3.5" />
          Open Consultation
        </button>
      </div>

      {/* 3-Column Bento Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          <div
            onClick={openVitalsModal}
            className="soft-card p-3 space-y-2 cursor-pointer hover:border-sky-300 hover:shadow-md transition-all"
            title="Click to view & edit Vitals Details"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold tracking-wider uppercase text-slate-600">
                Vitals – Today
              </h2>
              <span className="text-[10px] font-medium text-sky-600">
                21 Dec • Details
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="p-2 rounded-xl bg-slate-50/70 border border-slate-100">
                <div className="text-[10px] text-slate-500">Blood pressure</div>
                <div className="text-base font-bold text-slate-800 leading-tight">
                  {currentVitals.bp}{' '}
                  <span className="text-[10px] font-normal text-slate-400">
                    mmHg
                  </span>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50/70 border border-slate-100">
                <div className="text-[10px] text-slate-500">Pulse</div>
                <div className="text-base font-bold text-slate-800 leading-tight">
                  {currentVitals.pulse}{' '}
                  <span className="text-[10px] font-normal text-slate-500">
                    bpm
                  </span>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50/70 border border-slate-100">
                <div className="text-[10px] text-slate-500">Weight</div>
                <div className="text-sm font-bold text-slate-800">
                  {currentVitals.weight}{' '}
                  <span className="text-[10px] font-normal text-slate-500">
                    kg
                  </span>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50/70 border border-slate-100">
                <div className="text-[10px] text-slate-500">Temperature</div>
                <div className="text-sm font-bold text-slate-800">
                  {currentVitals.temp}{' '}
                  <span className="text-[10px] font-normal text-slate-500">
                    °F
                  </span>
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50/70 border border-slate-100">
                <div className="text-[10px] text-slate-500">BMI</div>
                <div className="text-sm font-bold text-slate-800">
                  {currentVitals.bmi}
                </div>
              </div>
              <div className="p-2 rounded-xl bg-slate-50/70 border border-slate-100">
                <div className="text-[10px] text-slate-500">SpO2</div>
                <div className="text-sm font-bold text-slate-800">
                  {currentVitals.spo2}{' '}
                  <span className="text-[10px] font-normal text-slate-500">
                    %
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            onClick={() => setLabModalOpen(true)}
            className="soft-card p-3 space-y-2 cursor-pointer hover:border-sky-300 hover:shadow-md transition-all"
            title="Click to view Laboratory Test parameters"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold tracking-wider uppercase text-slate-600">
                Laboratory
              </h2>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate('investigations');
                }}
                className="text-[11px] font-semibold text-sky-600 hover:underline cursor-pointer"
              >
                View All
              </button>
            </div>

            <div className="space-y-2">
              {patientInvestigations.length === 0 ? (
                <p className="text-xs text-slate-400">No lab orders yet.</p>
              ) : (
                patientInvestigations.slice(0, 3).map((inv) => (
                  <div key={inv.id} className="flex items-start gap-2">
                    <div className="w-6 h-6 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0 mt-0.5">
                      <FlaskConical className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-slate-800 truncate">
                          {inv.testName}
                        </span>
                        <StatusBadge status={inv.status} />
                      </div>
                      <p className="text-[10px] text-slate-500 mt-0.5">
                        {inv.sample} •{' '}
                        {inv.testResult
                          ? `Result: ${inv.testResult}`
                          : `Ordered ${inv.orderDate}`}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div
            onClick={() => setRxModalOpen(true)}
            className="soft-card p-3 space-y-2.5 flex-1 flex flex-col justify-between cursor-pointer hover:border-sky-300 hover:shadow-md transition-all"
            title="Click to view full Prescription"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-bold tracking-wider uppercase text-slate-600">
                  Prescription
                </h2>
                <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                  Active Rx
                </span>
              </div>
              <div className="space-y-2">
                {consultation?.medications.length ? (
                  consultation.medications.map((med) => (
                    <div key={med.id} className="flex items-start gap-2">
                      <div className="w-6 h-6 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center shrink-0 mt-0.5">
                        <Pill className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <div className="text-xs font-semibold text-slate-800">
                          {med.medication} ({med.dosage})
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {med.frequency} for {med.duration}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex items-start gap-2">
                    <div className="w-6 h-6 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center shrink-0 mt-0.5">
                      <Pill className="w-3.5 h-3.5" />
                    </div>
                    <div className="text-xs text-slate-600">
                      {patient.medications || 'No active prescriptions recorded.'}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="p-2 rounded-xl bg-slate-50/80 border border-slate-100 text-[10px] text-slate-600">
                <span className="font-semibold text-slate-700">Allergies:</span>{' '}
                {patient.allergies || 'No known drug allergies'}
              </div>
              <div className="p-2 rounded-xl bg-sky-50/60 border border-sky-100 text-[10px] text-slate-600 leading-snug">
                Complete full course; abstain from unprotected intercourse until
                follow-up clearance.
              </div>
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN */}
        <div className="lg:col-span-6 space-y-3">
          <div
            onClick={openConsultModal}
            className="soft-card p-3 space-y-2.5 cursor-pointer hover:border-sky-300 hover:shadow-md transition-all"
            title="Click to open Today's Consultation Form"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold tracking-wider uppercase text-slate-600">
                Today Consultation Form
              </h2>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openConsultModal();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-[11px] font-semibold cursor-pointer shadow-2xs"
              >
                <Mic className="w-3.5 h-3.5" />
                Today Consultation
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
                  <User className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400">Patient</div>
                  <div className="text-xs font-semibold text-slate-800 truncate">
                    {patient.name}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    UHID: {patient.id}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                  <Stethoscope className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400">Doctor</div>
                  <div className="text-xs font-semibold text-slate-800 truncate">
                    {patient.doctor}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    Sexual Health
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                  <Calendar className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400">Appointment</div>
                  <div className="text-xs font-semibold text-slate-800">
                    {patientAppointments[0]?.time ?? '10:15 AM'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {patientAppointments[0]?.date ?? '21 Dec 2026'}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Activity className="w-3.5 h-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="text-[10px] text-slate-400">
                    Consultation Type
                  </div>
                  <div className="text-xs font-semibold text-slate-800 truncate">
                    {consultation?.consultationType ?? 'Sexual Health'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    OPD Consultation
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="soft-card p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-[11px] font-bold tracking-wider uppercase text-slate-600">
                  Consultation Timeline
                </h2>
                <p className="text-[10px] text-slate-400">
                  Your consultation visiting history
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2">
              {timelineSteps.map((step) => (
                <div
                  key={step.title}
                  className="flex flex-col items-center text-center gap-1.5"
                >
                  <div
                    className={`w-full p-2 rounded-xl bg-white border ${step.border} shadow-2xs space-y-0.5`}
                  >
                    <div className="text-[9px] text-slate-400">
                      {step.date}
                    </div>
                    <div className="text-[11px] font-bold text-slate-800 leading-tight truncate">
                      {step.title}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {step.sub}
                    </div>
                    <span
                      className={`inline-block px-1.5 py-0.5 rounded-full text-[9px] font-semibold whitespace-nowrap ${step.badge}`}
                    >
                      {step.status === 'Sample Collected'
                        ? 'Collected'
                        : step.status}
                    </span>
                  </div>
                  <div
                    className={`w-6 h-6 rounded-full ${step.dot} flex items-center justify-center shadow-xs`}
                  >
                    {step.icon}
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-0.5">
              <div className="p-2 rounded-xl bg-sky-50/70 border border-sky-100 text-xs">
                <div className="font-bold text-slate-800">
                  {String(patientRecords.length + 2).padStart(2, '0')}
                </div>
                <div className="text-[10px] text-slate-500">Total Visits</div>
              </div>
              <div className="p-2 rounded-xl bg-rose-50/70 border border-rose-100 text-xs">
                <div className="font-bold text-slate-800">04</div>
                <div className="text-[10px] text-slate-500">Consultations</div>
              </div>
              <div className="p-2 rounded-xl bg-violet-50/70 border border-violet-100 text-xs">
                <div className="font-bold text-slate-800">
                  {String(patientInvestigations.length).padStart(2, '0')}
                </div>
                <div className="text-[10px] text-slate-500">Lab Tests</div>
              </div>
              <div className="p-2 rounded-xl bg-amber-50/70 border border-amber-100 text-xs">
                <div className="font-bold text-slate-800">01</div>
                <div className="text-[10px] text-slate-500">
                  Reports Reviewed
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1 p-2 rounded-xl bg-emerald-50/80 border border-emerald-100 flex items-center gap-1.5 text-[10px] text-emerald-800 font-medium">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span>Confidential care</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="soft-card p-3 flex flex-col justify-between min-h-[145px]">
              <h2 className="text-[11px] font-bold tracking-wider uppercase text-slate-600">
                Next Appointment
              </h2>
              <div className="my-auto text-center py-2.5 px-3 rounded-xl bg-slate-50/70 border border-slate-100 space-y-1">
                <div className="text-base font-bold text-slate-800">
                  {nextApt?.date ?? consultation?.followUpDate ?? '28 Dec 2026'}
                </div>
                <div className="text-[11px] text-slate-500">
                  Follow-up – {nextApt?.time ?? '10:30 AM'} • Room 2
                </div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 text-[10px] font-medium">
                  • STI Result Review
                </span>
              </div>
            </div>

            <div className="soft-card p-3 flex flex-col justify-between min-h-[145px]">
              <div className="flex items-center justify-between">
                <h2 className="text-[11px] font-bold tracking-wider uppercase text-slate-600">
                  Messenger
                </h2>
                <MessageCircle className="w-3.5 h-3.5 text-slate-400" />
              </div>

              <div className="flex-1 my-1.5 space-y-1 max-h-20 overflow-y-auto text-xs">
                {(messages[patient.id] ?? []).length === 0 ? (
                  <p className="text-slate-400 text-[11px] pt-2 text-center">
                    Send a confidential clinical note...
                  </p>
                ) : (
                  (messages[patient.id] ?? []).map((m, i) => (
                    <div
                      key={i}
                      className="p-1.5 rounded-lg bg-sky-50/70 border border-sky-100 text-[11px] text-slate-700"
                    >
                      <span className="font-semibold text-sky-700">
                        {m.sender}:
                      </span>{' '}
                      {m.text}
                    </div>
                  ))
                )}
              </div>

              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="text"
                  value={msgInput}
                  onChange={(e) => setMsgInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Type a message..."
                  className="soft-input flex-1 px-2.5 py-1 text-xs"
                />
                <button
                  onClick={handleSendMessage}
                  className="p-1.5 rounded-lg bg-sky-500 hover:bg-sky-600 text-white cursor-pointer"
                  title="Send"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-3 flex flex-col gap-3">
          <div
            onClick={() => setAlertsModalOpen(true)}
            className="soft-card p-3 space-y-2 cursor-pointer hover:border-sky-300 hover:shadow-md transition-all"
            title="Click to manage Higher Alerts"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold tracking-wider uppercase text-slate-600">
                Higher Alerts
              </h2>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setAlertsModalOpen(true);
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500 hover:bg-sky-600 text-white text-[10px] font-semibold cursor-pointer"
              >
                <Plus className="w-3 h-3" />
                Add Alert
              </button>
            </div>

            <div className="space-y-1.5">
              {activeAlerts.slice(0, 2).map((al) => (
                <div
                  key={al.id}
                  className={`p-2.5 rounded-xl border space-y-0.5 ${
                    al.level === 'Critical'
                      ? 'bg-rose-50/80 border-rose-200/70'
                      : 'bg-amber-50/80 border-amber-200/70'
                  }`}
                >
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-800">
                    <Clock
                      className={`w-3 h-3 shrink-0 ${
                        al.level === 'Critical'
                          ? 'text-rose-600'
                          : 'text-amber-600'
                      }`}
                    />
                    <span className="truncate">{al.title}</span>
                  </div>
                  <p className="text-[10px] text-slate-600 leading-snug">
                    {al.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <div
            onClick={() => setVisitSummaryModalOpen(true)}
            className="soft-card p-3 space-y-2 cursor-pointer hover:border-sky-300 hover:shadow-md transition-all"
            title="Click to view Visit Summary"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[11px] font-bold tracking-wider uppercase text-slate-600">
                Visit Summary
              </h2>
              {consultation?.icdCode && (
                <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200/60 text-[10px] font-semibold">
                  ICD-10: {consultation.icdCode}
                </span>
              )}
            </div>
            <div className="p-2.5 rounded-xl bg-slate-50/70 border border-slate-100 text-[11px] text-slate-600 space-y-1">
              {consultation?.primaryDiag && (
                <div className="font-semibold text-slate-800">
                  {consultation.primaryDiag}
                </div>
              )}
              <p className="leading-snug">
                {consultation?.clinicalNotes ||
                  patient.relevantHistory ||
                  'No visit summary'}
              </p>
            </div>
          </div>

          <div
            onClick={() => setRxModalOpen(true)}
            className="soft-card p-3 space-y-2.5 flex-1 flex flex-col justify-between cursor-pointer hover:border-sky-300 hover:shadow-md transition-all"
            title="Click to view full Prescription"
          >
            <div className="space-y-2.5">
              <h2 className="text-[11px] font-bold tracking-wider uppercase text-slate-600">
                Sexual Health Assessment
              </h2>
              <div className="space-y-2 text-xs">
                <div>
                  <div className="text-[11px] font-bold text-slate-800">
                    Exposure &amp; Risk
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                    {consultation?.exposureHistory ||
                      'Routine preventive screening & barrier counselling.'}
                  </p>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-800">
                    Protection / Contraception
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                    {consultation?.protectionHistory ||
                      'Counselled on safe practices.'}
                  </p>
                </div>
                <div>
                  <div className="text-[11px] font-bold text-slate-800">
                    Previous STI History
                  </div>
                  <p className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                    {consultation?.prevSti ?? 'No'} •{' '}
                    {consultation?.clinicalConcerns ||
                      'Preventive screening & counselling.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="p-2 rounded-xl bg-violet-50/70 border border-violet-100 text-[10px] text-violet-800 leading-snug">
              <strong>Partner Care:</strong> Partner notification, safe
              practices, and follow-up screening discussed.
            </div>
          </div>
        </div>
      </div>

      {/* Today's Consultation Form Modal */}
      {consultModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-4xl max-h-[92vh] overflow-y-auto p-5 sm:p-6 shadow-2xl space-y-4">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-800">
                Today&apos;s consultation form
              </h2>
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-500">
                  21 Dec 2026 • {patient.id} • Visit #{patientRecords.length + 2}
                </span>
                <button
                  onClick={() => setConsultModalOpen(false)}
                  className="w-7 h-7 rounded-full border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Modal 2-Column Body */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left Form Fields */}
              <div className="lg:col-span-8 space-y-4 text-xs">
                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-1.5">
                    Vitals Recorded Today
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <input
                      type="text"
                      value={modalBp}
                      onChange={(e) => setModalBp(e.target.value)}
                      placeholder="BP"
                      className="soft-input px-3 py-2 text-xs font-mono"
                    />
                    <input
                      type="text"
                      value={modalWeight}
                      onChange={(e) => setModalWeight(e.target.value)}
                      placeholder="Weight"
                      className="soft-input px-3 py-2 text-xs font-mono"
                    />
                    <input
                      type="text"
                      value={modalPulse}
                      onChange={(e) => setModalPulse(e.target.value)}
                      placeholder="Pulse"
                      className="soft-input px-3 py-2 text-xs font-mono"
                    />
                    <input
                      type="text"
                      value={modalTemp}
                      onChange={(e) => setModalTemp(e.target.value)}
                      placeholder="Temp"
                      className="soft-input px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-1.5">
                    Assessment / Diagnosis
                  </label>
                  <textarea
                    rows={3}
                    value={modalDiag}
                    onChange={(e) => setModalDiag(e.target.value)}
                    placeholder="e.g., Urethritis (N34.1), suspected STI, lab panel advised..."
                    className="soft-input w-full px-3 py-2 text-xs"
                  />
                </div>

                <div className="space-y-2">
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-500">
                    Medications Prescribed Today
                  </label>
                  <div className="grid grid-cols-12 gap-2 text-[10px] font-semibold text-slate-400 uppercase px-1">
                    <span className="col-span-5">Drug</span>
                    <span className="col-span-2">Dose</span>
                    <span className="col-span-2">Frequency</span>
                    <span className="col-span-3">Duration</span>
                  </div>
                  <div className="space-y-2">
                    {modalMeds.map((med) => (
                      <div key={med.id} className="grid grid-cols-12 gap-2">
                        <input
                          type="text"
                          value={med.medication}
                          onChange={(e) =>
                            setModalMeds((prev) =>
                              prev.map((m) =>
                                m.id === med.id
                                  ? { ...m, medication: e.target.value }
                                  : m
                              )
                            )
                          }
                          className="soft-input col-span-5 px-2.5 py-1.5 text-xs font-mono"
                        />
                        <input
                          type="text"
                          value={med.dosage}
                          onChange={(e) =>
                            setModalMeds((prev) =>
                              prev.map((m) =>
                                m.id === med.id
                                  ? { ...m, dosage: e.target.value }
                                  : m
                              )
                            )
                          }
                          className="soft-input col-span-2 px-2.5 py-1.5 text-xs font-mono"
                        />
                        <input
                          type="text"
                          value={med.frequency}
                          onChange={(e) =>
                            setModalMeds((prev) =>
                              prev.map((m) =>
                                m.id === med.id
                                  ? { ...m, frequency: e.target.value }
                                  : m
                              )
                            )
                          }
                          className="soft-input col-span-2 px-2.5 py-1.5 text-xs font-mono"
                        />
                        <input
                          type="text"
                          value={med.duration}
                          onChange={(e) =>
                            setModalMeds((prev) =>
                              prev.map((m) =>
                                m.id === med.id
                                  ? { ...m, duration: e.target.value }
                                  : m
                              )
                            )
                          }
                          className="soft-input col-span-3 px-2.5 py-1.5 text-xs font-mono"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        setModalMeds((prev) => [
                          ...prev,
                          {
                            id: String(Date.now()),
                            medication: 'Azithromycin',
                            dosage: '500 mg',
                            frequency: 'OD',
                            duration: '3 Days',
                          },
                        ])
                      }
                      className="px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-semibold text-xs cursor-pointer"
                    >
                      + Add medication
                    </button>
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={modalReferral}
                        onChange={(e) => setModalReferral(e.target.checked)}
                        className="accent-teal-600 rounded"
                      />
                      Move to Referral
                    </label>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-1.5">
                    Advice / Notes
                  </label>
                  <textarea
                    rows={2}
                    value={modalAdvice}
                    onChange={(e) => setModalAdvice(e.target.value)}
                    placeholder="Safe practices, partner screening, follow-up instructions..."
                    className="soft-input w-full px-3 py-2 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold tracking-wider uppercase text-slate-500 mb-1.5">
                    Next Visit
                  </label>
                  <input
                    type="text"
                    value={modalNextVisit}
                    onChange={(e) => setModalNextVisit(e.target.value)}
                    className="soft-input w-full px-3 py-2 text-xs font-mono"
                  />
                </div>
              </div>

              {/* Right Orders & Actions Panel */}
              <div className="lg:col-span-4 space-y-4">
                <div className="p-4 rounded-2xl bg-slate-50/90 border border-slate-200/70 space-y-4 text-xs">
                  {/* Laboratory */}
                  <div className="space-y-2">
                    <div className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
                      Laboratory
                    </div>
                    {Object.entries(labChecks).map(([test, checked]) => (
                      <label
                        key={test}
                        className="flex items-center gap-2 py-1 border-b border-dashed border-slate-200/80 last:border-0 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setLabChecks((prev) => ({
                              ...prev,
                              [test]: e.target.checked,
                            }))
                          }
                          className="accent-teal-600 rounded"
                        />
                        <span className="text-slate-700">{test}</span>
                      </label>
                    ))}
                    {addingTest ? (
                      <div className="flex gap-1.5 pt-1">
                        <input
                          type="text"
                          value={newTestInput}
                          onChange={(e) => setNewTestInput(e.target.value)}
                          placeholder="Test name..."
                          className="soft-input flex-1 px-2 py-1 text-xs"
                        />
                        <button
                          onClick={() => {
                            if (newTestInput.trim()) {
                              setLabChecks((prev) => ({
                                ...prev,
                                [newTestInput.trim()]: true,
                              }));
                              setNewTestInput('');
                            }
                            setAddingTest(false);
                          }}
                          className="px-2 py-1 rounded-lg bg-teal-600 text-white font-semibold cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setAddingTest(true)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/70 font-semibold text-[11px] cursor-pointer"
                      >
                        + Add test
                      </button>
                    )}
                  </div>

                  {/* Counselling & Screening */}
                  <div className="space-y-2">
                    <div className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
                      Counselling &amp; Screening
                    </div>
                    {Object.entries(counsellingChecks).map(([item, checked]) => (
                      <label
                        key={item}
                        className="flex items-center gap-2 py-1 border-b border-dashed border-slate-200/80 last:border-0 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setCounsellingChecks((prev) => ({
                              ...prev,
                              [item]: e.target.checked,
                            }))
                          }
                          className="accent-teal-600 rounded"
                        />
                        <span className="text-slate-700">{item}</span>
                      </label>
                    ))}
                  </div>

                  {/* Vaccine / Prevention */}
                  <div className="space-y-2">
                    <div className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
                      Vaccine / Prevention
                    </div>
                    {Object.entries(vaccineChecks).map(([item, checked]) => (
                      <label
                        key={item}
                        className="flex items-center gap-2 py-1 border-b border-dashed border-slate-200/80 last:border-0 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) =>
                            setVaccineChecks((prev) => ({
                              ...prev,
                              [item]: e.target.checked,
                            }))
                          }
                          className="accent-teal-600 rounded"
                        />
                        <span className="text-slate-700">{item}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleSaveConsultModal}
                    className="flex-1 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    Save to record
                  </button>
                  <button
                    type="button"
                    onClick={handlePrintRx}
                    className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
                  >
                    Print Rx
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vitals Details & History Modal */}
      {vitalsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/30 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-2xl p-5 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <div>
                <h2 className="text-base font-bold text-slate-800">
                  Vitals Details – {patient.name} ({patient.id})
                </h2>
                <p className="text-[11px] text-slate-500">
                  Record today&apos;s measurements and review recent vital trends
                </p>
              </div>
              <button
                onClick={() => setVitalsModalOpen(false)}
                className="w-7 h-7 rounded-full border border-slate-300 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Blood Pressure (mmHg)
                </label>
                <input
                  type="text"
                  value={editVitals.bp}
                  onChange={(e) =>
                    setEditVitals((v) => ({ ...v, bp: e.target.value }))
                  }
                  className="soft-input w-full px-3 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Pulse (bpm)
                </label>
                <input
                  type="text"
                  value={editVitals.pulse}
                  onChange={(e) =>
                    setEditVitals((v) => ({ ...v, pulse: e.target.value }))
                  }
                  className="soft-input w-full px-3 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Weight (kg)
                </label>
                <input
                  type="text"
                  value={editVitals.weight}
                  onChange={(e) =>
                    setEditVitals((v) => ({ ...v, weight: e.target.value }))
                  }
                  className="soft-input w-full px-3 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Temperature (°F)
                </label>
                <input
                  type="text"
                  value={editVitals.temp}
                  onChange={(e) =>
                    setEditVitals((v) => ({ ...v, temp: e.target.value }))
                  }
                  className="soft-input w-full px-3 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Height (cm)
                </label>
                <input
                  type="text"
                  value={editVitals.height}
                  onChange={(e) =>
                    setEditVitals((v) => ({ ...v, height: e.target.value }))
                  }
                  className="soft-input w-full px-3 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  BMI
                </label>
                <input
                  type="text"
                  value={editVitals.bmi}
                  onChange={(e) =>
                    setEditVitals((v) => ({ ...v, bmi: e.target.value }))
                  }
                  className="soft-input w-full px-3 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  SpO2 (%)
                </label>
                <input
                  type="text"
                  value={editVitals.spo2}
                  onChange={(e) =>
                    setEditVitals((v) => ({ ...v, spo2: e.target.value }))
                  }
                  className="soft-input w-full px-3 py-1.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 mb-1">
                  Resp. Rate (/min)
                </label>
                <input
                  type="text"
                  value={editVitals.respRate}
                  onChange={(e) =>
                    setEditVitals((v) => ({ ...v, respRate: e.target.value }))
                  }
                  className="soft-input w-full px-3 py-1.5 text-xs font-mono"
                />
              </div>
            </div>

            {/* Recent Vitals History */}
            <div className="space-y-2">
              <div className="text-[10px] font-bold tracking-wider uppercase text-slate-500">
                Recent Vitals History
              </div>
              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50/70 border-b border-slate-100 text-[10px] font-semibold text-slate-500 uppercase">
                      <th className="py-2 px-3">Date</th>
                      <th className="py-2 px-3">BP</th>
                      <th className="py-2 px-3">Pulse</th>
                      <th className="py-2 px-3">Weight</th>
                      <th className="py-2 px-3">Temp</th>
                      <th className="py-2 px-3">SpO2</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    <tr className="bg-sky-50/40 font-medium">
                      <td className="py-2 px-3">21 Dec 2026 (Today)</td>
                      <td className="py-2 px-3">{currentVitals.bp} mmHg</td>
                      <td className="py-2 px-3">{currentVitals.pulse} bpm</td>
                      <td className="py-2 px-3">{currentVitals.weight} kg</td>
                      <td className="py-2 px-3">{currentVitals.temp} °F</td>
                      <td className="py-2 px-3">{currentVitals.spo2}%</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-slate-600">
                        {patient.lastVisit}
                      </td>
                      <td className="py-2 px-3 text-slate-600">120/78 mmHg</td>
                      <td className="py-2 px-3 text-slate-600">76 bpm</td>
                      <td className="py-2 px-3 text-slate-600">70.5 kg</td>
                      <td className="py-2 px-3 text-slate-600">98.6 °F</td>
                      <td className="py-2 px-3 text-slate-600">98%</td>
                    </tr>
                    <tr>
                      <td className="py-2 px-3 text-slate-600">
                        {patient.registrationDate}
                      </td>
                      <td className="py-2 px-3 text-slate-600">116/74 mmHg</td>
                      <td className="py-2 px-3 text-slate-600">72 bpm</td>
                      <td className="py-2 px-3 text-slate-600">71.0 kg</td>
                      <td className="py-2 px-3 text-slate-600">98.4 °F</td>
                      <td className="py-2 px-3 text-slate-600">99%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setVitalsModalOpen(false)}
                className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={handleSaveVitals}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold cursor-pointer"
              >
                Save Vitals
              </button>
            </div>
          </div>
        </div>
      )}

      {labModalOpen && (
        <LabTestModal
          patient={patient}
          investigations={patientInvestigations}
          onClose={() => setLabModalOpen(false)}
        />
      )}

      {rxModalOpen && (
        <PrescriptionModal
          patient={patient}
          consultation={consultation}
          onClose={() => setRxModalOpen(false)}
          onShowToast={onShowToast}
        />
      )}

      {visitSummaryModalOpen && (
        <VisitSummaryModal
          patient={patient}
          consultation={consultation}
          records={patientRecords}
          onClose={() => setVisitSummaryModalOpen(false)}
          onShowToast={onShowToast}
        />
      )}

      {alertsModalOpen && (
        <HigherAlertsModal
          patient={patient}
          diagnosis={consultation?.primaryDiag ?? 'Routine Screening'}
          alerts={activeAlerts}
          onAcknowledge={(id) => {
            updatePatientAlerts((list) =>
              list.map((a) =>
                a.id === id ? { ...a, acknowledged: !a.acknowledged } : a
              )
            );
            onShowToast('Updated alert acknowledgement.');
          }}
          onEscalate={(id) => {
            updatePatientAlerts((list) =>
              list.map((a) =>
                a.id === id ? { ...a, level: 'Critical' } : a
              )
            );
            onShowToast('Escalated alert to Critical.');
          }}
          onDismiss={(id) => {
            updatePatientAlerts((list) => list.filter((a) => a.id !== id));
            onShowToast('Resolved and dismissed alert.');
          }}
          onAddAlert={(title, detail, level) => {
            updatePatientAlerts((list) => [
              {
                id: `al-${Date.now()}`,
                title,
                detail,
                level,
                acknowledged: false,
              },
              ...list,
            ]);
            onShowToast('Added new clinical alert.');
          }}
          onClose={() => setAlertsModalOpen(false)}
          onShowToast={onShowToast}
        />
      )}
    </div>
  );
};
