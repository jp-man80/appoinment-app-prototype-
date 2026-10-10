export type Language = 'en' | 'ta';
export type ThemeMode = 'cyber-dark' | 'arctic-light';

export type TabType = 
  | 'home' 
  | 'hospital-detail' 
  | 'booking' 
  | 'visits' 
  | 'ai-help' 
  | 'emergency' 
  | 'profile' 
  | 'doctor-desk'
  | 'login';

export type UserRole = 'patient' | 'doctor';

export interface QueueToast {
  id: string;
  message: string;
  messageTa: string;
  tokenNumber: number;
  type: 'info' | 'urgent' | 'turn';
}

export interface UserVitals {
  heartRate: number;
  spo2: number;
  bloodPressure: string;
  stress: 'Low' | 'Moderate' | 'High';
  lastUpdated: string;
}

export interface Prescription {
  id: string;
  doctorName: string;
  department: string;
  date: string;
  diagnosis: string;
  medicines: {
    name: string;
    dosage: string;
    timing: string;
    duration: string;
    taken: boolean;
  }[];
}

export interface User {
  id: string;
  name: string;
  nameTa: string;
  role: UserRole;
  phone: string;
  abhaId?: string;
  doctorLicenseNumber?: string;
  hospitalName?: string;
  department?: string;
  city: string;
  avatarText: string;
}

export interface Doctor {
  id: string;
  name: string;
  nameTa: string;
  qualifications: string;
  department: string;
  departmentTa: string;
  experienceYears: number;
  roomNumber: string;
  imageUrl: string;
  availableDays: string[];
  slots: string[];
  rating: number;
  reviewCount: number;
}

export interface Hospital {
  id: string;
  name: string;
  nameTa: string;
  address: string;
  addressTa: string;
  distanceKm: number;
  imageUrl: string;
  isLive: boolean;
  statusText: string;
  statusTextTa: string;
  estimatedWaitMins: number;
  currentToken: number;
  activeDoctorsCount: number;
  departments: string[];
  departmentsTa: string[];
  icuBedsAvailable: number;
  ventilatorsAvailable: number;
  phone: string;
  emergencyPhone: string;
  openingHours: string;
  doctors: Doctor[];
  about: string;
  aboutTa: string;
}

export interface QueueToken {
  id: string;
  tokenNumber: number;
  hospitalId: string;
  hospitalName: string;
  doctorName: string;
  department: string;
  roomNumber: string;
  date: string;
  timeSlot: string;
  patientName: string;
  patientAge: number;
  patientGender: 'Female' | 'Male' | 'Other';
  symptoms: string;
  status: 'serving' | 'waiting' | 'completed' | 'cancelled';
  bookedAt: string;
  estimatedWaitMinutes: number;
  aheadInQueue: number;
}

export interface SymptomAnalysisResult {
  urgency: 'low' | 'moderate' | 'critical';
  urgencyTitle: string;
  urgencyTitleTa: string;
  recommendedDepartment: string;
  recommendedDepartmentTa: string;
  recommendedDoctor: string;
  hospitalId: string;
  summary: string;
  summaryTa: string;
  firstAidAdvice: string[];
  firstAidAdviceTa: string[];
}
