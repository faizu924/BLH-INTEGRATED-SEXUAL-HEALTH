import React, { useEffect, useState } from 'react';
import {
  User,
  Calendar,
  Phone,
  Stethoscope,
  Heart,
  FileText,
  Pill,
  CalendarCheck,
  Plus,
  Trash2,
  X,
  Save,
  CheckCircle2,
  FileDown,
} from 'lucide-react';
import type {
  ConsultationRecord,
  DepartmentPage,
  MedicationItem,
  Patient,
} from '../types';
import { downloadTextFile } from '../utils/exportUtils';

interface ConsultationViewProps {
  patient: Patient;
  patients: Patient[];
  consultation?: ConsultationRecord;
  onSelectPatient: (id: string) => void;
  onSaveConsultation: (record: ConsultationRecord, complete: boolean) => void;
  onBookFollowUp: (patient: Patient, followUpDate: string, notes: string) => void;
  onNavigate: (page: DepartmentPage) => void;
  onShowToast: (msg: string) => void;
}

const buildDefaultConsultation = (patient: Patient): ConsultationRecord => ({
  patientId: patient.id,
  consultationType: 'Sexual Health Consultation',
  appointmentDate: `${patient.lastVisit}, 10:30 AM`,
  primaryComplaint: 'Routine sexual health evaluation',
  duration: '1 Week',
  severity: 'Mild',
  symptoms: patient.relevantHistory || 'No acute symptoms reported.',
  prevTreatment: 'None.',
  sexualHistory: 'Sexually active.',
  exposureHistory: 'No recent high-risk exposure reported.',
  prevSti: 'No',
  protectionHistory: 'Occasional condom use',
  reproConcerns: 'None.',
  clinicalConcerns: 'Preventive screening & counselling.',
  genExam: 'Patient conscious, afebrile, vitals stable.',
  physExam: 'Unremarkable clinical examination.',
  examFindings: 'No lesions or discharge.',
  examConsent: true,
  primaryDiag: 'Routine Screening',
  secondaryDiag: 'None',
  icdCode: 'Z11.3',
  clinicalNotes: 'Standard STI screening panel advised.',
  treatmentRec: 'Counselling and preventive care.',
  counselling: true,
  invRequired: true,
  referralRequired: false,
  medications: [],
  followUpRequired: true,
  followUpDate: '28 Dec 2026',
  doctorInstructions: 'Review investigation results at follow-up.',
});

