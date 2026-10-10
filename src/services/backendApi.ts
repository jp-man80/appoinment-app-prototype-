/**
 * Backend API Client
 * Interfaces with the Express server routes (/api/*) which communicate
 * directly with Google Cloud Firestore on the backend.
 */

export interface BackendHealthResponse {
  status: string;
  backend: string;
  database: string;
  databaseId: string;
  projectId: string;
  firestoreConnected: boolean;
  latencyMs: number;
  timestamp: string;
}

export const backendApi = {
  // Check backend server and Firestore connectivity
  async checkHealth(): Promise<BackendHealthResponse> {
    const res = await fetch('/api/health');
    if (!res.ok) {
      throw new Error(`Backend health check failed: ${res.statusText}`);
    }
    return res.json();
  },

  // Fetch all hospitals via backend
  async getHospitals() {
    const res = await fetch('/api/hospitals');
    return res.json();
  },

  // Advance hospital OPD token via backend
  async advanceToken(hospitalId: string, nextToken: number, estimatedWaitMins?: number) {
    const res = await fetch(`/api/hospitals/${hospitalId}/advance-token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nextToken, estimatedWaitMins })
    });
    return res.json();
  },

  // Book a new OPD Queue Token via backend
  async bookQueueToken(tokenData: any) {
    const res = await fetch('/api/tokens', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(tokenData)
    });
    return res.json();
  },

  // Update token status via backend
  async updateTokenStatus(tokenId: string, status: string) {
    const res = await fetch(`/api/tokens/${tokenId}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    return res.json();
  },

  // Request prescription refill via backend
  async requestRefill(prescriptionId: string) {
    const res = await fetch(`/api/prescriptions/${prescriptionId}/refill`, {
      method: 'POST'
    });
    return res.json();
  },

  // Save optical biometric vitals via backend
  async saveVitals(vitalsData: any) {
    const res = await fetch('/api/vitals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(vitalsData)
    });
    return res.json();
  },

  // Sync emergency status via backend
  async syncEmergency(isBroadcastActive: boolean, ambulanceEtaMins: number) {
    const res = await fetch('/api/emergency/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isBroadcastActive, ambulanceEtaMins })
    });
    return res.json();
  }
};
