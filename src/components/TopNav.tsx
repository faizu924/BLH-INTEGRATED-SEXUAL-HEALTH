import React, { useEffect, useState } from 'react';
import {
  LayoutGrid,
  Users,
  Calendar,
  FlaskConical,
  FileText,
  BarChart3,
  Bell,
  LogOut,
  ArrowLeft,
  HeartHandshake,
  ChevronRight,
} from 'lucide-react';
import type { DepartmentPage } from '../types';

interface TopNavProps {
  currentPage: DepartmentPage;
  onNavigate: (page: DepartmentPage) => void;
  pendingLabCount: number;
  waitingCount: number;
}

const BREADCRUMB_MAP: Partial<Record<DepartmentPage, string>> = {
  registration: 'Patient Registration',
  appointments: 'Appointments',
  consultation: 'Consultation',
  investigations: 'Investigations',
  'clinical-records': 'Clinical Records',
  emr: 'Patient EMR',
  reports: 'Reports',
};

export const TopNav: React.FC<TopNavProps> = ({
  currentPage,
  onNavigate,
  pendingLabCount,
  waitingCount,
}) => {
  const [notifOpen, setNotifOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 80);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const formattedDate = now.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const formattedTime = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const navItems: {
    id: string;
    label: string;
    icon: React.ReactNode;
    onClick: () => void;
    activeOn?: DepartmentPage[];
  }[] = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: <LayoutGrid className="w-4 h-4" />,
      onClick: () => onNavigate('dashboard'),
      activeOn: ['dashboard'],
    },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: <Calendar className="w-4 h-4" />,
      onClick: () => onNavigate('appointments'),
      activeOn: ['appointments', 'emr'],
    },
    {
      id: 'patients',
      label: 'Patient Management',
      icon: <Users className="w-4 h-4" />,
      onClick: () => onNavigate('patients'),
      activeOn: ['patients', 'registration'],
    },
    {
      id: 'investigations',
      label: 'Investigations',
      icon: <FlaskConical className="w-4 h-4" />,
      onClick: () => onNavigate('investigations'),
      activeOn: ['investigations'],
    },
    {
      id: 'clinical-records',
      label: 'Clinical Records',
      icon: <FileText className="w-4 h-4" />,
      onClick: () => onNavigate('clinical-records'),
      activeOn: ['clinical-records', 'consultation'],
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: <BarChart3 className="w-4 h-4" />,
      onClick: () => onNavigate('reports'),
      activeOn: ['reports'],
    },
  ];

  const breadcrumb = BREADCRUMB_MAP[currentPage];
  const showBackToPatients =
    currentPage === 'registration' ||
    currentPage === 'consultation' ||
    currentPage === 'clinical-records';

  return (
    <>
    <header className="relative z-30 bg-white/95 backdrop-blur-md border-b border-slate-200/70">
      {/* Primary Top Navbar */}
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-14 flex items-center justify-between gap-4 border-b border-slate-100">
        {/* Brand Logo */}
        <button
          onClick={() => onNavigate('dashboard')}
          className="flex items-center shrink-0 cursor-pointer group"
          title="BloomLife Hospital"
        >
          <img
            src="/bloomlife-logo.png"
            alt="BloomLife Hospital"
            className="h-9 w-auto object-contain"
          />
        </button>

        {/* Nav Links */}
        <nav className="hidden xl:flex items-center gap-1 overflow-x-auto">
          {navItems.map((item) => {
            const isActive = item.activeOn?.includes(currentPage);
            return (
              <button
                key={item.id}
                onClick={item.onClick}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] border transition-colors duration-150 cursor-pointer whitespace-nowrap font-medium ${
                  isActive
                    ? 'bg-sky-50 text-sky-600 border-sky-200/70'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-transparent'
                }`}
              >
                <span className={isActive ? 'text-sky-500' : 'text-slate-400'}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right User & Utilities */}
        <div className="flex items-center gap-3 shrink-0 relative">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-100 to-violet-100 border border-sky-200/70 flex items-center justify-center text-xs font-semibold text-sky-700">
              DS
            </div>
            <div className="hidden sm:block text-left leading-tight">
              <div className="text-xs font-semibold text-slate-700">Dr. Smith</div>
              <div className="text-[10px] text-slate-400">Sexual Health</div>
            </div>
          </div>

          <button
            onClick={() => setNotifOpen((o) => !o)}
            className="relative p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-rose-400 ring-2 ring-white" />
          </button>

          {notifOpen && (
            <div className="absolute right-0 top-12 w-72 soft-card p-3 shadow-xl z-50 space-y-2 text-xs">
              <div className="font-bold text-slate-800 pb-1.5 border-b border-slate-100 flex justify-between items-center">
                <span>Clinical Alerts</span>
                <button
                  onClick={() => setNotifOpen(false)}
                  className="text-[11px] text-sky-600 cursor-pointer"
                >
                  Close
                </button>
              </div>
              <button
                onClick={() => {
                  setNotifOpen(false);
                  onNavigate('investigations');
                }}
                className="w-full text-left p-2 rounded-lg bg-rose-50/60 hover:bg-rose-50 text-slate-700 cursor-pointer"
              >
                <span className="font-semibold text-rose-600">
                  {pendingLabCount} Pending Lab Results
                </span>
                <div className="text-[11px] text-slate-500">
                  Click to review and enter results
                </div>
              </button>
              <button
                onClick={() => {
                  setNotifOpen(false);
                  onNavigate('appointments');
                }}
                className="w-full text-left p-2 rounded-lg bg-amber-50/60 hover:bg-amber-50 text-slate-700 cursor-pointer"
              >
                <span className="font-semibold text-amber-700">
                  {waitingCount} Waiting Patient(s)
                </span>
                <div className="text-[11px] text-slate-500">
                  View today&apos;s consultation queue
                </div>
              </button>
            </div>
          )}

          <button
            onClick={() => onNavigate('dashboard')}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
            title="Return to Dashboard"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Department Context Sub-header */}
      <div className="max-w-[1600px] mx-auto px-4 lg:px-6 h-12 flex items-center justify-between gap-4 bg-[#FAFCFF]">
        <div className="flex items-center gap-3 min-w-0">
          {showBackToPatients && (
            <button
              onClick={() => onNavigate('patients')}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-200/80 text-xs font-medium text-emerald-700 hover:bg-emerald-50/60 transition-colors cursor-pointer shrink-0 shadow-2xs"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              All Patients
            </button>
          )}

          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-violet-50 border border-violet-200/60 flex items-center justify-center text-violet-500 shrink-0">
              <HeartHandshake className="w-4 h-4" />
            </div>
            <button
              onClick={() => onNavigate('dashboard')}
              className="text-sm sm:text-base font-semibold text-slate-800 hover:text-sky-700 transition-colors truncate cursor-pointer"
            >
              Integrated Sexual Health
            </button>

            {breadcrumb && (
              <>
                <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                <span className="text-sm sm:text-base font-semibold text-slate-700 truncate">
                  {breadcrumb}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Live Date & Time */}
        <div className="hidden sm:flex items-center gap-2 text-xs text-slate-600 shrink-0">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          <span>{formattedDate}</span>
          <span className="font-semibold text-slate-800 tabular-nums">
            {formattedTime}
          </span>
        </div>
      </div>

      {/* Mobile / Tablet compact nav */}
      <div className="xl:hidden px-4 py-2 flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 bg-white">
        {(
          [
            { id: 'dashboard', label: 'Dashboard' },
            { id: 'appointments', label: 'Appointments' },
            { id: 'patients', label: 'Patient Management' },
            { id: 'registration', label: 'Registration' },
            { id: 'investigations', label: 'Investigations' },
            { id: 'clinical-records', label: 'Clinical Records' },
            { id: 'reports', label: 'Reports' },
          ] as { id: DepartmentPage; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            onClick={() => onNavigate(tab.id)}
            className={`px-2.5 py-1 rounded-lg text-xs font-medium border whitespace-nowrap cursor-pointer ${
              currentPage === tab.id
                ? 'bg-sky-50 text-sky-600 border-sky-200/70'
                : 'text-slate-600 hover:bg-slate-50 border-transparent'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </header>

    {/* Floating Bottom Navigation Dock when scrolled down */}
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-40 max-w-[95vw] transition-all duration-300 ${
        isScrolled
          ? 'opacity-100 translate-y-0 pointer-events-auto'
          : 'opacity-0 translate-y-6 pointer-events-none'
      }`}
    >
      <nav className="flex items-center gap-1 px-2.5 py-2 rounded-2xl bg-white/95 backdrop-blur-md border border-slate-200/90 shadow-lg overflow-x-auto">
        {navItems.map((item) => {
          const isActive = item.activeOn?.includes(currentPage);
          return (
            <button
              key={`bottom-${item.id}`}
              onClick={item.onClick}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[12px] border transition-colors duration-150 cursor-pointer whitespace-nowrap font-medium ${
                isActive
                  ? 'bg-sky-50 text-sky-600 border-sky-200/70'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-transparent'
              }`}
            >
              <span className={isActive ? 'text-sky-500' : 'text-slate-400'}>
                {item.icon}
              </span>
              {item.label}
            </button>
          );
        })}
      </nav>
    </div>
    </>
  );
};
