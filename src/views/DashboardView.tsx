import React, { useMemo, useState } from 'react';
import {
  Search,
  Calendar,
  UserPlus,
  Receipt,
  Users,
  Clock,
  CheckCircle2,
  FlaskConical,
  CalendarCheck,
  ArrowRight,
  Stethoscope,
  Pill,
  Layers,
} from 'lucide-react';
import type {
  ActivityItem,
  Appointment,
  DepartmentPage,
  Investigation,
} from '../types';
import { DOCTORS } from '../data/mockData';
import { StatusBadge } from '../components/StatusBadge';

interface DashboardViewProps {
  totalPatientsCount: number;
  appointments: Appointment[];
  investigations: Investigation[];
  activities: ActivityItem[];
  onNavigate: (page: DepartmentPage) => void;
  onSelectPatientForConsultation: (patientId: string) => void;
  onOpenBillingModal: () => void;
}

const DATE_ISO_TO_DISPLAY: Record<string, string> = {
  '2026-12-21': '21 Dec 2026',
  '2026-12-22': '22 Dec 2026',
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  totalPatientsCount,
  appointments,
  investigations,
  activities,
  onNavigate,
  onSelectPatientForConsultation,
  onOpenBillingModal,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [uhidQuery, setUhidQuery] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState('All Doctors');
  const [selectedDate, setSelectedDate] = useState('2026-12-21');

  const displayDate = DATE_ISO_TO_DISPLAY[selectedDate] ?? '21 Dec 2026';

  const filteredAppointments = useMemo(() => {
    return appointments
      .filter((apt) => !selectedDate || apt.date === displayDate)
      .filter((apt) => {
        const matchesSearch =
          !searchQuery ||
          apt.patientName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesUhid =
          !uhidQuery ||
          apt.patientId.toLowerCase().includes(uhidQuery.toLowerCase());
        const matchesDoc =
          selectedDoctor === 'All Doctors' || apt.doctor === selectedDoctor;
        return matchesSearch && matchesUhid && matchesDoc;
      });
  }, [appointments, displayDate, selectedDate, searchQuery, uhidQuery, selectedDoctor]);

  // Live computed metrics
  const waitingCount = appointments.filter((a) => a.status === 'Waiting').length;
  const completedCount = appointments.filter((a) => a.status === 'Completed').length;
  const pendingInvCount = investigations.filter((i) => i.status === 'Pending').length;
  const collectedInvCount = investigations.filter(
    (i) => i.status === 'Sample Collected'
  ).length;
  const completedInvCount = investigations.filter(
    (i) => i.status === 'Completed'
  ).length;
  const followUpCount = appointments.filter((a) =>
    a.type.toLowerCase().includes('follow-up')
  ).length;

  const kpis = [
    {
      label: 'Total Patients',
      value: totalPatientsCount.toLocaleString(),
      icon: <Users className="w-5 h-5 text-sky-600" />,
      cardBg: 'bg-gradient-to-br from-sky-50/90 to-white border-sky-100',
      iconBg: 'bg-sky-100/80',
      onClick: () => onNavigate('patients'),
    },
    {
      label: "Today's Appointments",
      value: String(
        appointments.filter((a) => a.date === '21 Dec 2026').length + 31
      ),
      icon: <Calendar className="w-5 h-5 text-violet-600" />,
      cardBg: 'bg-gradient-to-br from-violet-50/90 to-white border-violet-100',
      iconBg: 'bg-violet-100/80',
      onClick: () => onNavigate('appointments'),
    },
    {
      label: 'Waiting Patients',
      value: String(waitingCount + 11),
      icon: <Clock className="w-5 h-5 text-amber-600" />,
      cardBg: 'bg-gradient-to-br from-amber-50/90 to-white border-amber-100',
      iconBg: 'bg-amber-100/80',
      onClick: () => onNavigate('appointments'),
    },
    {
      label: 'Completed Consultations',
      value: String(completedCount + 27),
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-600" />,
      cardBg: 'bg-gradient-to-br from-emerald-50/90 to-white border-emerald-100',
      iconBg: 'bg-emerald-100/80',
      onClick: () => onNavigate('consultation'),
    },
    {
      label: 'Pending Investigations',
      value: String(pendingInvCount + 10),
      icon: <FlaskConical className="w-5 h-5 text-rose-500" />,
      cardBg: 'bg-gradient-to-br from-rose-50/90 to-white border-rose-100',
      iconBg: 'bg-rose-100/80',
      onClick: () => onNavigate('investigations'),
    },
    {
      label: 'Follow-ups Due',
      value: String(followUpCount + 20),
      icon: <CalendarCheck className="w-5 h-5 text-cyan-600" />,
      cardBg: 'bg-gradient-to-br from-cyan-50/90 to-white border-cyan-100',
      iconBg: 'bg-cyan-100/80',
      onClick: () => onNavigate('appointments'),
    },
  ];

  // Donut chart segments
  const consultationStats = [
    { label: 'New Consultations', count: 44, color: '#7BB8FA', dot: 'bg-sky-400' },
    {
      label: 'Follow-up Consultations',
      count: 30 + followUpCount,
      color: '#C0A8FA',
      dot: 'bg-violet-400',
    },
    {
      label: 'Completed',
      count: 27 + completedCount,
      color: '#7FE3B5',
      dot: 'bg-emerald-400',
    },
    {
      label: 'Pending',
      count: 3 + waitingCount,
      color: '#FCD87A',
      dot: 'bg-amber-300',
    },
  ];
  const totalConsultations = consultationStats.reduce((s, c) => s + c.count, 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;

  // Investigation bars reflecting live state
  const investigationBars = [
    {
      label: 'Tests Ordered',
      value: investigations.length + 42,
      heightPct: 92,
      gradient: 'from-sky-300 to-sky-400',
    },
    {
      label: 'Samples Collected',
      value: collectedInvCount + 44,
      heightPct: 80,
      gradient: 'from-emerald-200 to-emerald-400',
    },
    {
      label: 'Results Pending',
      value: pendingInvCount + 10,
      heightPct: Math.min(90, Math.max(20, (pendingInvCount + 10) * 2)),
      gradient: 'from-amber-200 to-amber-300',
    },
    {
      label: 'Results Completed',
      value: completedInvCount + 28,
      heightPct: Math.min(90, Math.max(25, (completedInvCount + 28) * 1.6)),
      gradient: 'from-violet-200 to-violet-400',
    },
  ];

  const activityIcon = (category: ActivityItem['category']) => {
    switch (category) {
      case 'New registration':
        return (
          <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200/60 flex items-center justify-center text-emerald-600 shrink-0">
            <UserPlus className="w-4 h-4" />
          </div>
        );
      case 'Consultation':
        return (
          <div className="w-8 h-8 rounded-full bg-sky-50 border border-sky-200/60 flex items-center justify-center text-sky-600 shrink-0">
            <Stethoscope className="w-4 h-4" />
          </div>
        );
      case 'Prescription':
        return (
          <div className="w-8 h-8 rounded-full bg-rose-50 border border-rose-200/60 flex items-center justify-center text-rose-500 shrink-0">
            <Pill className="w-4 h-4" />
          </div>
        );
      case 'Investigation':
        return (
          <div className="w-8 h-8 rounded-full bg-violet-50 border border-violet-200/60 flex items-center justify-center text-violet-600 shrink-0">
            <FlaskConical className="w-4 h-4" />
          </div>
        );
    }
  };

  return (
    <div className="space-y-5">
      {/* Top Filter & Action Row */}
      <div className="flex flex-col lg:flex-row lg:items-end gap-3 justify-between">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 flex-1">
          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Search Patient
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search patient..."
                className="soft-input w-full pl-9 pr-3 py-2 text-sm text-slate-700 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              UHID
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={uhidQuery}
                onChange={(e) => setUhidQuery(e.target.value)}
                placeholder="Type UHID number..."
                className="soft-input w-full pl-9 pr-3 py-2 text-sm text-slate-700 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Doctor
            </label>
            <select
              value={selectedDoctor}
              onChange={(e) => setSelectedDoctor(e.target.value)}
              className="soft-input w-full px-3 py-2 text-sm text-slate-700"
            >
              <option value="All Doctors">All Doctors</option>
              {DOCTORS.map((doc) => (
                <option key={doc} value={doc}>
                  {doc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-medium text-slate-500 mb-1">
              Date
            </label>
            <div className="relative">
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="soft-input w-full pl-9 pr-3 py-2 text-sm text-slate-700"
              />
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            onClick={() => onNavigate('registration')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-400 hover:bg-sky-500 text-white text-sm font-medium shadow-xs transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            Registration
          </button>
          <button
            onClick={onOpenBillingModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-300 hover:bg-rose-400 text-white text-sm font-medium shadow-xs transition-all cursor-pointer"
          >
            <Receipt className="w-4 h-4" />
            Create Bill
          </button>
        </div>
      </div>

      {/* 6 Soft Pastel KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
        {kpis.map((kpi) => (
          <button
            key={kpi.label}
            onClick={kpi.onClick}
            className={`text-left p-4 rounded-2xl border ${kpi.cardBg} shadow-2xs hover:shadow-md transition-all cursor-pointer flex items-center gap-3.5`}
          >
            <div
              className={`w-11 h-11 rounded-xl ${kpi.iconBg} flex items-center justify-center shrink-0`}
            >
              {kpi.icon}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-medium text-slate-500 truncate">
                {kpi.label}
              </div>
              <div className="text-2xl font-bold text-slate-800 mt-0.5 tracking-tight">
                {kpi.value}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Main 3-Column Analytics & Schedule Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Today's Appointments Table */}
        <div className="lg:col-span-5 soft-card p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <h2 className="text-base font-semibold text-slate-800">
                  {selectedDate === '2026-12-21'
                    ? "Today's Appointments"
                    : `Appointments (${displayDate})`}
                </h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200/60 text-xs font-medium">
                {filteredAppointments.length} Listed
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[12px] font-semibold text-slate-500">
                    <th className="py-2.5 pr-2">Patient ID</th>
                    <th className="py-2.5 px-2">Patient Name</th>
                    <th className="py-2.5 px-2">Doctor</th>
                    <th className="py-2.5 px-2">Time</th>
                    <th className="py-2.5 pl-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[13px]">
                  {filteredAppointments.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-8 text-center text-slate-400 text-sm"
                      >
                        No appointments match your filter.
                      </td>
                    </tr>
                  ) : (
                    filteredAppointments.map((apt) => (
                      <tr
                        key={apt.id}
                        onClick={() =>
                          onSelectPatientForConsultation(apt.patientId)
                        }
                        className="hover:bg-sky-50/40 transition-colors cursor-pointer"
                        title="Click to open EMR / Clinical Records"
                      >
                        <td className="py-2.5 pr-2 font-medium text-slate-700">
                          {apt.patientId}
                        </td>
                        <td className="py-2.5 px-2 font-medium text-slate-800">
                          {apt.patientName}
                        </td>
                        <td className="py-2.5 px-2 text-slate-600">
                          {apt.doctor}
                        </td>
                        <td className="py-2.5 px-2 text-slate-600 whitespace-nowrap">
                          {apt.time}
                        </td>
                        <td className="py-2.5 pl-2 text-right">
                          <StatusBadge status={apt.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-3 mt-3 border-t border-slate-100">
            <button
              onClick={() => onNavigate('appointments')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:text-sky-700 cursor-pointer"
            >
              View All Appointments
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Consultation Overview Donut */}
        <div className="lg:col-span-4 soft-card p-5 flex flex-col justify-between">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-7 h-7 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
              <Stethoscope className="w-4 h-4" />
            </div>
            <h2 className="text-base font-semibold text-slate-800">
              Consultation Overview
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 my-auto py-2">
            {/* SVG Donut */}
            <div className="relative w-36 h-36 shrink-0">
              <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
                {(() => {
                  let accumulated = 0;
                  return consultationStats.map((seg) => {
                    const pct = seg.count / totalConsultations;
                    const dashLength = pct * circumference;
                    const dashOffset = -accumulated * circumference;
                    accumulated += pct;
                    return (
                      <circle
                        key={seg.label}
                        cx="70"
                        cy="70"
                        r={radius}
                        fill="transparent"
                        stroke={seg.color}
                        strokeWidth="18"
                        strokeDasharray={`${dashLength} ${circumference}`}
                        strokeDashoffset={dashOffset}
                        strokeLinecap="butt"
                      />
                    );
                  });
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-slate-800 leading-none">
                  {totalConsultations}
                </span>
                <span className="text-[11px] font-medium text-slate-500 mt-1">
                  Consultations
                </span>
              </div>
            </div>

            {/* Legend */}
            <div className="space-y-3 w-full max-w-[210px]">
              {consultationStats.map((item) => (
                <div
                  key={item.label}
                  className="flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2 text-slate-600">
                    <span className={`w-2.5 h-2.5 rounded-full ${item.dot}`} />
                    <span>{item.label}</span>
                  </div>
                  <span className="font-bold text-slate-800">{item.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Investigation Overview Bar Chart */}
        <div className="lg:col-span-3 soft-card p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                <FlaskConical className="w-4 h-4" />
              </div>
              <h2 className="text-base font-semibold text-slate-800">
                Investigation Overview
              </h2>
            </div>
          </div>

          <div
            onClick={() => onNavigate('investigations')}
            className="grid grid-cols-4 gap-3 items-end h-44 pt-4 cursor-pointer group"
            title="Click to open Investigations"
          >
            {investigationBars.map((bar) => (
              <div
                key={bar.label}
                className="flex flex-col items-center h-full justify-end"
              >
                <span className="text-xs font-bold text-slate-700 mb-1.5">
                  {bar.value}
                </span>
                <div className="w-full max-w-[44px] flex-1 flex items-end">
                  <div
                    style={{ height: `${bar.heightPct}%` }}
                    className={`w-full rounded-t-xl bg-gradient-to-t ${bar.gradient} opacity-90 group-hover:opacity-100 transition-all shadow-2xs`}
                  />
                </div>
                <span className="text-[11px] text-slate-500 text-center leading-tight mt-2 min-h-[28px]">
                  {bar.label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Patient Activities */}
      <div className="soft-card p-5">
        <div className="flex items-center gap-2 mb-3.5">
          <div className="w-7 h-7 rounded-lg bg-slate-100 text-slate-600 flex items-center justify-center">
            <Layers className="w-4 h-4" />
          </div>
          <h2 className="text-base font-semibold text-slate-800">
            Recent Patient Activities
          </h2>
        </div>

        <div className="divide-y divide-slate-100">
          {activities.slice(0, 6).map((act) => (
            <div
              key={act.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-center gap-3">
                {activityIcon(act.category)}
                <p className="text-sm text-slate-700">
                  <span className="font-semibold text-slate-800">
                    {act.category}:
                  </span>{' '}
                  {act.message}
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-slate-50 border border-slate-200/60 text-[11px] font-medium text-slate-500 self-start sm:self-center shrink-0">
                {act.timeAgo}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
