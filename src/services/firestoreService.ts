import { 
  collection, 
  doc, 
  setDoc, 
  getDoc, 
  getDocs, 
  onSnapshot, 
  updateDoc 
} from 'firebase/firestore';
import { db } from '../firebase';
import { Hospital, QueueToken, User } from '../types';
import { INITIAL_HOSPITALS } from '../data/mockData';
import { handleFirestoreError, OperationType } from '../utils/firestoreErrors';

const HOSPITALS_COL = 'hospitals';
const TOKENS_COL = 'tokens';
const USERS_COL = 'users';
const EMERGENCY_COL = 'emergency';
const PRESCRIPTIONS_COL = 'prescriptions';
const VITALS_COL = 'vitals';

// Seed initial hospitals if collection is empty
export async function seedHospitalsIfEmpty(): Promise<Hospital[]> {
  try {
    const snap = await getDocs(collection(db, HOSPITALS_COL));
    if (snap.empty) {
      console.log('Seeding initial Karur hospital telemetry to Firestore...');
      for (const hosp of INITIAL_HOSPITALS) {
        await setDoc(doc(db, HOSPITALS_COL, hosp.id), {
          ...hosp,
          updatedAt: new Date().toISOString()
        });
      }
      return INITIAL_HOSPITALS;
    } else {
      return snap.docs.map(d => d.data() as Hospital);
    }
  } catch (error) {
    console.warn('Firestore hospital fetch/seed notice (using local initial):', error);
    return INITIAL_HOSPITALS;
  }
}

// Subscribe to real-time hospital updates across all users & screens
export function subscribeToHospitals(
  onUpdate: (hospitals: Hospital[]) => void
): () => void {
  const colRef = collection(db, HOSPITALS_COL);
  return onSnapshot(
    colRef,
    (snapshot) => {
      if (!snapshot.empty) {
        const list = snapshot.docs.map(d => d.data() as Hospital);
        onUpdate(list);
      }
    },
    (error) => {
      console.warn('Real-time hospital listener fallback:', error.message);
    }
  );
}

