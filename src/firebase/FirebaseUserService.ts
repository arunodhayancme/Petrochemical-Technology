import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db } from './FirebaseConfig';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) ?? [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Validation constants synchronized with firebase-blueprint.json & firestore.rules
export const USER_VALIDATION = {
  FULL_NAME_MIN: 2,
  FULL_NAME_MAX: 100,
  EMAIL_MIN: 5,
  EMAIL_MAX: 160,
  EMAIL_REGEX: /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/,
  OCCUPATION_MIN: 2,
  OCCUPATION_MAX: 80,
  USER_ID_REGEX: /^[a-zA-Z0-9_\-]+$/,
} as const;

export const OCCUPATION_OPTIONS = [
  'Student',
  'Faculty',
  'Research Scholar',
  'Lab Technician',
  'Other',
] as const;

export interface LabUser {
  userId: string;
  fullName: string;
  email: string;
  occupation: string;
  createdAt?: Timestamp | string | null;
}

export interface RegisterUserInput {
  fullName: string;
  email: string;
  occupation: string;
}

export type RegisterResult =
  | { status: 'created'; user: LabUser }
  | { status: 'duplicate'; existingUser: LabUser };

export function normalizeEmail(rawEmail: string): string {
  return rawEmail.trim().toLowerCase();
}

export function validateUserInput(input: RegisterUserInput): string | null {
  const name = input.fullName.trim();
  const email = normalizeEmail(input.email);
  const occupation = input.occupation.trim();

  if (name.length < USER_VALIDATION.FULL_NAME_MIN || name.length > USER_VALIDATION.FULL_NAME_MAX) {
    return `Full Name must be between ${USER_VALIDATION.FULL_NAME_MIN} and ${USER_VALIDATION.FULL_NAME_MAX} characters.`;
  }
  if (
    email.length < USER_VALIDATION.EMAIL_MIN ||
    email.length > USER_VALIDATION.EMAIL_MAX ||
    !USER_VALIDATION.EMAIL_REGEX.test(email)
  ) {
    return 'Please enter a valid Email ID (e.g., name@university.edu).';
  }
  if (
    occupation.length < USER_VALIDATION.OCCUPATION_MIN ||
    occupation.length > USER_VALIDATION.OCCUPATION_MAX
  ) {
    return `Occupation must be between ${USER_VALIDATION.OCCUPATION_MIN} and ${USER_VALIDATION.OCCUPATION_MAX} characters.`;
  }
  return null;
}

export function formatFriendlyFirebaseError(err: unknown): string {
  const msg = err instanceof Error ? err.message : String(err);
  const lower = msg.toLowerCase();
  if (lower.includes('quota exceeded')) {
    return 'Daily database quota exceeded. Please try again later or contact your lab administrator.';
  }
  if (lower.includes('offline') || lower.includes('network')) {
    return 'Unable to reach Firebase Firestore. Please check your internet connection and retry.';
  }
  if (lower.includes('permission') || lower.includes('insufficient')) {
    return 'Registration was rejected by Firestore security validation. Please check your inputs and retry.';
  }
  return 'Could not connect to the registration database. Please retry.';
}

const USERS_COLLECTION = 'users';

export async function findUserByEmail(rawEmail: string): Promise<LabUser | null> {
  const email = normalizeEmail(rawEmail);
  if (!USER_VALIDATION.EMAIL_REGEX.test(email)) {
    throw new Error('Please enter a valid Email ID.');
  }

  try {
    const q = query(
      collection(db, USERS_COLLECTION),
      where('email', '==', email),
      limit(1)
    );
    const snap = await getDocs(q);
    if (snap.empty) return null;
    const docSnap = snap.docs[0];
    const data = docSnap.data() as Partial<LabUser>;
    return {
      userId: data.userId || docSnap.id,
      fullName: data.fullName || '',
      email: data.email || email,
      occupation: data.occupation || '',
      createdAt: data.createdAt ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, USERS_COLLECTION);
  }
}

export async function getUserById(userId: string): Promise<LabUser | null> {
  if (!userId || !USER_VALIDATION.USER_ID_REGEX.test(userId)) {
    return null;
  }
  const path = `${USERS_COLLECTION}/${userId}`;
  try {
    const docSnap = await getDoc(doc(db, USERS_COLLECTION, userId));
    if (!docSnap.exists()) return null;
    const data = docSnap.data() as Partial<LabUser>;
    return {
      userId: data.userId || docSnap.id,
      fullName: data.fullName || '',
      email: data.email || '',
      occupation: data.occupation || '',
      createdAt: data.createdAt ?? null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function registerUser(input: RegisterUserInput): Promise<RegisterResult> {
  const validationErr = validateUserInput(input);
  if (validationErr) {
    throw new Error(validationErr);
  }

  const fullName = input.fullName.trim();
  const email = normalizeEmail(input.email);
  const occupation = input.occupation.trim();

  // Duplicate-email check: do not overwrite an existing user's profile unintentionally
  const existing = await findUserByEmail(email);
  if (existing) {
    return { status: 'duplicate', existingUser: existing };
  }

  const newDocRef = doc(collection(db, USERS_COLLECTION));
  const userId = newDocRef.id;
  const path = `${USERS_COLLECTION}/${userId}`;

  try {
    await setDoc(newDocRef, {
      userId,
      fullName,
      email,
      occupation,
      createdAt: serverTimestamp(),
    });

    return {
      status: 'created',
      user: {
        userId,
        fullName,
        email,
        occupation,
        createdAt: new Date().toISOString(),
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export const FirebaseUserService = {
  findUserByEmail,
  getUserById,
  registerUser,
  validateUserInput,
  normalizeEmail,
  formatFriendlyFirebaseError,
};
