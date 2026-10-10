import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import { initializeApp, getApps } from 'firebase/app';
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  query,
  where 
} from 'firebase/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 1. Read Firebase Configuration
const firebaseConfigPath = path.resolve(__dirname, 'firebase-applet-config.json');
let firebaseConfig: any = {};

if (fs.existsSync(firebaseConfigPath)) {
  firebaseConfig = JSON.parse(fs.readFileSync(firebaseConfigPath, 'utf-8'));
} else {
  console.warn('Warning: firebase-applet-config.json not found on backend.');
}

// 2. Initialize Firebase on Backend
const fbApp = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
const db = getFirestore(fbApp, firebaseConfig.firestoreDatabaseId);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// -------------------------------------------------------------
// BACKEND REST API ROUTES (CONNECTED TO CLOUD FIRESTORE)
// -------------------------------------------------------------

// Backend Health & Firestore Connectivity Check
app.get('/api/health', async (_req: Request, res: Response) => {
  const start = performance.now();
  try {
    const pingRef = doc(db, 'test', 'backend-health');
    await setDoc(pingRef, {
      backend: 'Express.js',
      timestamp: new Date().toISOString(),
      status: 'active'
    });
    const snap = await getDoc(pingRef);
    const latencyMs = Math.round(performance.now() - start);

    res.json({
      status: 'healthy',
      backend: 'Node.js Express Server',
      database: 'Google Cloud Firestore',
      databaseId: firebaseConfig.firestoreDatabaseId || 'default',
      projectId: firebaseConfig.projectId || 'unknown',
      firestoreConnected: snap.exists(),
      latencyMs,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    res.status(500).json({
      status: 'degraded',
      backend: 'Node.js Express Server',
      error: error?.message || String(error),
      databaseId: firebaseConfig.firestoreDatabaseId
    });
  }
});

// GET /api/hospitals - Fetch all hospitals from Firestore
app.get('/api/hospitals', async (_req: Request, res: Response) => {
  try {
    const colRef = collection(db, 'hospitals');
    const snapshot = await getDocs(colRef);
    const hospitals = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ success: true, count: hospitals.length, hospitals });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || String(error) });
  }
});

// POST /api/hospitals/:id/advance-token - Advance token in Firestore
app.post('/api/hospitals/:id/advance-token', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { nextToken, estimatedWaitMins } = req.body;

  try {
    const docRef = doc(db, 'hospitals', id);
    await updateDoc(docRef, {
      currentToken: nextToken,
      estimatedWaitMins: estimatedWaitMins ?? 12,
      updatedAt: new Date().toISOString()
    });

    const updatedSnap = await getDoc(docRef);
    res.json({
      success: true,
      message: `Hospital ${id} serving token advanced to #${nextToken}`,
      hospital: updatedSnap.data()
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || String(error) });
  }
});

// GET /api/tokens - Query tokens from Firestore
app.get('/api/tokens', async (req: Request, res: Response) => {
  const { patientName, hospitalId } = req.query;

  try {
    const colRef = collection(db, 'tokens');
    const snapshot = await getDocs(colRef);
    let tokens = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

    if (patientName) {
      tokens = tokens.filter((t: any) => t.patientName === patientName);
    }
    if (hospitalId) {
      tokens = tokens.filter((t: any) => t.hospitalId === hospitalId);
    }

    res.json({ success: true, count: tokens.length, tokens });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || String(error) });
  }
});

// POST /api/tokens - Book a new OPD Queue Token in Firestore
app.post('/api/tokens', async (req: Request, res: Response) => {
  const tokenData = req.body;

  if (!tokenData || !tokenData.tokenNumber || !tokenData.hospitalId) {
    res.status(400).json({ success: false, error: 'Missing required token parameters' });
    return;
  }

  const id = tokenData.id || `token-${Date.now()}`;
  try {
    const docRef = doc(db, 'tokens', id);
    const payload = {
      ...tokenData,
      id,
      status: tokenData.status || 'waiting',
      createdAt: new Date().toISOString()
    };
    await setDoc(docRef, payload);

    res.status(201).json({
      success: true,
      message: `Queue Token #${tokenData.tokenNumber} successfully booked in Firestore!`,
      token: payload
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || String(error) });
  }
});

// PATCH /api/tokens/:id/status - Update token status in Firestore
app.patch('/api/tokens/:id/status', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const docRef = doc(db, 'tokens', id);
    await updateDoc(docRef, {
      status,
      updatedAt: new Date().toISOString()
    });
    res.json({ success: true, message: `Token ${id} status updated to ${status}` });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || String(error) });
  }
});

// GET /api/prescriptions/:id - Fetch prescription from Firestore
app.get('/api/prescriptions/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const docRef = doc(db, 'prescriptions', id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) {
      res.status(404).json({ success: false, message: 'Prescription not found' });
      return;
    }
    res.json({ success: true, prescription: snap.data() });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || String(error) });
  }
});

// POST /api/prescriptions/:id/refill - Jan Aushadhi refill request
app.post('/api/prescriptions/:id/refill', async (req: Request, res: Response) => {
  const { id } = req.params;
  try {
    const docRef = doc(db, 'prescriptions', id);
    await updateDoc(docRef, {
      refillRequested: true,
      refillTimestamp: new Date().toISOString()
    });
    res.json({ success: true, message: 'Pharmacy refill successfully dispatched via backend Firestore' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || String(error) });
  }
});

// POST /api/vitals - Record optical biometric sensor reading in Firestore
app.post('/api/vitals', async (req: Request, res: Response) => {
  const vitals = req.body;
  const id = `vital-${Date.now()}`;
  try {
    const docRef = doc(db, 'vitals', id);
    const payload = {
      id,
      ...vitals,
      timestamp: new Date().toISOString()
    };
    await setDoc(docRef, payload);
    res.status(201).json({ success: true, message: 'Vitals saved in Firestore', record: payload });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || String(error) });
  }
});

// GET & POST /api/emergency/status - Network-wide trauma alert
app.get('/api/emergency/status', async (_req: Request, res: Response) => {
  try {
    const docRef = doc(db, 'emergency', 'status');
    const snap = await getDoc(docRef);
    res.json({ success: true, emergency: snap.exists() ? snap.data() : { isBroadcastActive: false } });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || String(error) });
  }
});

app.post('/api/emergency/status', async (req: Request, res: Response) => {
  const { isBroadcastActive, ambulanceEtaMins } = req.body;
  try {
    const docRef = doc(db, 'emergency', 'status');
    await setDoc(docRef, {
      id: 'status',
      isBroadcastActive,
      ambulanceEtaMins: ambulanceEtaMins ?? 4,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    res.json({ success: true, isBroadcastActive, ambulanceEtaMins });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error?.message || String(error) });
  }
});

// -------------------------------------------------------------
// VITE MIDDLEWARE & SERVER STARTUP
// -------------------------------------------------------------

async function startServer() {
  const isProd = process.env.NODE_ENV === 'production';

  if (!isProd) {
    // Development mode with Vite middleware
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode with built static assets
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(Number(PORT), '0.0.0.0', () => {
    console.log(`Backend server running on http://0.0.0.0:${PORT}`);
    console.log(`Connected to Firebase Firestore DB: ${firebaseConfig.firestoreDatabaseId}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start backend server:', err);
});
