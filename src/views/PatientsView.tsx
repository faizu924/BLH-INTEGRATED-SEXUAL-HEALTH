import React, { useMemo, useState } from 'react';
import {
  Users,
  Plus,
  Download,
  Search,
  RotateCcw,
  Filter,
  Eye,
  Pencil,
  X,
  Phone,
  Calendar,
  User,
  FileText,
  FlaskConical,
  Pill,
  CalendarCheck,
  Stethoscope,
  ClipboardList,
  Save,
} from 'lucide-react';
import type {
  Appointment,
  ClinicalRecord,
  ConsultationRecord,
  DepartmentPage,
  Investigation,
  Patient,
  PatientStatus,
} from '../types';
import { DOCTORS } from '../data/mockData';
import { StatusBadge } from '../components/StatusBadge';
import { downloadCSV } from '../utils/exportUtils';

interface PatientsViewProps {
  patients: Patient[];
  totalPatientsCount: number;
  selectedPatientId: string;
  onSelectPatient: (id: string) => void;
  onUpdatePatient: (id: string, updates: Partial<Patient>) => void;
  consultations: Record<string, ConsultationRecord>;
  investigations: Investigation[];
  appointments: Appointment[];
  clinicalRecords: ClinicalRecord[];
  onNavigate: (page: DepartmentPage) => void;
  onShowToast: (msg: string) => void;
}

type ProfileTab =
  | 'Personal Information'
  | 'Contact Details'
  | 'Medical History'
  | 'Consultation History'
  | 'Investigation History'
  | 'Prescription History'
  | 'Follow-up Details';

