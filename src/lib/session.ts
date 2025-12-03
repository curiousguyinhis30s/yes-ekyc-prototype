import { EKYCSession, SessionStatus, MyKadData, CTOSResponse } from '@/types';

// In-memory session store (for demo - in production use Supabase)
const sessions: Map<string, EKYCSession> = new Map();

// Generate a unique session ID
export function generateSessionId(): string {
  const timestamp = Date.now().toString(36);
  const randomPart = Math.random().toString(36).substring(2, 8);
  return `ekyc-${timestamp}-${randomPart}`;
}

// Create a new eKYC session
export function createSession(dealerId: string, dealerName?: string): EKYCSession {
  const id = generateSessionId();
  const now = new Date();
  const expiresAt = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24 hours

  const session: EKYCSession = {
    id,
    dealerId,
    dealerName,
    status: 'pending',
    createdAt: now.toISOString(),
    expiresAt: expiresAt.toISOString(),
  };

  sessions.set(id, session);
  return session;
}

// Get a session by ID
export function getSession(id: string): EKYCSession | null {
  return sessions.get(id) || null;
}

// Update session status
export function updateSessionStatus(id: string, status: SessionStatus): EKYCSession | null {
  const session = sessions.get(id);
  if (!session) return null;

  session.status = status;
  if (status === 'verified') {
    session.verifiedAt = new Date().toISOString();
  }
  sessions.set(id, session);
  return session;
}

// Update session with MyKad data
export function updateSessionMyKad(id: string, mykadData: MyKadData): EKYCSession | null {
  const session = sessions.get(id);
  if (!session) return null;

  session.mykadData = mykadData;
  session.customerName = mykadData.name;
  session.status = 'mykad_captured';
  sessions.set(id, session);
  return session;
}

// Update session with CTOS result
export function updateSessionCTOS(id: string, ctosResult: CTOSResponse): EKYCSession | null {
  const session = sessions.get(id);
  if (!session) return null;

  session.creditScore = ctosResult.score;
  session.creditTier = ctosResult.tier;
  session.status = 'verified';
  session.verifiedAt = new Date().toISOString();
  sessions.set(id, session);
  return session;
}

// Check if session is valid (not expired)
export function isSessionValid(id: string): boolean {
  const session = sessions.get(id);
  if (!session) return false;

  const now = new Date();
  const expiresAt = new Date(session.expiresAt);
  return now < expiresAt;
}

// Get all sessions for a dealer
export function getDealerSessions(dealerId: string): EKYCSession[] {
  const dealerSessions: EKYCSession[] = [];
  sessions.forEach((session) => {
    if (session.dealerId === dealerId) {
      dealerSessions.push(session);
    }
  });
  return dealerSessions.sort((a, b) =>
    new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

// Demo: Create a sample session for testing
export function createDemoSession(): EKYCSession {
  return createSession('demo-dealer', 'Demo Dealer');
}
