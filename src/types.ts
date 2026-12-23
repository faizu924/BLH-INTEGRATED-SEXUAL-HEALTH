export type DepartmentPage =
  | 'dashboard'
  | 'patients'
  | 'registration'
  | 'appointments'
  | 'consultation'
  | 'investigations'
  | 'clinical-records'
  | 'emr'
  | 'reports';

export type PatientStatus = 'Active' | 'Follow-up' | 'Inactive';

export type AppointmentStatus =
  | 'Waiting'
  | 'Completed'
  | 'In Consultation'
  | 'Confirmed'
  | 'Scheduled'
  | 'Cancelled'
  | 'No Show';

export type InvestigationStatus = 'Completed' | 'Pending' | 'Sample Collected';

export interface Patient {
  id: string; // e.g. SH001
  name: string;
  age: number;
  dob: string;
  gender: 'Male' | 'Female' | 'Other';
  genderIdentity?: string;
  mobile: string;
  email?: string;
  address?: string;
  city?: string;
  state?: string;
  pincode?: string;
  lastVisit: string;
  doctor: string;
  status: PatientStatus;
  bloodGroup: string;
  occupation: string;
  maritalStatus: string;
  patientType: 'New' | 'Existing';
  registrationDate: string;
  avatarBg: string;
  avatarText: string;
  medicalConditions?: string;
  medications?: string;
  allergies?: string;
  surgeries?: string;
  relevantHistory?: string;
}

export interface Appointment {
  id: string; // APT001
  patientId: string;
  patientName: string;
  avatarBg: string;
  avatarText: string;
  doctor: string;
  date: string;
  time: string;
  type: string;
  status: AppointmentStatus;
  reason?: string;
  notes?: string;
}

export interface MedicationItem {
  id: string;
  medication: string;
  dosage: string;
  frequency: string;
  duration: string;
}

export interface ConsultationRecord {
  patientId: string;
  consultationType: string;
  appointmentDate: string;
  primaryComplaint: string;
  duration: string;
  severity: string;
  symptoms: string;
  prevTreatment: string;
  sexualHistory: string;
  exposureHistory: string;
  prevSti: string;
  protectionHistory: string;
  reproConcerns: string;
  clinicalConcerns: string;
  genExam: string;
  physExam: string;
  examFindings: string;
  examConsent: boolean;
  primaryDiag: string;
  secondaryDiag: string;
  icdCode: string;
  clinicalNotes: string;
  treatmentRec: string;
  counselling: boolean;
  invRequired: boolean;
  referralRequired: boolean;
  medications: MedicationItem[];
  followUpRequired: boolean;
  followUpDate: string;
  doctorInstructions: string;
}

export interface Investigation {
  id: string; // INV0001
  patientId: string;
  patientName: string;
  avatarBg: string;
  avatarText: string;
  testCategory: string;
  testName: string;
  sample: 'Blood' | 'Urine' | 'Swab' | 'Serum';
  orderDate: string;
  doctor: string;
  status: InvestigationStatus;
  resultValue?: string;
  testResult?: string;
  referenceRange?: string;
  labRemarks?: string;
  verifiedBy?: string;
  verificationDate?: string;
  reportFile?: string;
}

export interface ClinicalRecord {
  id: string; // CR-00128
  patientId: string;
  date: string;
  recordType:
    | 'Consultation'
    | 'Investigation'
    | 'Diagnosis'
    | 'Prescription'
    | 'Treatment'
    | 'Follow-up'
    | 'Sexual Health Assessment';
  doctor: string;
  summary: string;
}

export interface ActivityItem {
  id: string;
  category: 'New registration' | 'Consultation' | 'Prescription' | 'Investigation';
  message: string;
  timeAgo: string;
}

export interface BillItem {
  id: string;
  patientId: string;
  patientName: string;
  service: string;
  amount: string;
  date: string;
  status: 'Paid' | 'Pending';
}
