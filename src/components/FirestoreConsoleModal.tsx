import React, { useState, useEffect } from 'react';
import { collection, doc, setDoc, getDoc, onSnapshot, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useApp } from '../context/AppContext';
import { playCyberClickSound, playHospitalChime } from '../utils/audio';
import { INITIAL_HOSPITALS } from '../data/mockData';
import { backendApi, BackendHealthResponse } from '../services/backendApi';

export const FirestoreConsoleModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { gmcServingToken } = useApp();
  const [activeCollection, setActiveCollection] = useState<'hospitals' | 'tokens' | 'prescriptions' | 'vitals' | 'users'>('hospitals');
  const [documents, setDocuments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [pingResult, setPingResult] = useState<{ status: string; latencyMs: number } | null>(null);
  const [backendHealth, setBackendHealth] = useState<BackendHealthResponse | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Check backend health on mount
  useEffect(() => {
    backendApi.checkHealth()
      .then(setBackendHealth)
      .catch((err) => console.warn('Backend health notice:', err));
  }, []);

  // Fetch or listen to active collection in Firestore
  useEffect(() => {
    setIsLoading(true);
    const colRef = collection(db, activeCollection);
    const unsub = onSnapshot(colRef, (snapshot) => {
      const data = snapshot.docs.map(d => ({ _id: d.id, ...d.data() }));
      setDocuments(data);
      setIsLoading(false);
    }, (err) => {
      console.warn(`Firestore listener for ${activeCollection}:`, err);
      setIsLoading(false);
    });

    return () => unsub();
  }, [activeCollection]);

  // Live Ping Round-trip test
  const handleTestPing = async () => {
    playCyberClickSound();
    setStatusMessage('Testing direct Firestore write and read...');
    const start = performance.now();
    try {
      const testRef = doc(db, 'test', 'latency-test');
      await setDoc(testRef, {
        timestamp: new Date().toISOString(),
        client: 'QueueLess Web Client',
        epoch: Date.now()
      });
      const snap = await getDoc(testRef);
      const latency = Math.round(performance.now() - start);
      if (snap.exists()) {
        setPingResult({ status: 'SUCCESS', latencyMs: latency });
        setStatusMessage(`Live Firestore Round-trip: ${latency}ms latency. Connection healthy.`);
      }
    } catch (err: any) {
      setStatusMessage(`Ping failed: ${err?.message || err}`);
    }
  };

  // Test Backend Server API connected to Firestore
  const handleTestBackend = async () => {
    playCyberClickSound();
    setStatusMessage('Testing Node.js Express backend connected to Firestore (/api/health)...');
    try {
      const health = await backendApi.checkHealth();
      setBackendHealth(health);
      setStatusMessage(`Backend API response: ${health.backend} connected to ${health.database} (${health.latencyMs}ms)!`);
    } catch (err: any) {
      setStatusMessage(`Backend API error: ${err?.message || err}`);
    }
  };

  // Re-seed all hospitals to Firestore via backend / client
  const handleSeedHospitals = async () => {
    playCyberClickSound();
    setIsLoading(true);
    setStatusMessage('Writing initial Karur hospitals to Firestore...');
    try {
      for (const hosp of INITIAL_HOSPITALS) {
        await setDoc(doc(db, 'hospitals', hosp.id), {
          ...hosp,
          updatedAt: new Date().toISOString()
        });
      }
      playHospitalChime();
      setStatusMessage('All 5 Karur hospitals successfully saved to Cloud Firestore!');
    } catch (err: any) {
      setStatusMessage(`Seed error: ${err?.message || err}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Create a live test token in Firestore
  const handleCreateTestToken = async () => {
    playCyberClickSound();
    const tokenNum = gmcServingToken + Math.floor(Math.random() * 4) + 1;
    const id = `token-${Date.now()}`;
    setStatusMessage(`Creating Token #${tokenNum} via backend & Firestore...`);
    try {
      const payload = {
        id,
        tokenNumber: tokenNum,
        hospitalId: 'gmc-karur',
        hospitalName: 'Govt. Medical College Hospital - Karur',
        doctorName: 'Dr. K. R. Selvaraj',
        roomNumber: 'OPD Room 3',
        patientName: 'Test Patient (Live DB)',
        patientAge: 32,
        patientGender: 'Male',
        symptoms: 'Database connectivity telemetry verification',
        status: 'waiting',
        aheadInQueue: tokenNum - gmcServingToken,
        estimatedWaitMinutes: (tokenNum - gmcServingToken) * 4,
        createdAt: new Date().toISOString()
      };
      
      // Call backend API to write to Firestore
      await backendApi.bookQueueToken(payload);
      setStatusMessage(`Token #${tokenNum} saved to Firestore via backend!`);
    } catch (err: any) {
      setStatusMessage(`Token creation error: ${err?.message || err}`);
    }
  };

  // Delete a document from Firestore
  const handleDeleteDoc = async (col: string, id: string) => {
    playCyberClickSound();
    try {
      await deleteDoc(doc(db, col, id));
      setStatusMessage(`Deleted document ${id} from /${col}`);
    } catch (err: any) {
      setStatusMessage(`Delete error: ${err?.message || err}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-3.5">
      <div className="glass-cyber w-full max-w-[480px] rounded-2xl border border-[#00d6a4]/50 p-4.5 flex flex-col space-y-3.5 max-h-[92vh] overflow-y-auto font-mono shadow-[0_0_40px_rgba(0,214,164,0.3)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#00d6a4]/20 pb-3">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[#00d6a4] text-[24px]">database</span>
            <div>
              <h3 className="text-[15px] font-black text-[#edf5f2] leading-none">
                BACKEND & FIRESTORE DATABASE
              </h3>
              <div className="flex items-center gap-2 mt-1">
                <span className="w-2 h-2 rounded-full bg-[#00d6a4] animate-ping" />
                <span className="text-[9px] text-[#00d6a4] font-bold">FULLSTACK CONNECTED</span>
              </div>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-[#0e1614] border border-[#00d6a4]/30 flex items-center justify-center text-[#a0b5ae] hover:text-white"
          >
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>

        {/* Database & Backend Connectivity Card */}
        <div className="bg-[#0e1614] p-3 rounded-xl border border-[#00d6a4]/30 text-[11px] flex flex-col space-y-1.5">
          <div className="flex justify-between items-center">
            <span className="text-[#526b64]">Backend Server:</span>
            <span className="text-[#00d6a4] font-bold">
              {backendHealth ? `${backendHealth.backend} (/api/*)` : 'Node.js Express (Ready)'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#526b64]">Database:</span>
            <span className="text-[#edf5f2] font-semibold">Google Cloud Firestore</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-[#526b64]">Database ID:</span>
            <span className="text-[#00d6a4] font-bold truncate max-w-[260px]">
              ai-studio-queuelesshealthc-19bff7cd-e236-4e87-a4b7-e79ca4d9da75
            </span>
          </div>
          {backendHealth && (
            <div className="flex justify-between items-center text-[#00d6a4] font-bold pt-1 border-t border-[#00d6a4]/20">
              <span>Backend-to-Firestore:</span>
              <span className="bg-[#173832] px-2 py-0.5 rounded text-[10px]">
                {backendHealth.latencyMs} ms · ACTIVE
              </span>
            </div>
          )}
          {pingResult && (
            <div className="flex justify-between items-center text-[#85edd9] font-bold pt-1 border-t border-[#00d6a4]/20">
              <span>Direct Client Ping:</span>
              <span className="bg-[#173832] px-2 py-0.5 rounded text-[10px]">
                {pingResult.latencyMs} ms · OK
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons Toolbar */}
        <div className="grid grid-cols-4 gap-1.5 text-[9px]">
          <button
            onClick={handleTestBackend}
            className="py-2 px-1 bg-[#173832] text-[#00d6a4] border border-[#00d6a4]/40 hover:bg-[#00d6a4] hover:text-[#00201b] rounded-lg font-bold transition-all flex flex-col items-center justify-center text-center gap-1"
          >
            <span className="material-symbols-outlined text-[15px]">lan</span>
            <span>BACKEND API</span>
          </button>

          <button
            onClick={handleTestPing}
            className="py-2 px-1 bg-[#173832] text-[#00d6a4] border border-[#00d6a4]/40 hover:bg-[#00d6a4] hover:text-[#00201b] rounded-lg font-bold transition-all flex flex-col items-center justify-center text-center gap-1"
          >
            <span className="material-symbols-outlined text-[15px]">network_check</span>
            <span>CLIENT PING</span>
          </button>

          <button
            onClick={handleSeedHospitals}
            className="py-2 px-1 bg-[#173832] text-[#00d6a4] border border-[#00d6a4]/40 hover:bg-[#00d6a4] hover:text-[#00201b] rounded-lg font-bold transition-all flex flex-col items-center justify-center text-center gap-1"
          >
            <span className="material-symbols-outlined text-[15px]">cloud_sync</span>
            <span>SEED DB</span>
          </button>

          <button
            onClick={handleCreateTestToken}
            className="py-2 px-1 bg-[#173832] text-[#00d6a4] border border-[#00d6a4]/40 hover:bg-[#00d6a4] hover:text-[#00201b] rounded-lg font-bold transition-all flex flex-col items-center justify-center text-center gap-1"
          >
            <span className="material-symbols-outlined text-[15px]">add_circle</span>
            <span>+ TEST TOKEN</span>
          </button>
        </div>

        {/* Status message */}
        {statusMessage && (
          <div className="bg-[#173832]/60 p-2 rounded-lg border border-[#00d6a4]/40 text-[11px] text-[#85edd9]">
            {statusMessage}
          </div>
        )}

        {/* Collection Selector Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar text-[11px] font-bold">
          {(['hospitals', 'tokens', 'prescriptions', 'vitals', 'users'] as const).map((col) => (
            <button
              key={col}
              onClick={() => { playCyberClickSound(); setActiveCollection(col); }}
              className={`px-3 py-1.5 rounded-lg transition-all border whitespace-nowrap ${
                activeCollection === col
                  ? 'bg-[#00d6a4] text-[#00201b] border-[#00d6a4] shadow-xs'
                  : 'bg-[#0e1614] text-[#a0b5ae] border-[#00d6a4]/20 hover:border-[#00d6a4]/40'
              }`}
            >
              /{col}
            </button>
          ))}
        </div>

        {/* Collection Documents Stream */}
        <div className="flex flex-col space-y-2">
          <div className="flex justify-between items-center text-[11px] text-[#526b64]">
            <span>COLLECTION: /{activeCollection}</span>
            <span>{documents.length} DOCUMENTS IN FIRESTORE</span>
          </div>

          {isLoading ? (
            <div className="py-8 text-center text-[#00d6a4] text-[12px] flex flex-col items-center gap-2">
              <span className="w-5 h-5 border-2 border-[#00d6a4] border-t-transparent rounded-full animate-spin" />
              <span>Fetching documents from Firestore...</span>
            </div>
          ) : documents.length === 0 ? (
            <div className="p-6 bg-[#0e1614] rounded-xl text-center text-[#526b64] text-[12px] border border-[#00d6a4]/20">
              No documents in /{activeCollection}. Click "SEED DB" or create one above!
            </div>
          ) : (
            <div className="flex flex-col space-y-2 max-h-[280px] overflow-y-auto pr-1">
              {documents.map((docItem, idx) => (
                <div
                  key={docItem._id || idx}
                  className="p-3 bg-[#0e1614] rounded-xl border border-[#00d6a4]/25 text-[11px] flex flex-col space-y-1.5"
                >
                  <div className="flex justify-between items-center border-b border-[#00d6a4]/15 pb-1">
                    <span className="text-[#00d6a4] font-bold truncate max-w-[280px]">
                      ID: {docItem._id}
                    </span>
                    <button
                      onClick={() => handleDeleteDoc(activeCollection, docItem._id)}
                      className="text-[#ff4d4d] hover:text-white text-[10px] flex items-center gap-0.5"
                    >
                      <span className="material-symbols-outlined text-[13px]">delete</span>
                      <span>DEL</span>
                    </button>
                  </div>

                  <div className="text-[#edf5f2] font-mono text-[10px] space-y-0.5">
                    {docItem.name && <div><span className="text-[#526b64]">name:</span> {docItem.name}</div>}
                    {docItem.tokenNumber !== undefined && <div><span className="text-[#526b64]">tokenNumber:</span> #{docItem.tokenNumber}</div>}
                    {docItem.currentToken !== undefined && <div><span className="text-[#526b64]">currentToken:</span> #{docItem.currentToken}</div>}
                    {docItem.patientName && <div><span className="text-[#526b64]">patient:</span> {docItem.patientName}</div>}
                    {docItem.doctorName && <div><span className="text-[#526b64]">doctor:</span> {docItem.doctorName}</div>}
                    {docItem.status && <div><span className="text-[#526b64]">status:</span> <span className="text-[#00d6a4]">{docItem.status}</span></div>}
                    {docItem.bpm && <div><span className="text-[#526b64]">vitals:</span> {docItem.bpm} BPM · SpO2 {docItem.spo2}% · BP {docItem.bp}</div>}
                    {docItem.medicines && <div><span className="text-[#526b64]">medicines:</span> {docItem.medicines.length} prescribed items</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