// Save or update hospital token in Firestore
export async function updateHospitalToken(
  hospitalId: string, 
  currentToken: number, 
  estimatedWaitMins: number
): Promise<void> {
  const docRef = doc(db, HOSPITALS_COL, hospitalId);
  try {
    await updateDoc(docRef, {
      currentToken,
      estimatedWaitMins,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    try {
      const target = INITIAL_HOSPITALS.find(h => h.id === hospitalId);
      if (target) {
        await setDoc(docRef, {
          ...target,
          currentToken,
          estimatedWaitMins,
          updatedAt: new Date().toISOString()
        });
      }
    } catch (fallbackErr) {
      handleFirestoreError(fallbackErr, OperationType.UPDATE, `${HOSPITALS_COL}/${hospitalId}`);
    }
  }
}

// Book a new OPD Queue Token in Firestore
export async function saveQueueToken(token: QueueToken): Promise<void> {
  const docRef = doc(db, TOKENS_COL, token.id);
  try {
    await setDoc(docRef, {
      ...token,
      createdAt: new Date().toISOString()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `${TOKENS_COL}/${token.id}`);
  }
}

// Update token status (e.g. cancelled, completed, serving)
export async function updateQueueTokenStatus(tokenId: string, status: string): Promise<void> {
  const docRef = doc(db, TOKENS_COL, tokenId);
  try {
    await updateDoc(docRef, {
      status,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `${TOKENS_COL}/${tokenId}`);
  }
}

// Subscribe to active tokens for current user
export function subscribeToUserTokens(
  patientName: string,
  onUpdate: (tokens: QueueToken[]) => void
): () => void {
  const colRef = collection(db, TOKENS_COL);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const tokens = snapshot.docs
        .map(d => d.data() as QueueToken)
        .filter(t => t.patientName === patientName && t.status !== 'cancelled');
      onUpdate(tokens);
    },
    (error) => {
      console.warn('Real-time token listener notice:', error.message);
    }
  );
}

// Subscribe to OPD queue stream for doctor desk
export function subscribeToHospitalQueue(
  hospitalId: string,
  onUpdate: (tokens: QueueToken[]) => void
): () => void {
  const colRef = collection(db, TOKENS_COL);
  return onSnapshot(
    colRef,
    (snapshot) => {
      const tokens = snapshot.docs
        .map(d => d.data() as QueueToken)
        .filter(t => t.hospitalId === hospitalId);
      onUpdate(tokens);
    },
    (error) => {
      console.warn('Hospital queue listener notice:', error.message);
    }
  );
}

// Save User Profile in Firestore
export async function saveUserProfile(user: User): Promise<void> {
  const docRef = doc(db, USERS_COL, user.id);
  try {
    await setDoc(docRef, {
      ...user,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `${USERS_COL}/${user.id}`);
  }
}

// Emergency broadcast state sync
export async function syncEmergencyState(isBroadcastActive: boolean, ambulanceEtaMins: number): Promise<void> {
  const docRef = doc(db, EMERGENCY_COL, 'status');
  try {
    await setDoc(docRef, {
      id: 'status',
      isBroadcastActive,
      ambulanceEtaMins,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (err) {
    console.warn('Emergency sync fallback:', err);
  }
}

// Save Biometric Vitals Reading to Firestore
export async function saveVitalsRecord(vitals: {
  userId: string;
  patientName: string;
  bpm: number;
  spo2: number;
  bp: string;
}): Promise<void> {
  const id = `vital-${Date.now()}`;
  const docRef = doc(db, VITALS_COL, id);
  try {
    await setDoc(docRef, {
      id,
      ...vitals,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    console.warn('Save vitals notice:', err);
  }
}

export interface MedicineItem {
  id: string;
  name: string;
  timing: string;
  taken: boolean;
}

// Seed & Subscribe to E-Prescriptions in Firestore
export function subscribeToPrescriptions(
  patientName: string,
  onUpdate: (meds: MedicineItem[]) => void
): () => void {
  const docRef = doc(db, PRESCRIPTIONS_COL, 'rx-priya-01');
  
  // Seed default if not exists
  getDoc(docRef).then((snap) => {
    if (!snap.exists()) {
      const defaultMeds: MedicineItem[] = [
        { id: 'm1', name: 'Tab. Metoprolol 25mg', timing: 'Morning & Night (After Food)', taken: true },
        { id: 'm2', name: 'Tab. Ecosprin 75mg', timing: 'After Lunch (1-0-0)', taken: false },
        { id: 'm3', name: 'Tab. Atorvastatin 10mg', timing: 'Bedtime (0-0-1)', taken: false },
      ];
      setDoc(docRef, {
        id: 'rx-priya-01',
        patientName: 'Priya Ramesh',
        doctorName: 'Dr. K. R. Selvaraj',
        department: 'Cardiology',
        medicines: defaultMeds,
        refillRequested: false,
        updatedAt: new Date().toISOString()
      }).catch(console.warn);
      onUpdate(defaultMeds);
    } else {
      const data = snap.data();
      if (data && data.medicines) {
        onUpdate(data.medicines);
      }
    }
  }).catch(console.warn);

  return onSnapshot(docRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.data();
      if (data && data.medicines) {
        onUpdate(data.medicines);
      }
    }
  });
}

// Update medicine taken checkbox in Firestore
export async function updateMedicineTakenInFirestore(medId: string, taken: boolean, currentMeds: MedicineItem[]): Promise<void> {
  const docRef = doc(db, PRESCRIPTIONS_COL, 'rx-priya-01');
  const updated = currentMeds.map(m => m.id === medId ? { ...m, taken } : m);
  try {
    await updateDoc(docRef, {
      medicines: updated,
      updatedAt: new Date().toISOString()
    });
  } catch (err) {
    console.warn('Medicine status update notice:', err);
  }
}

// Request 1-Tap Pharmacy Refill in Firestore
export async function requestRefillInFirestore(): Promise<void> {
  const docRef = doc(db, PRESCRIPTIONS_COL, 'rx-priya-01');
  try {
    await updateDoc(docRef, {
      refillRequested: true,
      refillTimestamp: new Date().toISOString()
    });
  } catch (err) {
    console.warn('Refill request notice:', err);
  }
}
