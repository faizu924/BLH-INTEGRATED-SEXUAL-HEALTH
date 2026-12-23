import { useEffect, useState } from 'react';
import { X, Receipt, CheckCircle2 } from 'lucide-react';
import { TopNav } from './components/TopNav';
import { DashboardView } from './views/DashboardView';
import { PatientsView } from './views/PatientsView';
import { RegistrationView } from './views/RegistrationView';
import { AppointmentsView } from './views/AppointmentsView';
import { ConsultationView } from './views/ConsultationView';
import { InvestigationsView } from './views/InvestigationsView';
import { ClinicalRecordsView } from './views/ClinicalRecordsView';
import { EmrView } from './views/EmrView';
import { ReportsView } from './views/ReportsView';
import { StatusBadge } from './components/StatusBadge';
import {
  INITIAL_ACTIVITIES,
  INITIAL_APPOINTMENTS,
  INITIAL_BILLS,
  INITIAL_CLINICAL_RECORDS,
  INITIAL_CONSULTATIONS,
  INITIAL_INVESTIGATIONS,
  INITIAL_PATIENTS,
} from './data/mockData';
import type {
  ActivityItem,
  Appointment,
  AppointmentStatus,
  BillItem,
  ClinicalRecord,
  ConsultationRecord,
  DepartmentPage,
  Investigation,
  Patient,
} from './types';

const VALID_PAGES: DepartmentPage[] = [
  'dashboard',
  'patients',
  'registration',
  'appointments',
  'consultation',
  'investigations',
  'clinical-records',
  'emr',
  'reports',
];

function getPageFromPath(): DepartmentPage {
  const seg = window.location.pathname.replace(/^\/+|\/+$/g, '') as DepartmentPage;
  return VALID_PAGES.includes(seg) ? seg : 'dashboard';
}

