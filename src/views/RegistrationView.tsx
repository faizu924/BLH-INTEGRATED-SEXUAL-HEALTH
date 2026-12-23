import React, { useState } from 'react';
import {
  UserPlus,
  Copy,
  User,
  Phone,
  HeartPulse,
  FileText,
  Lock,
  X,
  RotateCcw,
  Save,
  CalendarPlus,
} from 'lucide-react';
import type { DepartmentPage, Patient } from '../types';
import { DOCTORS } from '../data/mockData';

interface RegistrationViewProps {
  nextUhid: string;
  onRegisterPatient: (patient: Patient, bookAppointment: boolean) => void;
  onNavigate: (page: DepartmentPage) => void;
  onShowToast: (msg: string) => void;
}

export const RegistrationView: React.FC<RegistrationViewProps> = ({
  nextUhid,
  onRegisterPatient,
  onNavigate,
  onShowToast,
}) => {
  const [name, setName] = useState('');
  const [dob, setDob] = useState('');
  const [sexAtBirth, setSexAtBirth] = useState<'Male' | 'Female' | 'Other'>(
    'Male'
  );
  const [genderIdentity, setGenderIdentity] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');
  const [maritalStatus, setMaritalStatus] = useState('Single');

  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [pincode, setPincode] = useState('');

  const [conditions, setConditions] = useState('');
  const [medications, setMedications] = useState('');
  const [allergies, setAllergies] = useState('');
  const [surgeries, setSurgeries] = useState('');
  const [history, setHistory] = useState('');

  const [regDate, setRegDate] = useState('21 Dec 2026');
  const [patientType, setPatientType] = useState<'New' | 'Existing'>('New');
  const [doctor, setDoctor] = useState(DOCTORS[0]);
  const [commPhone, setCommPhone] = useState(true);
  const [commEmail, setCommEmail] = useState(false);
  const [commSms, setCommSms] = useState(false);
  const [consent, setConsent] = useState(false);

  const computedAge = (() => {
    if (!dob) return 'Auto';
    const year = parseInt(dob.split('-')[0], 10);
    if (isNaN(year)) return 'Auto';
    return `${Math.max(1, 2026 - year)} Years`;
  })();

  const handleReset = () => {
    setName('');
    setDob('');
    setMobile('');
    setEmail('');
    setAddress('');
    setCity('');
    setPincode('');
    setConditions('');
    setMedications('');
    setAllergies('');
    setSurgeries('');
    setHistory('');
    setConsent(false);
  };

  const handleSubmit = (bookAppointment: boolean) => {
    if (!name.trim() || !mobile.trim()) {
      onShowToast('Please enter at least Patient Name and Mobile Number.');
      return;
    }
    if (!consent) {
      onShowToast('Please confirm patient consent for registration and confidentiality.');
      return;
    }

    const ageNum =
      computedAge === 'Auto' ? 28 : parseInt(computedAge, 10) || 28;

    const newPatient: Patient = {
      id: nextUhid,
      name: name.trim(),
      age: ageNum,
      dob: dob || '15 Jan 1998',
      gender: sexAtBirth,
      genderIdentity: genderIdentity || undefined,
      mobile: mobile.startsWith('+91') ? mobile : `+91 ${mobile}`,
      email: email || undefined,
      address: address || 'Chennai',
      city: city || 'Chennai',
      state: stateName,
      pincode: pincode || '600001',
      lastVisit: regDate,
      doctor,
      status: 'Active',
      bloodGroup,
      occupation: 'Not specified',
      maritalStatus,
      patientType,
      registrationDate: regDate,
      avatarBg: 'bg-sky-100',
      avatarText: 'text-sky-700',
      medicalConditions: conditions,
      medications,
      allergies,
      surgeries,
      relevantHistory: history,
    };

    onRegisterPatient(newPatient, bookAppointment);
  };

  return (
    <div className="space-y-4">
      {/* Top Banner */}
      <div className="soft-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 border border-sky-100 flex items-center justify-center text-sky-600">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800">
              New Patient Registration
            </h1>
            <p className="text-xs text-slate-500">
              Register a new patient in Integrated Sexual Health
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 px-4 py-2 rounded-xl bg-sky-50/70 border border-sky-100">
          <div>
            <div className="text-[11px] font-medium text-slate-500">
              Generated UHID
            </div>
            <div className="text-base font-bold text-slate-800 tracking-wide">
              {nextUhid}
            </div>
          </div>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(nextUhid);
              onShowToast(`Copied UHID ${nextUhid}`);
            }}
            className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 cursor-pointer"
            title="Copy UHID"
          >
            <Copy className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 2x2 Soft Pastel Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* A. Personal Details */}
        <div className="soft-card overflow-hidden">
          <div className="px-5 py-3 bg-sky-50/70 border-b border-sky-100 flex items-center gap-2">
            <User className="w-4 h-4 text-sky-600" />
            <h2 className="text-sm font-bold text-slate-800">
              A. Personal Details
            </h2>
          </div>
          <div className="p-5 grid grid-cols-1 sm:grid-cols-3 gap-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Patient Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter full name"
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Date of Birth <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Age
              </label>
              <input
                type="text"
                value={computedAge}
                readOnly
                className="soft-input w-full px-3 py-2 text-xs bg-slate-50 text-slate-500"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Sex Assigned at Birth <span className="text-rose-500">*</span>
              </label>
              <select
                value={sexAtBirth}
                onChange={(e) =>
                  setSexAtBirth(e.target.value as 'Male' | 'Female' | 'Other')
                }
                className="soft-input w-full px-3 py-2 text-xs"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Gender Identity
              </label>
              <select
                value={genderIdentity}
                onChange={(e) => setGenderIdentity(e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              >
                <option value="">Select (Optional)</option>
                <option value="Man">Man</option>
                <option value="Woman">Woman</option>
                <option value="Non-binary">Non-binary</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Blood Group
              </label>
              <select
                value={bloodGroup}
                onChange={(e) => setBloodGroup(e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              >
                {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Marital Status
              </label>
              <select
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              >
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Prefer not to say">Prefer not to say</option>
              </select>
            </div>
          </div>
        </div>

        {/* B. Contact Details */}
        <div className="soft-card overflow-hidden">
          <div className="px-5 py-3 bg-violet-50/70 border-b border-violet-100 flex items-center gap-2">
            <Phone className="w-4 h-4 text-violet-600" />
            <h2 className="text-sm font-bold text-slate-800">
              B. Contact Details
            </h2>
          </div>
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Mobile Number <span className="text-rose-500">*</span>
              </label>
              <div className="flex gap-2">
                <span className="soft-input px-2.5 py-2 text-xs text-slate-600 bg-slate-50">
                  +91
                </span>
                <input
                  type="text"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="Enter mobile number"
                  className="soft-input flex-1 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Address <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={2}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Enter full address"
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2 grid grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  City <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Enter city"
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  State <span className="text-rose-500">*</span>
                </label>
                <select
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="soft-input w-full px-3 py-2 text-xs"
                >
                  <option value="Tamil Nadu">Tamil Nadu</option>
                  <option value="Karnataka">Karnataka</option>
                  <option value="Kerala">Kerala</option>
                  <option value="Maharashtra">Maharashtra</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Pincode <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="Enter pincode"
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </div>

        {/* C. Medical Information */}
        <div className="soft-card overflow-hidden">
          <div className="px-5 py-3 bg-emerald-50/70 border-b border-emerald-100 flex items-center gap-2">
            <HeartPulse className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-800">
              C. Medical Information
            </h2>
          </div>
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Existing Medical Conditions
              </label>
              <textarea
                rows={2}
                value={conditions}
                onChange={(e) => setConditions(e.target.value)}
                placeholder="e.g., Diabetes, Hypertension, etc."
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Current Medications
              </label>
              <textarea
                rows={2}
                value={medications}
                onChange={(e) => setMedications(e.target.value)}
                placeholder="e.g., Metformin, Amlodipine, etc."
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Drug Allergies
              </label>
              <textarea
                rows={2}
                value={allergies}
                onChange={(e) => setAllergies(e.target.value)}
                placeholder="e.g., Penicillin, Sulfa, etc."
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Previous Surgeries
              </label>
              <textarea
                rows={2}
                value={surgeries}
                onChange={(e) => setSurgeries(e.target.value)}
                placeholder="e.g., Appendectomy, etc."
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block font-semibold text-slate-700 mb-1">
                Relevant Medical History
              </label>
              <textarea
                rows={2}
                value={history}
                onChange={(e) => setHistory(e.target.value)}
                placeholder="Enter relevant medical history (if any)"
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        {/* D. Registration Details */}
        <div className="soft-card overflow-hidden">
          <div className="px-5 py-3 bg-amber-50/70 border-b border-amber-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-800">
              D. Registration Details
            </h2>
          </div>
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Registration Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={regDate}
                onChange={(e) => setRegDate(e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Patient Type <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-4 pt-1">
                {(['New', 'Existing'] as const).map((t) => (
                  <label
                    key={t}
                    className="inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <input
                      type="radio"
                      name="patientType"
                      checked={patientType === t}
                      onChange={() => setPatientType(t)}
                      className="accent-sky-500"
                    />
                    <span>{t} Patient</span>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Assigned Doctor <span className="text-rose-500">*</span>
              </label>
              <select
                value={doctor}
                onChange={(e) => setDoctor(e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              >
                {DOCTORS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Preferred Communication Method{' '}
                <span className="text-rose-500">*</span>
              </label>
              <div className="flex items-center gap-3 pt-1">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={commPhone}
                    onChange={(e) => setCommPhone(e.target.checked)}
                    className="accent-sky-500 rounded"
                  />
                  Phone
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={commEmail}
                    onChange={(e) => setCommEmail(e.target.checked)}
                    className="accent-sky-500 rounded"
                  />
                  Email
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={commSms}
                    onChange={(e) => setCommSms(e.target.checked)}
                    className="accent-sky-500 rounded"
                  />
                  SMS
                </label>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Consent Status <span className="text-rose-500">*</span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer text-slate-600">
                <input
                  type="checkbox"
                  checked={consent}
                  onChange={(e) => setConsent(e.target.checked)}
                  className="accent-sky-500 mt-0.5 rounded"
                />
                <span>
                  I have obtained the patient&apos;s consent for registration,
                  clinical care and data confidentiality.
                </span>
              </label>
            </div>

            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 flex items-start gap-2.5 text-slate-600">
              <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <span>
                All patient information will be kept confidential and accessed
                only by authorized clinical staff.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
        <button
          onClick={() => onNavigate('patients')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          Cancel
        </button>
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
        <button
          onClick={() => handleSubmit(false)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold shadow-2xs cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Save
        </button>
        <button
          onClick={() => handleSubmit(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
        >
          <CalendarPlus className="w-3.5 h-3.5" />
          Save &amp; Book Appointment
        </button>
      </div>
    </div>
  );
};
