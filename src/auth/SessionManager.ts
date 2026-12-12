import type { LabUser } from '../firebase/FirebaseUserService';

export interface UserSession {
  userId: string;
  fullName: string;
  email: string;
  occupation: string;
  enteredAt: string;
}

const SESSION_STORAGE_KEY = 'petrochem_vlab_session_v1';

export function loadSession(): UserSession | null {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<UserSession>;
    if (!parsed.userId || !parsed.fullName || !parsed.email || !parsed.occupation) {
      return null;
    }
    return {
      userId: parsed.userId,
      fullName: parsed.fullName,
      email: parsed.email,
      occupation: parsed.occupation,
      enteredAt: parsed.enteredAt || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveSession(user: LabUser): UserSession {
  const session: UserSession = {
    userId: user.userId,
    fullName: user.fullName,
    email: user.email,
    occupation: user.occupation,
    enteredAt: new Date().toISOString(),
  };
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // Ignore storage quota errors
  }
  return session;
}

export function clearSession(): void {
  try {
    localStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export const SessionManager = {
  loadSession,
  saveSession,
  clearSession,
};