export const PatientsView: React.FC<PatientsViewProps> = ({
  patients,
  totalPatientsCount,
  selectedPatientId,
  onSelectPatient,
  onUpdatePatient,
  consultations,
  investigations,
  appointments,
  clinicalRecords,
  onNavigate,
  onShowToast,
}) => {
  const [searchText, setSearchText] = useState('');
  const [genderFilter, setGenderFilter] = useState('All Genders');
  const [doctorFilter, setDoctorFilter] = useState('All Doctors');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [visitTypeFilter, setVisitTypeFilter] = useState('All');
  const [drawerOpen, setDrawerOpen] = useState(true);
  const [activeTab, setActiveTab] = useState<ProfileTab>('Personal Information');
  const [page, setPage] = useState(1);
  const pageSize = 8;

  // Edit mode state
  const [editing, setEditing] = useState(false);
  const [editMobile, setEditMobile] = useState('');
  const [editDoctor, setEditDoctor] = useState('');
  const [editStatus, setEditStatus] = useState<PatientStatus>('Active');
  const [editOccupation, setEditOccupation] = useState('');

  const filteredPatients = useMemo(() => {
    return patients.filter((p) => {
      const q = searchText.toLowerCase();
      const matchQuery =
        !q ||
        p.id.toLowerCase().includes(q) ||
        p.name.toLowerCase().includes(q) ||
        p.mobile.toLowerCase().includes(q);
      const matchGender =
        genderFilter === 'All Genders' || p.gender === genderFilter;
      const matchDoctor =
        doctorFilter === 'All Doctors' || p.doctor === doctorFilter;
      const matchStatus =
        statusFilter === 'All Status' || p.status === statusFilter;
      const matchVisit =
        visitTypeFilter === 'All' || p.patientType === visitTypeFilter;
      return matchQuery && matchGender && matchDoctor && matchStatus && matchVisit;
    });
  }, [
    patients,
    searchText,
    genderFilter,
    doctorFilter,
    statusFilter,
    visitTypeFilter,
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredPatients.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pagedPatients = filteredPatients.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const activePatient =
    patients.find((p) => p.id === selectedPatientId) ?? patients[0];

  const patientInvestigations = useMemo(
    () => investigations.filter((i) => i.patientId === activePatient?.id),
    [investigations, activePatient]
  );

  const patientAppointments = useMemo(
    () => appointments.filter((a) => a.patientId === activePatient?.id),
    [appointments, activePatient]
  );

  const patientRecords = useMemo(
    () => clinicalRecords.filter((r) => r.patientId === activePatient?.id),
    [clinicalRecords, activePatient]
  );

  const patientConsultation = activePatient
    ? consultations[activePatient.id]
    : undefined;

  const startEdit = () => {
    if (!activePatient) return;
    setEditMobile(activePatient.mobile);
    setEditDoctor(activePatient.doctor);
    setEditStatus(activePatient.status);
    setEditOccupation(activePatient.occupation);
    setEditing(true);
  };

  const saveEdit = () => {
    if (!activePatient) return;
    onUpdatePatient(activePatient.id, {
      mobile: editMobile,
      doctor: editDoctor,
      status: editStatus,
      occupation: editOccupation,
    });
    setEditing(false);
    onShowToast(`Updated profile for ${activePatient.name} (${activePatient.id}).`);
  };

  const handleReset = () => {
    setSearchText('');
    setGenderFilter('All Genders');
    setDoctorFilter('All Doctors');
    setStatusFilter('All Status');
    setVisitTypeFilter('All');
    setPage(1);
    onShowToast('Filters reset.');
  };

  const handleExport = () => {
    downloadCSV(
      'integrated-sexual-health-patients.csv',
      ['Patient ID', 'Name', 'Age', 'Gender', 'Mobile', 'Last Visit', 'Doctor', 'Status'],
      filteredPatients.map((p) => [
        p.id,
        p.name,
        p.age,
        p.gender,
        p.mobile,
        p.lastVisit,
        p.doctor,
        p.status,
      ])
    );
    onShowToast(`Exported ${filteredPatients.length} patient records to CSV.`);
  };

  const profileTabs: { id: ProfileTab; short: string; icon: React.ReactNode }[] =
    [
      {
        id: 'Personal Information',
        short: 'Personal',
        icon: <User className="w-3.5 h-3.5" />,
      },
      {
        id: 'Contact Details',
        short: 'Contact',
        icon: <Phone className="w-3.5 h-3.5" />,
      },
      {
        id: 'Medical History',
        short: 'Medical',
        icon: <ClipboardList className="w-3.5 h-3.5" />,
      },
      {
        id: 'Consultation History',
        short: 'Consultation',
        icon: <Stethoscope className="w-3.5 h-3.5" />,
      },
      {
        id: 'Investigation History',
        short: 'Investigation',
        icon: <FlaskConical className="w-3.5 h-3.5" />,
      },
      {
        id: 'Prescription History',
        short: 'Prescription',
        icon: <Pill className="w-3.5 h-3.5" />,
      },
      {
        id: 'Follow-up Details',
        short: 'Follow-up',
        icon: <CalendarCheck className="w-3.5 h-3.5" />,
      },
    ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      {/* Main Left Section */}
      <div
        className={`${
          drawerOpen ? 'xl:col-span-8' : 'xl:col-span-12'
        } soft-card p-5 space-y-4 min-w-0`}
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600 shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-800">All Patients</h1>
              <p className="text-xs text-slate-500">
                Manage and view all patients in Integrated Sexual Health
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl bg-violet-50/70 border border-violet-100">
              <div className="w-7 h-7 rounded-lg bg-sky-100/80 text-sky-600 flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[10px] font-medium text-slate-500">
                  Total Patients
                </div>
                <div className="text-sm font-bold text-slate-800 leading-tight">
                  {totalPatientsCount.toLocaleString()}
                </div>
              </div>
            </div>

            <button
              onClick={() => onNavigate('registration')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add New Patient
            </button>

            <button
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-medium transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export
            </button>
          </div>
        </div>

        {/* Filter Bar (Flex-wrap prevents any right-edge clipping) */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setPage(1);
              }}
              placeholder="Search by Patient ID, Name or Mobile..."
              className="soft-input w-full pl-8 pr-3 py-2 text-xs text-slate-700 placeholder:text-slate-400"
            />
          </div>

          <select
            value={genderFilter}
            onChange={(e) => {
              setGenderFilter(e.target.value);
              setPage(1);
            }}
            className="soft-input px-2.5 py-2 text-xs text-slate-700"
          >
            <option value="All Genders">All Genders</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>

          <select
            value={doctorFilter}
            onChange={(e) => {
              setDoctorFilter(e.target.value);
              setPage(1);
            }}
            className="soft-input px-2.5 py-2 text-xs text-slate-700"
          >
            <option value="All Doctors">All Doctors</option>
            {DOCTORS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="soft-input px-2.5 py-2 text-xs text-slate-700"
          >
            <option value="All Status">All Status</option>
            <option value="Active">Active</option>
            <option value="Follow-up">Follow-up</option>
            <option value="Inactive">Inactive</option>
          </select>

          <select
            value={visitTypeFilter}
            onChange={(e) => {
              setVisitTypeFilter(e.target.value);
              setPage(1);
            }}
            className="soft-input px-2.5 py-2 text-xs text-slate-700"
          >
            <option value="All">Visit: All</option>
            <option value="New">New</option>
            <option value="Existing">Existing</option>
          </select>

          <button
            onClick={handleReset}
            className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer shrink-0"
            title="Reset Filters"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>

          <button
            onClick={() =>
              onShowToast(`Showing ${filteredPatients.length} matching patients.`)
            }
            className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-medium cursor-pointer shrink-0"
          >
            <Filter className="w-3.5 h-3.5" />
            Apply
          </button>
        </div>

        {/* Table */}
        <div className="overflow-x-auto border border-slate-100 rounded-xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase tracking-wider">
                <th className="py-3 px-3">Patient ID</th>
                <th className="py-3 px-3">Patient Name</th>
                <th className="py-3 px-2">Age</th>
                <th className="py-3 px-2">Gender</th>
                <th className="py-3 px-3">Mobile</th>
                <th className="py-3 px-3">Last Visit</th>
                <th className="py-3 px-3">Doctor</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[13px]">
              {pagedPatients.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-8 text-center text-slate-400 text-xs"
                  >
                    No patients match the selected filters.
                  </td>
                </tr>
              ) : (
                pagedPatients.map((patient) => {
                  const isSelected =
                    drawerOpen && activePatient?.id === patient.id;
                  return (
                    <tr
                      key={patient.id}
                      onClick={() => {
                        onSelectPatient(patient.id);
                        setEditing(false);
                        setDrawerOpen(true);
                      }}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-sky-50/70' : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-2.5 px-3 font-medium text-slate-700">
                        {patient.id}
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-7 h-7 rounded-full ${patient.avatarBg} ${patient.avatarText} flex items-center justify-center text-xs font-semibold shrink-0`}
                          >
                            {patient.name.charAt(0)}
                          </span>
                          <span className="font-semibold text-slate-800 whitespace-nowrap">
                            {patient.name}
                          </span>
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-slate-600 whitespace-nowrap">
                        {patient.age} Y
                      </td>
                      <td className="py-2.5 px-2 text-slate-600">
                        {patient.gender}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {patient.mobile}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {patient.lastVisit}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600 whitespace-nowrap">
                        {patient.doctor}
                      </td>
                      <td className="py-2.5 px-3">
                        <StatusBadge status={patient.status} />
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <div
                          className="inline-flex items-center gap-1"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            onClick={() => {
                              onSelectPatient(patient.id);
                              setEditing(false);
                              setDrawerOpen(true);
                            }}
                            className="p-1.5 rounded-lg border border-slate-200/80 hover:bg-sky-50 text-slate-500 hover:text-sky-600 cursor-pointer"
                            title="View Profile"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => {
                              onSelectPatient(patient.id);
                              onNavigate('consultation');
                            }}
                            className="p-1.5 rounded-lg border border-slate-200/80 hover:bg-violet-50 text-slate-500 hover:text-violet-600 cursor-pointer"
                            title="Open Consultation"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-1 text-xs text-slate-500">
          <span>
            Showing {(currentPage - 1) * pageSize + 1} –{' '}
            {Math.min(currentPage * pageSize, filteredPatients.length)} of{' '}
            {filteredPatients.length} loaded ({totalPatientsCount.toLocaleString()}{' '}
            total)
          </span>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => setPage(n)}
                className={`w-7 h-7 rounded-lg font-medium cursor-pointer ${
                  n === currentPage
                    ? 'bg-sky-500 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Patient Profile Drawer */}
      {drawerOpen && activePatient && (
        <div className="xl:col-span-4 soft-card p-5 space-y-4 min-w-0">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Users className="w-4 h-4 text-sky-600" />
              Patient Profile – {activePatient.id}
            </div>
            <button
              onClick={() => setDrawerOpen(false)}
              className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Patient Summary Card */}
          <div className="p-3.5 rounded-xl bg-sky-50/50 border border-sky-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`w-11 h-11 rounded-full ${activePatient.avatarBg} ${activePatient.avatarText} flex items-center justify-center text-base font-bold`}
              >
                {activePatient.name.charAt(0)}
              </div>
              <div>
                <div className="text-sm font-bold text-slate-800">
                  {activePatient.name}
                </div>
                <div className="text-xs text-slate-500">
                  UHID: {activePatient.id}
                </div>
              </div>
            </div>
            <StatusBadge status={activePatient.status} />

            <div className="w-full grid grid-cols-2 gap-2 pt-2 border-t border-sky-100/80 text-xs text-slate-600">
              <div className="flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>{activePatient.age} Years</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-slate-400" />
                <span>{activePatient.mobile}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-slate-400">Gender:</span>
                <span>{activePatient.gender}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" />
                <span>Last: {activePatient.lastVisit}</span>
              </div>
            </div>
          </div>

          {/* Wrapped 2-Row Profile Tabs (No Horizontal Clipping) */}
          <div className="flex flex-wrap gap-1.5 pb-2 border-b border-slate-100">
            {profileTabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium cursor-pointer transition-colors ${
                    active
                      ? 'bg-sky-50 text-sky-700 border border-sky-200/80 font-semibold'
                      : 'bg-slate-50/70 text-slate-600 border border-transparent hover:bg-slate-100/80'
                  }`}
                >
                  {tab.icon}
                  <span>{tab.short}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Content */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-sky-500" />
              {activeTab}
            </h3>

            {editing ? (
              <div className="space-y-2.5 text-xs bg-slate-50/70 p-3.5 rounded-xl border border-slate-200/70">
                <div>
                  <label className="block text-slate-500 mb-1">Mobile</label>
                  <input
                    type="text"
                    value={editMobile}
                    onChange={(e) => setEditMobile(e.target.value)}
                    className="soft-input w-full px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">
                    Assigned Doctor
                  </label>
                  <select
                    value={editDoctor}
                    onChange={(e) => setEditDoctor(e.target.value)}
                    className="soft-input w-full px-2.5 py-1.5 text-xs"
                  >
                    {DOCTORS.map((d) => (
                      <option key={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as PatientStatus)
                    }
                    className="soft-input w-full px-2.5 py-1.5 text-xs"
                  >
                    <option value="Active">Active</option>
                    <option value="Follow-up">Follow-up</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-500 mb-1">
                    Occupation
                  </label>
                  <input
                    type="text"
                    value={editOccupation}
                    onChange={(e) => setEditOccupation(e.target.value)}
                    className="soft-input w-full px-2.5 py-1.5 text-xs"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-1">
                  <button
                    onClick={() => setEditing(false)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-600 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveEdit}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-500 text-white font-semibold cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Changes
                  </button>
                </div>
              </div>
            ) : (
              <>
                {activeTab === 'Personal Information' && (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block">Full Name</span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.name}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Blood Group</span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.bloodGroup}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">
                        Date of Birth
                      </span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.dob}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Occupation</span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.occupation}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Age</span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.age} Years
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Patient Type</span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.patientType}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Gender</span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.gender}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">
                        Registration Date
                      </span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.registrationDate}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">
                        Marital Status
                      </span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.maritalStatus}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">
                        Assigned Doctor
                      </span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.doctor}
                      </span>
                    </div>
                  </div>
                )}

                {activeTab === 'Contact Details' && (
                  <div className="space-y-2.5 text-xs bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block">Mobile</span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.mobile}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Email</span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.email ?? 'Not provided'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Address</span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.address
                          ? `${activePatient.address}, ${activePatient.city}, ${activePatient.state} - ${activePatient.pincode}`
                          : 'Chennai, Tamil Nadu'}
                      </span>
                    </div>
                  </div>
                )}

                {activeTab === 'Medical History' && (
                  <div className="space-y-2 text-xs bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                    <div>
                      <span className="text-slate-400 block">
                        Existing Conditions
                      </span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.medicalConditions || 'None reported'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">
                        Drug Allergies
                      </span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.allergies || 'No known drug allergies'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">
                        Previous Surgeries
                      </span>
                      <span className="font-semibold text-slate-800">
                        {activePatient.surgeries || 'None'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">
                        Clinical Summary
                      </span>
                      <span className="font-medium text-slate-700">
                        {activePatient.relevantHistory ||
                          'Routine sexual health follow-up.'}
                      </span>
                    </div>
                  </div>
                )}

                {activeTab === 'Consultation History' && (
                  <div className="space-y-2 text-xs bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                    {patientConsultation ? (
                      <>
                        <div className="flex justify-between">
                          <span className="font-semibold text-slate-800">
                            {patientConsultation.primaryDiag} (
                            {patientConsultation.icdCode})
                          </span>
                          <span className="text-slate-500">
                            {patientConsultation.appointmentDate}
                          </span>
                        </div>
                        <p className="text-slate-600">
                          {patientConsultation.primaryComplaint} —{' '}
                          {patientConsultation.clinicalNotes}
                        </p>
                      </>
                    ) : patientRecords.length > 0 ? (
                      patientRecords.slice(0, 3).map((r) => (
                        <div key={r.id} className="pb-1.5 border-b border-slate-100 last:border-0">
                          <div className="font-semibold text-slate-800">
                            {r.date} • {r.recordType}
                          </div>
                          <div className="text-slate-600">{r.summary}</div>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-500">
                        Last consultation on {activePatient.lastVisit} with{' '}
                        {activePatient.doctor}.
                      </p>
                    )}
                    <button
                      onClick={() => onNavigate('consultation')}
                      className="text-sky-600 font-semibold hover:underline cursor-pointer pt-1"
                    >
                      Open Consultation Workspace →
                    </button>
                  </div>
                )}

                {activeTab === 'Investigation History' && (
                  <div className="space-y-2 text-xs bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                    {patientInvestigations.length === 0 ? (
                      <p className="text-slate-500">
                        No investigations recorded for {activePatient.name}.
                      </p>
                    ) : (
                      patientInvestigations.map((inv) => (
                        <div
                          key={inv.id}
                          className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 last:border-0 last:pb-0"
                        >
                          <div>
                            <div className="font-semibold text-slate-800">
                              {inv.testName}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {inv.orderDate} • {inv.sample}
                              {inv.testResult ? ` • ${inv.testResult}` : ''}
                            </div>
                          </div>
                          <StatusBadge status={inv.status} />
                        </div>
                      ))
                    )}
                  </div>
                )}

                {activeTab === 'Prescription History' && (
                  <div className="space-y-2 text-xs bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                    {patientConsultation?.medications.length ? (
                      patientConsultation.medications.map((m) => (
                        <div
                          key={m.id}
                          className="flex justify-between pb-1.5 border-b border-slate-100 last:border-0"
                        >
                          <span className="font-semibold text-slate-800">
                            {m.medication} {m.dosage}
                          </span>
                          <span className="text-slate-500">
                            {m.frequency} • {m.duration}
                          </span>
                        </div>
                      ))
                    ) : (
                      <p className="text-slate-700">
                        {activePatient.medications ||
                          'No active prescriptions recorded.'}
                      </p>
                    )}
                  </div>
                )}

                {activeTab === 'Follow-up Details' && (
                  <div className="space-y-2 text-xs bg-slate-50/50 p-3.5 rounded-xl border border-slate-100">
                    {patientAppointments.length === 0 ? (
                      <p className="text-slate-500">
                        No scheduled follow-up appointments.
                      </p>
                    ) : (
                      patientAppointments.map((apt) => (
                        <div
                          key={apt.id}
                          className="flex items-center justify-between gap-2 pb-1.5 border-b border-slate-100 last:border-0"
                        >
                          <div>
                            <div className="font-semibold text-slate-800">
                              {apt.type}
                            </div>
                            <div className="text-[11px] text-slate-500">
                              {apt.date} at {apt.time} • {apt.doctor}
                            </div>
                          </div>
                          <StatusBadge status={apt.status} />
                        </div>
                      ))
                    )}
                  </div>
                )}
              </>
            )}
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              onClick={startEdit}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" />
              Edit Information
            </button>
            <button
              onClick={() => onNavigate('clinical-records')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold shadow-2xs cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" />
              View Full History
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
