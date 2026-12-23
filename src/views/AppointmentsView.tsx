import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  Search,
  LayoutGrid,
  List,
  X,
  Stethoscope,
} from 'lucide-react';
import type {
  Appointment,
  AppointmentStatus,
  DepartmentPage,
  Patient,
} from '../types';
import { DOCTORS } from '../data/mockData';
import { StatusBadge } from '../components/StatusBadge';

interface AppointmentsViewProps {
  appointments: Appointment[];
  patients: Patient[];
  initialTypeFilter?: string;
  onBookAppointment: (apt: Appointment) => void;
  onUpdateAppointmentStatus: (id: string, status: AppointmentStatus) => void;
  onOpenConsultation: (patientId: string) => void;
  onNavigate: (page: DepartmentPage) => void;
  onShowToast: (msg: string) => void;
}

const STATUS_OPTIONS: AppointmentStatus[] = [
  'Waiting',
  'In Consultation',
  'Confirmed',
  'Scheduled',
  'Completed',
  'Cancelled',
  'No Show',
];

export const AppointmentsView: React.FC<AppointmentsViewProps> = ({
  appointments,
  patients,
  initialTypeFilter = 'All',
  onBookAppointment,
  onUpdateAppointmentStatus,
  onOpenConsultation,
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState(initialTypeFilter);
  const [activeAptId, setActiveAptId] = useState(
    appointments.find((a) => a.status === 'In Consultation')?.id ??
      appointments[0]?.id ??
      ''
  );
  const [bookModalOpen, setBookModalOpen] = useState(false);

  // Book form state
  const [selectedPatientId, setSelectedPatientId] = useState(
    patients[0]?.id ?? 'SH001'
  );
  const [doctor, setDoctor] = useState(DOCTORS[0]);
  const [date, setDate] = useState('21 Dec 2026');
  const [timeSlot, setTimeSlot] = useState('11:30 AM');
  const [consultationType, setConsultationType] = useState(
    'Sexual Health Consultation'
  );
  const [reason, setReason] = useState('');

  const filteredAppointments = useMemo(() => {
    const q = searchText.toLowerCase();
    return appointments.filter((a) => {
      const matchSearch =
        !q ||
        a.id.toLowerCase().includes(q) ||
        a.patientName.toLowerCase().includes(q) ||
        a.patientId.toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q);
      const matchType =
        typeFilter === 'All' ||
        a.type.toLowerCase().includes(typeFilter.toLowerCase());
      return matchSearch && matchType;
    });
  }, [appointments, searchText, typeFilter]);

  const handleBook = () => {
    const pt = patients.find((p) => p.id === selectedPatientId);
    if (!pt) return;
    const nextNum = appointments.length + 1;
    const newApt: Appointment = {
      id: `APT${String(nextNum).padStart(3, '0')}`,
      patientId: pt.id,
      patientName: pt.name,
      avatarBg: pt.avatarBg,
      avatarText: pt.avatarText,
      doctor,
      date,
      time: timeSlot,
      type: consultationType,
      status: 'Scheduled',
      reason: reason || consultationType,
    };
    onBookAppointment(newApt);
    setBookModalOpen(false);
    setReason('');
  };

  const statusPillStyle = (status: AppointmentStatus) => {
    switch (status) {
      case 'In Consultation':
        return 'bg-sky-100 text-sky-700';
      case 'Waiting':
        return 'bg-amber-100 text-amber-800';
      case 'Completed':
        return 'bg-emerald-100 text-emerald-700';
      case 'Confirmed':
        return 'bg-violet-100 text-violet-700';
      case 'Cancelled':
        return 'bg-rose-100 text-rose-700';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  };

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="soft-card p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-800">
              Appointments Queue
            </h1>
            <p className="text-[11px] text-slate-500">
              Click any patient card or &ldquo;Consult&rdquo; to open their EMR
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search patient, UHID..."
              className="soft-input pl-8 pr-3 py-1.5 text-xs w-48"
            />
          </div>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="soft-input px-2.5 py-1.5 text-xs"
          >
            <option value="All">All Types</option>
            <option value="Sexual Health">Sexual Health</option>
            <option value="STI Screening">STI Screening</option>
            <option value="HIV Counselling">HIV Counselling</option>
            <option value="Follow-up">Follow-up</option>
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5 text-xs">
            <button
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer ${
                viewMode === 'grid'
                  ? 'bg-white text-sky-600 font-semibold shadow-2xs'
                  : 'text-slate-500'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              Cards
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white text-sky-600 font-semibold shadow-2xs'
                  : 'text-slate-500'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Table
            </button>
          </div>

          <button
            onClick={() => setBookModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5" />
            Book Appointment
          </button>
        </div>
      </div>

      {/* Main Queue + Cards / Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Left Queue Sidebar */}
        <div className="lg:col-span-3 xl:col-span-2 soft-card p-3 space-y-1.5">
          <div className="px-2 pb-2 border-b border-slate-100 text-xs font-bold text-slate-600">
            Patient Queue ({filteredAppointments.length})
          </div>
          <div className="space-y-1 max-h-[600px] overflow-y-auto pr-0.5">
            {filteredAppointments.map((apt, idx) => {
              const active = apt.id === activeAptId;
              return (
                <button
                  key={apt.id}
                  onClick={() => {
                    setActiveAptId(apt.id);
                    onOpenConsultation(apt.patientId);
                  }}
                  className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors cursor-pointer ${
                    active
                      ? 'bg-emerald-50/80 border border-emerald-200/70'
                      : 'hover:bg-slate-50 border border-transparent'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 ${
                      active
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-800 truncate">
                      {apt.patientName}
                    </div>
                    <div className="text-[11px] text-slate-500 truncate">
                      {apt.type}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Area: 6-Column Card Grid or Table */}
        <div className="lg:col-span-9 xl:col-span-10">
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 gap-3.5">
              {filteredAppointments.map((apt) => {
                const pt = patients.find((p) => p.id === apt.patientId);
                const isOngoing = apt.status === 'In Consultation';
                return (
                  <div
                    key={apt.id}
                    onClick={() => {
                      setActiveAptId(apt.id);
                      onOpenConsultation(apt.patientId);
                    }}
                    className={`soft-card p-3.5 flex flex-col items-center text-center justify-between gap-2 hover:shadow-md transition-all cursor-pointer border ${
                      isOngoing
                        ? 'border-sky-200 bg-sky-50/20'
                        : 'border-slate-100'
                    }`}
                  >
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold ${statusPillStyle(
                        apt.status
                      )}`}
                    >
                      {apt.status}
                    </span>

                    <div
                      className={`w-14 h-14 rounded-full ${apt.avatarBg} ${apt.avatarText} flex items-center justify-center text-lg font-bold shadow-2xs border-2 border-white`}
                    >
                      {apt.patientName.charAt(0)}
                    </div>

                    <div className="space-y-0.5 min-w-0 w-full">
                      <div className="text-sm font-bold text-slate-800 truncate">
                        {apt.patientName}
                      </div>
                      <div className="text-[11px] font-medium text-slate-600 truncate">
                        {apt.type}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        Age: {pt?.age ?? 28} / {pt?.gender ?? 'Male'}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {apt.patientId} • {apt.doctor}
                      </div>
                    </div>

                    <div className="w-full pt-2 border-t border-slate-100 flex items-center justify-between gap-1 text-[11px]">
                      <span className="font-semibold text-slate-600">
                        {isOngoing ? 'Ongoing' : apt.time}
                      </span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onOpenConsultation(apt.patientId);
                        }}
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-sky-50 hover:bg-sky-500 text-sky-700 hover:text-white font-semibold transition-colors cursor-pointer"
                      >
                        <Stethoscope className="w-3 h-3" />
                        Consult
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="soft-card p-4 overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500 uppercase">
                    <th className="py-2.5 px-3">ID</th>
                    <th className="py-2.5 px-3">Patient</th>
                    <th className="py-2.5 px-3">Doctor</th>
                    <th className="py-2.5 px-3">Date &amp; Time</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {filteredAppointments.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 px-3 font-medium text-slate-700">
                        {apt.id}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-slate-800">
                        {apt.patientName} ({apt.patientId})
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{apt.doctor}</td>
                      <td className="py-2.5 px-3 text-slate-600">
                        {apt.date} • {apt.time}
                      </td>
                      <td className="py-2.5 px-3 text-slate-600">{apt.type}</td>
                      <td className="py-2.5 px-3">
                        <select
                          value={apt.status}
                          onChange={(e) =>
                            onUpdateAppointmentStatus(
                              apt.id,
                              e.target.value as AppointmentStatus
                            )
                          }
                          className="text-xs rounded-full px-2 py-0.5 border border-slate-200 bg-white cursor-pointer"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => onOpenConsultation(apt.patientId)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-500 hover:text-white font-semibold cursor-pointer"
                        >
                          <Stethoscope className="w-3 h-3" />
                          Consult
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Book Appointment Modal */}
      {bookModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/25 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="soft-card w-full max-w-md p-5 space-y-4 shadow-xl text-xs">
            <div className="flex items-center justify-between pb-2.5 border-b border-slate-100">
              <span className="font-bold text-sm text-slate-800 flex items-center gap-2">
                <CalendarPlus className="w-4 h-4 text-sky-600" />
                Book Appointment
              </span>
              <button
                onClick={() => setBookModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Patient
                </label>
                <select
                  value={selectedPatientId}
                  onChange={(e) => setSelectedPatientId(e.target.value)}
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
                  Doctor
                </label>
                <select
                  value={doctor}
                  onChange={(e) => setDoctor(e.target.value)}
                  className="soft-input w-full px-2.5 py-2 text-xs"
                >
                  {DOCTORS.map((d) => (
                    <option key={d}>{d}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Date
                </label>
                <input
                  type="text"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Time Slot
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="soft-input w-full px-2.5 py-2 text-xs"
                >
                  {['09:30 AM', '10:30 AM', '11:30 AM', '02:00 PM', '03:30 PM'].map(
                    (t) => (
                      <option key={t}>{t}</option>
                    )
                  )}
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Consultation Type
                </label>
                <select
                  value={consultationType}
                  onChange={(e) => setConsultationType(e.target.value)}
                  className="soft-input w-full px-2.5 py-2 text-xs"
                >
                  <option>Sexual Health Consultation</option>
                  <option>STI Screening</option>
                  <option>HIV Counselling</option>
                  <option>Follow-up Consultation</option>
                </select>
              </div>
              <div className="col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Reason
                </label>
                <textarea
                  rows={2}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter reason..."
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                onClick={() => setBookModalOpen(false)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleBook}
                className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-semibold cursor-pointer"
              >
                Book Appointment
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Keep StatusBadge referenced */}
      <span className="hidden">
        <StatusBadge status="Active" />
      </span>
    </div>
  );
};