export function App() {
  const [currentPage, setCurrentPage] = useState<DepartmentPage>(getPageFromPath);

  const navigateTo = (page: DepartmentPage) => {
    setCurrentPage(page);
    const targetPath = `/${page}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    if (window.location.pathname === '/') {
      window.history.replaceState({}, '', '/dashboard');
    }
    const onPopState = () => {
      setCurrentPage(getPageFromPath());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);
  const [patients, setPatients] = useState<Patient[]>(INITIAL_PATIENTS);
  const [totalPatientsCount, setTotalPatientsCount] = useState(1248);
  const [selectedPatientId, setSelectedPatientId] = useState('SH003');
  const [appointments, setAppointments] =
    useState<Appointment[]>(INITIAL_APPOINTMENTS);
  const [appointmentTypeFilter, setAppointmentTypeFilter] = useState('All');
  const [investigations, setInvestigations] = useState<Investigation[]>(
    INITIAL_INVESTIGATIONS
  );
  const [consultations, setConsultations] = useState<
    Record<string, ConsultationRecord>
  >(INITIAL_CONSULTATIONS);
  const [clinicalRecords, setClinicalRecords] = useState<ClinicalRecord[]>(
    INITIAL_CLINICAL_RECORDS
  );
  const [activities, setActivities] =
    useState<ActivityItem[]>(INITIAL_ACTIVITIES);
  const [bills, setBills] = useState<BillItem[]>(INITIAL_BILLS);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Billing Modal
  const [billingModalOpen, setBillingModalOpen] = useState(false);
  const [billPatientId, setBillPatientId] = useState('SH003');
  const [billService, setBillService] = useState(
    'Sexual Health Consultation + STI Panel'
  );
  const [billAmount, setBillAmount] = useState('1,850');

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const nextUhid = `SH${String(457 + (patients.length - INITIAL_PATIENTS.length)).padStart(5, '0')}`;

  const handleRegisterPatient = (
    newPatient: Patient,
    bookAppointment: boolean
  ) => {
    setPatients((prev) => [newPatient, ...prev]);
    setTotalPatientsCount((c) => c + 1);
    setSelectedPatientId(newPatient.id);
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        category: 'New registration',
        message: `Patient ${newPatient.name} (${newPatient.id}) registered successfully.`,
        timeAgo: 'Just now',
      },
      ...prev,
    ]);
    showToast(`Registered ${newPatient.name} (${newPatient.id}).`);
    setAppointmentTypeFilter('All');
    navigateTo(bookAppointment ? 'appointments' : 'patients');
  };

  const handleUpdatePatient = (id: string, updates: Partial<Patient>) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...updates } : p))
    );
  };

  const handleBookAppointment = (apt: Appointment) => {
    setAppointments((prev) => [apt, ...prev]);
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        category: 'Consultation',
        message: `Appointment ${apt.id} booked for ${apt.patientName} (${apt.patientId}) with ${apt.doctor}.`,
        timeAgo: 'Just now',
      },
      ...prev,
    ]);
    showToast(`Appointment ${apt.id} booked for ${apt.patientName}.`);
  };

  const handleUpdateAppointmentStatus = (
    id: string,
    status: AppointmentStatus
  ) => {
    setAppointments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status } : a))
    );
    showToast(`Updated appointment ${id} status to ${status}.`);
  };

  const handleSaveConsultation = (
    record: ConsultationRecord,
    complete: boolean
  ) => {
    setConsultations((prev) => ({ ...prev, [record.patientId]: record }));
    const patient = patients.find((p) => p.id === record.patientId);
    if (complete && patient) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.patientId === patient.id && a.date === '21 Dec 2026'
            ? { ...a, status: 'Completed' }
            : a
        )
      );
      setClinicalRecords((prev) => [
        {
          id: `CR-${String(prev.length + 129).padStart(5, '0')}`,
          patientId: patient.id,
          date: '21 Dec 2026',
          recordType: 'Consultation',
          doctor: patient.doctor,
          summary: `${record.primaryDiag} (${record.icdCode}) — ${record.clinicalNotes}`,
        },
        ...prev,
      ]);
      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          category: 'Consultation',
          message: `Consultation completed for ${patient.name} (${patient.id}) by ${patient.doctor}.`,
          timeAgo: 'Just now',
        },
        ...prev,
      ]);
      showToast(`Consultation completed for ${patient.name} (${patient.id}).`);
    } else {
      showToast(`Draft saved for ${patient?.name ?? record.patientId}.`);
    }
  };

  const handleBookFollowUp = (
    patient: Patient,
    followUpDate: string,
    notes: string
  ) => {
    const nextNum = appointments.length + 1;
    const newApt: Appointment = {
      id: `APT${String(nextNum).padStart(3, '0')}`,
      patientId: patient.id,
      patientName: patient.name,
      avatarBg: patient.avatarBg,
      avatarText: patient.avatarText,
      doctor: patient.doctor,
      date: followUpDate || '28 Dec 2026',
      time: '10:30 AM',
      type: 'Follow-up Consultation',
      status: 'Scheduled',
      reason: 'Follow-up review',
      notes,
    };
    handleBookAppointment(newApt);
    setAppointmentTypeFilter('Follow-up');
    navigateTo('appointments');
  };

  const handlePlaceInvestigation = (inv: Investigation) => {
    setInvestigations((prev) => [inv, ...prev]);
    setActivities((prev) => [
      {
        id: `act-${Date.now()}`,
        category: 'Investigation',
        message: `${inv.testName} ordered for ${inv.patientName} (${inv.patientId}).`,
        timeAgo: 'Just now',
      },
      ...prev,
    ]);
  };

  const handleSaveInvestigationResult = (
    id: string,
    updates: Partial<Investigation>
  ) => {
    setInvestigations((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  const handleCreateBill = () => {
    const patient = patients.find((p) => p.id === billPatientId);
    if (!patient) return;
    const newBill: BillItem = {
      id: `BIL-${2042 + bills.length}`,
      patientId: patient.id,
      patientName: patient.name,
      service: billService,
      amount: billAmount,
      date: '21 Dec 2026',
      status: 'Paid',
    };
    setBills((prev) => [newBill, ...prev]);
    setBillingModalOpen(false);
    showToast(`Bill ${newBill.id} generated for ${patient.name} (₹${billAmount}).`);
  };

  const selectedPatient =
    patients.find((p) => p.id === selectedPatientId) ?? patients[0];

  const pendingLabCount = investigations.filter(
    (i) => i.status === 'Pending'
  ).length;
  const waitingCount = appointments.filter(
    (a) => a.status === 'Waiting'
  ).length;

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-slate-800 flex flex-col">
      <TopNav
        currentPage={currentPage}
        onNavigate={(page) => {
          setAppointmentTypeFilter('All');
          navigateTo(page);
        }}
        pendingLabCount={pendingLabCount}
        waitingCount={waitingCount}
      />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 lg:px-6 pt-5 pb-20">
        {currentPage === 'dashboard' && (
          <DashboardView
            totalPatientsCount={totalPatientsCount}
            appointments={appointments}
            investigations={investigations}
            activities={activities}
            onNavigate={navigateTo}
            onSelectPatientForConsultation={(pid) => {
              setSelectedPatientId(pid);
              navigateTo('clinical-records');
            }}
            onOpenBillingModal={() => setBillingModalOpen(true)}
          />
        )}

        {currentPage === 'patients' && (
          <PatientsView
            patients={patients}
            totalPatientsCount={totalPatientsCount}
            selectedPatientId={selectedPatientId}
            onSelectPatient={setSelectedPatientId}
            onUpdatePatient={handleUpdatePatient}
            consultations={consultations}
            investigations={investigations}
            appointments={appointments}
            clinicalRecords={clinicalRecords}
            onNavigate={navigateTo}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'registration' && (
          <RegistrationView
            nextUhid={nextUhid}
            onRegisterPatient={handleRegisterPatient}
            onNavigate={navigateTo}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'appointments' && (
          <AppointmentsView
            appointments={appointments}
            patients={patients}
            initialTypeFilter={appointmentTypeFilter}
            onBookAppointment={handleBookAppointment}
            onUpdateAppointmentStatus={handleUpdateAppointmentStatus}
            onOpenConsultation={(pid) => {
              setSelectedPatientId(pid);
              navigateTo('emr');
            }}
            onNavigate={navigateTo}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'consultation' && selectedPatient && (
          <ConsultationView
            patient={selectedPatient}
            patients={patients}
            consultation={consultations[selectedPatient.id]}
            onSelectPatient={setSelectedPatientId}
            onSaveConsultation={handleSaveConsultation}
            onBookFollowUp={handleBookFollowUp}
            onNavigate={navigateTo}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'investigations' && (
          <InvestigationsView
            investigations={investigations}
            patients={patients}
            onPlaceOrder={handlePlaceInvestigation}
            onSaveResult={handleSaveInvestigationResult}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'clinical-records' && (
          <ClinicalRecordsView
            patients={patients}
            selectedPatientId={selectedPatientId}
            onSelectPatient={setSelectedPatientId}
            records={clinicalRecords}
            investigations={investigations}
            consultations={consultations}
            onNavigate={navigateTo}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'emr' && (
          <EmrView
            patients={patients}
            selectedPatientId={selectedPatientId}
            onSelectPatient={setSelectedPatientId}
            records={clinicalRecords}
            investigations={investigations}
            consultations={consultations}
            appointments={appointments}
            onSaveConsultation={handleSaveConsultation}
            onNavigate={navigateTo}
            onShowToast={showToast}
          />
        )}

        {currentPage === 'reports' && (
          <ReportsView
            patients={patients}
            appointments={appointments}
            investigations={investigations}
            consultations={consultations}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Soft Create & View Bills Modal */}
      {billingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-lg p-5 space-y-4 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center">
                  <Receipt className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-800">
                  Department Billing — Integrated Sexual Health
                </h3>
              </div>
              <button
                onClick={() => setBillingModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Patient
                </label>
                <select
                  value={billPatientId}
                  onChange={(e) => setBillPatientId(e.target.value)}
                  className="soft-input w-full px-3 py-2 text-xs"
                >
                  {patients.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Service / Package
                </label>
                <input
                  type="text"
                  value={billService}
                  onChange={(e) => setBillService(e.target.value)}
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Amount (INR)
                </label>
                <input
                  type="text"
                  value={billAmount}
                  onChange={(e) => setBillAmount(e.target.value)}
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-100">
              <div className="text-xs font-semibold text-slate-600">
                Recent Department Bills
              </div>
              <div className="max-h-36 overflow-y-auto space-y-1.5">
                {bills.map((b) => (
                  <div
                    key={b.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-100 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-slate-800">
                        {b.id}
                      </span>{' '}
                      • {b.patientName} ({b.patientId})
                      <div className="text-[11px] text-slate-500">
                        {b.service}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-slate-800">₹{b.amount}</div>
                      <StatusBadge
                        status={b.status === 'Paid' ? 'Completed' : 'Pending'}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setBillingModalOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={handleCreateBill}
                className="px-4 py-2 rounded-xl bg-rose-400 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer"
              >
                Generate Bill
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl bg-white border border-emerald-200 shadow-lg text-xs font-medium text-slate-700">
          <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

export default App;