export const ConsultationView: React.FC<ConsultationViewProps> = ({
  patient,
  patients,
  consultation,
  onSelectPatient,
  onSaveConsultation,
  onBookFollowUp,
  onNavigate,
  onShowToast,
}) => {
  const [form, setForm] = useState<ConsultationRecord>(
    () => consultation ?? buildDefaultConsultation(patient)
  );

  // Sync whenever patient changes
  useEffect(() => {
    setForm(consultation ?? buildDefaultConsultation(patient));
  }, [patient.id, consultation]);

  const updateField = <K extends keyof ConsultationRecord>(
    key: K,
    val: ConsultationRecord[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleAddMedication = () => {
    const newMed: MedicationItem = {
      id: String(Date.now()),
      medication: 'Cefixime',
      dosage: '400 mg',
      frequency: 'Single Dose',
      duration: '1 Day',
    };
    updateField('medications', [...form.medications, newMed]);
  };

  const handleUpdateMed = (
    id: string,
    key: keyof MedicationItem,
    val: string
  ) => {
    updateField(
      'medications',
      form.medications.map((m) => (m.id === id ? { ...m, [key]: val } : m))
    );
  };

  const handleDeleteMedication = (id: string) => {
    updateField(
      'medications',
      form.medications.filter((m) => m.id !== id)
    );
  };

  const handleGenerateSummary = () => {
    const medsText =
      form.medications.length > 0
        ? form.medications
            .map(
              (m, i) =>
                `  ${i + 1}. ${m.medication} ${m.dosage} — ${m.frequency} (${m.duration})`
            )
            .join('\n')
        : '  None prescribed';
    const summary = [
      `BLOOMLIFE HOSPITAL — INTEGRATED SEXUAL HEALTH`,
      `CLINICAL CONSULTATION SUMMARY`,
      `=============================================`,
      `Patient: ${patient.name} (UHID: ${patient.id})`,
      `Age / Gender: ${patient.age} Years / ${patient.gender}`,
      `Doctor: ${patient.doctor}`,
      `Date: ${form.appointmentDate}`,
      ``,
      `Chief Complaint: ${form.primaryComplaint} (${form.duration}, ${form.severity})`,
      `Symptoms: ${form.symptoms}`,
      `Primary Diagnosis: ${form.primaryDiag} (ICD-10: ${form.icdCode})`,
      `Clinical Notes: ${form.clinicalNotes}`,
      ``,
      `Treatment Plan: ${form.treatmentRec}`,
      `Medications:\n${medsText}`,
      ``,
      `Follow-up Date: ${form.followUpRequired ? form.followUpDate : 'Not required'}`,
      `Instructions: ${form.doctorInstructions}`,
    ].join('\n');

    downloadTextFile(`Clinical_Summary_${patient.id}.txt`, summary);
    onShowToast(`Downloaded Clinical_Summary_${patient.id}.txt`);
  };

  return (
    <div className="space-y-4">
      {/* A. Patient Information */}
      <div className="soft-card overflow-hidden">
        <div className="px-5 py-2.5 bg-sky-50/70 border-b border-sky-100 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-sky-600" />
            <h2 className="text-sm font-bold text-slate-800">
              A. Patient Information
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Switch Patient:</span>
            <select
              value={patient.id}
              onChange={(e) => onSelectPatient(e.target.value)}
              className="soft-input px-2.5 py-1 text-xs font-semibold text-slate-700"
            >
              {patients.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.id})
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-full ${patient.avatarBg} ${patient.avatarText} flex items-center justify-center text-base font-bold`}
            >
              {patient.name.charAt(0)}
            </div>
            <div>
              <div className="text-sm font-bold text-slate-800">
                {patient.name}
              </div>
              <div className="text-slate-500">UHID: {patient.id}</div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <Calendar className="w-4 h-4 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-400">Age</div>
              <div className="font-semibold text-slate-800">
                {patient.age} Years
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <User className="w-4 h-4 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-400">Gender</div>
              <div className="font-semibold text-slate-800">
                {patient.gender}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <Phone className="w-4 h-4 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-400">Contact Number</div>
              <div className="font-semibold text-slate-800">
                {patient.mobile}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <Calendar className="w-4 h-4 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-400">Appointment Date</div>
              <div className="font-semibold text-slate-800">
                {form.appointmentDate}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-600">
            <Stethoscope className="w-4 h-4 text-slate-400" />
            <div>
              <div className="text-[11px] text-slate-400">Doctor</div>
              <div className="font-semibold text-slate-800">
                {patient.doctor}
              </div>
            </div>
          </div>

          <div className="px-3.5 py-2 rounded-xl bg-sky-50 border border-sky-100">
            <div className="text-[10px] text-slate-500">Consultation Type</div>
            <div className="font-bold text-slate-800">
              {form.consultationType}
            </div>
          </div>
        </div>
      </div>

      {/* B & C Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* B. Chief Complaints */}
        <div className="soft-card overflow-hidden">
          <div className="px-5 py-2.5 bg-violet-50/70 border-b border-violet-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-violet-600" />
            <h2 className="text-sm font-bold text-slate-800">
              B. Chief Complaints
            </h2>
          </div>
          <div className="p-4 space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div className="sm:col-span-2">
                <label className="block font-semibold text-slate-700 mb-1">
                  Primary Complaint <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.primaryComplaint}
                  onChange={(e) =>
                    updateField('primaryComplaint', e.target.value)
                  }
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Duration <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.duration}
                  onChange={(e) => updateField('duration', e.target.value)}
                  className="soft-input w-full px-2.5 py-2 text-xs"
                >
                  <option>1 - 3 Days</option>
                  <option>1 Week</option>
                  <option>2 Weeks</option>
                  <option>1 Month+</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Severity <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.severity}
                  onChange={(e) => updateField('severity', e.target.value)}
                  className="soft-input w-full px-2.5 py-2 text-xs"
                >
                  <option>Mild</option>
                  <option>Moderate</option>
                  <option>Severe</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Symptoms <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={2}
                value={form.symptoms}
                onChange={(e) => updateField('symptoms', e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Previous Treatment
              </label>
              <textarea
                rows={2}
                value={form.prevTreatment}
                onChange={(e) => updateField('prevTreatment', e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>

        {/* C. Sexual Health Assessment */}
        <div className="soft-card overflow-hidden">
          <div className="px-5 py-2.5 bg-sky-50/70 border-b border-sky-100 flex items-center gap-2">
            <Heart className="w-4 h-4 text-sky-600" />
            <h2 className="text-sm font-bold text-slate-800">
              C. Sexual Health Assessment
            </h2>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Relevant Sexual Health History
              </label>
              <textarea
                rows={2}
                value={form.sexualHistory}
                onChange={(e) => updateField('sexualHistory', e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Relevant Exposure History
              </label>
              <textarea
                rows={2}
                value={form.exposureHistory}
                onChange={(e) => updateField('exposureHistory', e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Previous STI History
              </label>
              <select
                value={form.prevSti}
                onChange={(e) => updateField('prevSti', e.target.value)}
                className="soft-input w-full px-2.5 py-2 text-xs"
              >
                <option>No</option>
                <option>Yes</option>
                <option>Unknown</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Protection / Contraception History
              </label>
              <select
                value={form.protectionHistory}
                onChange={(e) =>
                  updateField('protectionHistory', e.target.value)
                }
                className="soft-input w-full px-2.5 py-2 text-xs"
              >
                <option>Occasional condom use</option>
                <option>Consistent condom use</option>
                <option>None</option>
                <option>Oral contraceptives</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Reproductive Health Concerns
              </label>
              <textarea
                rows={2}
                value={form.reproConcerns}
                onChange={(e) => updateField('reproConcerns', e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Patient&apos;s Clinical Concerns
              </label>
              <textarea
                rows={2}
                value={form.clinicalConcerns}
                onChange={(e) =>
                  updateField('clinicalConcerns', e.target.value)
                }
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* D & E Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* D. Clinical Examination */}
        <div className="soft-card overflow-hidden">
          <div className="px-5 py-2.5 bg-emerald-50/70 border-b border-emerald-100 flex items-center gap-2">
            <Stethoscope className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-800">
              D. Clinical Examination
            </h2>
          </div>
          <div className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                General Examination
              </label>
              <textarea
                rows={2}
                value={form.genExam}
                onChange={(e) => updateField('genExam', e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Relevant Physical Examination
              </label>
              <textarea
                rows={2}
                value={form.physExam}
                onChange={(e) => updateField('physExam', e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Examination Findings
              </label>
              <textarea
                rows={2}
                value={form.examFindings}
                onChange={(e) => updateField('examFindings', e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1.5">
                Examination Consent <span className="text-rose-500">*</span>
              </label>
              <label className="flex items-start gap-2 cursor-pointer text-slate-600 pt-1">
                <input
                  type="checkbox"
                  checked={form.examConsent}
                  onChange={(e) => updateField('examConsent', e.target.checked)}
                  className="accent-sky-500 mt-0.5 rounded"
                />
                <span>
                  Consent obtained from patient for clinical examination.
                </span>
              </label>
            </div>
          </div>
        </div>

        {/* E. Diagnosis */}
        <div className="soft-card overflow-hidden">
          <div className="px-5 py-2.5 bg-amber-50/70 border-b border-amber-100 flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-800">E. Diagnosis</h2>
          </div>
          <div className="p-4 space-y-3 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Primary Diagnosis <span className="text-rose-500">*</span>
                </label>
                <select
                  value={form.primaryDiag}
                  onChange={(e) => updateField('primaryDiag', e.target.value)}
                  className="soft-input w-full px-2.5 py-2 text-xs"
                >
                  <option>Urethritis</option>
                  <option>Chlamydia Infection</option>
                  <option>Gonococcal Infection</option>
                  <option>Routine Screening</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Secondary Diagnosis
                </label>
                <select
                  value={form.secondaryDiag}
                  onChange={(e) => updateField('secondaryDiag', e.target.value)}
                  className="soft-input w-full px-2.5 py-2 text-xs"
                >
                  <option>Suspected STI</option>
                  <option>None</option>
                  <option>Partner Notification Advised</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  ICD-10 Code <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.icdCode}
                  onChange={(e) => updateField('icdCode', e.target.value)}
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Clinical Notes
              </label>
              <textarea
                rows={2}
                value={form.clinicalNotes}
                onChange={(e) => updateField('clinicalNotes', e.target.value)}
                className="soft-input w-full px-3 py-2 text-xs"
              />
            </div>
          </div>
        </div>
      </div>

      {/* F & G Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* F. Treatment Plan */}
        <div className="lg:col-span-7 soft-card overflow-hidden">
          <div className="px-5 py-2.5 bg-rose-50/70 border-b border-rose-100 flex items-center gap-2">
            <Pill className="w-4 h-4 text-rose-500" />
            <h2 className="text-sm font-bold text-slate-800">
              F. Treatment Plan
            </h2>
          </div>
          <div className="p-4 grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
            <div className="md:col-span-5 space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Treatment Recommendation{' '}
                  <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={form.treatmentRec}
                  onChange={(e) => updateField('treatmentRec', e.target.value)}
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div className="space-y-1.5">
                <div className="font-semibold text-slate-700">
                  Additional Plan
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.counselling}
                    onChange={(e) =>
                      updateField('counselling', e.target.checked)
                    }
                    className="accent-sky-500 rounded"
                  />
                  Counselling
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.invRequired}
                    onChange={(e) =>
                      updateField('invRequired', e.target.checked)
                    }
                    className="accent-sky-500 rounded"
                  />
                  Investigation Required
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.referralRequired}
                    onChange={(e) =>
                      updateField('referralRequired', e.target.checked)
                    }
                    className="accent-sky-500 rounded"
                  />
                  Referral Required
                </label>
              </div>
            </div>

            <div className="md:col-span-7 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700">
                  Medication <span className="text-rose-500">*</span>
                </span>
                <button
                  onClick={handleAddMedication}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200/60 hover:bg-sky-100 text-[11px] font-semibold cursor-pointer"
                >
                  <Plus className="w-3 h-3" />
                  Add Medication
                </button>
              </div>

              <div className="border border-slate-100 rounded-xl overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[11px] font-semibold text-slate-500 border-b border-slate-100">
                      <th className="py-2 px-2">#</th>
                      <th className="py-2 px-2">Medication</th>
                      <th className="py-2 px-2">Dosage</th>
                      <th className="py-2 px-2">Frequency</th>
                      <th className="py-2 px-2">Duration</th>
                      <th className="py-2 px-2 text-right">Del</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {form.medications.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-4 text-center text-slate-400"
                        >
                          No medications added yet. Click &ldquo;+ Add
                          Medication&rdquo;.
                        </td>
                      </tr>
                    ) : (
                      form.medications.map((med, idx) => (
                        <tr key={med.id}>
                          <td className="py-1.5 px-2 text-slate-500">
                            {idx + 1}
                          </td>
                          <td className="py-1.5 px-1.5">
                            <input
                              type="text"
                              value={med.medication}
                              onChange={(e) =>
                                handleUpdateMed(
                                  med.id,
                                  'medication',
                                  e.target.value
                                )
                              }
                              className="soft-input w-full px-2 py-1 text-xs font-medium"
                            />
                          </td>
                          <td className="py-1.5 px-1.5">
                            <input
                              type="text"
                              value={med.dosage}
                              onChange={(e) =>
                                handleUpdateMed(med.id, 'dosage', e.target.value)
                              }
                              className="soft-input w-16 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="py-1.5 px-1.5">
                            <input
                              type="text"
                              value={med.frequency}
                              onChange={(e) =>
                                handleUpdateMed(
                                  med.id,
                                  'frequency',
                                  e.target.value
                                )
                              }
                              className="soft-input w-24 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="py-1.5 px-1.5">
                            <input
                              type="text"
                              value={med.duration}
                              onChange={(e) =>
                                handleUpdateMed(
                                  med.id,
                                  'duration',
                                  e.target.value
                                )
                              }
                              className="soft-input w-16 px-2 py-1 text-xs"
                            />
                          </td>
                          <td className="py-1.5 px-2 text-right">
                            <button
                              onClick={() => handleDeleteMedication(med.id)}
                              className="p-1 rounded hover:bg-rose-50 text-rose-500 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* G. Follow-up */}
        <div className="lg:col-span-5 soft-card overflow-hidden">
          <div className="px-5 py-2.5 bg-sky-50/70 border-b border-sky-100 flex items-center gap-2">
            <CalendarCheck className="w-4 h-4 text-sky-600" />
            <h2 className="text-sm font-bold text-slate-800">G. Follow-up</h2>
          </div>
          <div className="p-4 space-y-3 text-xs">
            <label className="flex items-center gap-2 font-semibold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.followUpRequired}
                onChange={(e) =>
                  updateField('followUpRequired', e.target.checked)
                }
                className="accent-sky-500 rounded"
              />
              Follow-up Required
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Follow-up Date <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={form.followUpDate}
                  onChange={(e) => updateField('followUpDate', e.target.value)}
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Doctor Instructions
                </label>
                <textarea
                  rows={3}
                  value={form.doctorInstructions}
                  onChange={(e) =>
                    updateField('doctorInstructions', e.target.value)
                  }
                  className="soft-input w-full px-3 py-2 text-xs"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="flex flex-wrap items-center justify-end gap-2.5 pt-1">
        <button
          onClick={() => onNavigate('patients')}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
          Cancel
        </button>
        <button
          onClick={() => onSaveConsultation(form, false)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Save Draft
        </button>
        <button
          onClick={() => {
            onSaveConsultation(form, true);
            onNavigate('dashboard');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-semibold shadow-2xs cursor-pointer"
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          Complete Consultation
        </button>
        <button
          onClick={handleGenerateSummary}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-xs font-medium text-slate-700 cursor-pointer"
        >
          <FileDown className="w-3.5 h-3.5" />
          Generate Clinical Summary
        </button>
        <button
          onClick={() =>
            onBookFollowUp(patient, form.followUpDate, form.doctorInstructions)
          }
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold shadow-2xs cursor-pointer"
        >
          <CalendarCheck className="w-3.5 h-3.5" />
          Book Follow-up
        </button>
      </div>
    </div>
  );
};
