/**
 * Authentication & Admin Account Service
 * Supports Firebase Email & Password Auth AND Firestore-based Admin Accounts
 * (created via authorized phone verification).
 */
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import {
  collection,
  getDocs,
  addDoc,
  query,
  where,
  serverTimestamp
} from 'firebase/firestore';
import { auth, db } from './firebaseConfig';

const ADMIN_ACCOUNTS_COLLECTION = 'admin_accounts';
const AUTHORIZED_ADMIN_PHONE = '9486939201';
const SESSION_STORAGE_KEY = 'spt_admin_session';
const AUTH_CHANGE_EVENT = 'spt-admin-auth-change';

/**
 * Normalizes a phone number by stripping spaces, dashes, and optional +91/91 prefix.
 * @param {string} phone
 * @returns {string}
 */
export const normalizePhoneNumber = (phone) => {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.length === 12 && digits.startsWith('91')) {
    return digits.slice(2);
  }
  return digits;
};

/**
 * Checks if the provided phone number is authorized to create an admin account.
 * @param {string} phone
 * @returns {boolean}
 */
export const isAuthorizedAdminPhone = (phone) => {
  return normalizePhoneNumber(phone) === AUTHORIZED_ADMIN_PHONE;
};

const getStoredAdminSession = () => {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const setStoredAdminSession = (sessionData) => {
  try {
    if (sessionData) {
      sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(sessionData));
    } else {
      sessionStorage.removeItem(SESSION_STORAGE_KEY);
    }
    window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
  } catch {
    // Ignore storage errors
  }
};

const getFriendlyAuthError = (errorCode) => {
  switch (errorCode) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email/username or password. Please check your credentials.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address or username.';
    case 'auth/user-disabled':
      return 'This admin account has been disabled.';
    case 'auth/too-many-requests':
      return 'Too many failed login attempts. Please try again later.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your internet connection.';
    default:
      return 'Unable to sign in. Please try again.';
  }
};

/**
 * Creates a new admin account in Firebase Firestore ("admin_accounts" collection)
 * with username and plain-text password field after phone verification.
 * @param {{ phone: string, username: string, password: string }} params
 * @returns {Promise<{ success: boolean, error?: string }>}
 */
export const createAdminAccount = async ({ phone, username, password }) => {
  const normalizedPhone = normalizePhoneNumber(phone);
  const trimmedUsername = String(username || '').trim();
  const rawPassword = String(password || '');

  if (!isAuthorizedAdminPhone(normalizedPhone)) {
    return {
      success: false,
      error: 'Unauthorized phone number. Account creation denied.'
    };
  }

  if (!trimmedUsername || !rawPassword) {
    return {
      success: false,
      error: 'Please enter both username (email) and password.'
    };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(trimmedUsername)) {
    return {
      success: false,
      error: 'Please enter a valid email address (e.g., admin@sptelectrical.com).'
    };
  }

  if (rawPassword.length < 4) {
    return {
      success: false,
      error: 'Password must be at least 4 characters long.'
    };
  }

  try {
    const accountsRef = collection(db, ADMIN_ACCOUNTS_COLLECTION);
    const existingQuery = query(accountsRef, where('username', '==', trimmedUsername));
    const existingSnapshot = await getDocs(existingQuery);

    if (!existingSnapshot.empty) {
      return {
        success: false,
        error: 'This username already exists. Please choose a different email.'
      };
    }

    const docRef = await addDoc(accountsRef, {
      phone: normalizedPhone,
      username: trimmedUsername,
      password: rawPassword,
      createdAt: serverTimestamp()
    });

    const sessionUser = {
      uid: docRef.id,
      username: trimmedUsername,
      phone: normalizedPhone,
      loginType: 'firestore'
    };
    setStoredAdminSession(sessionUser);

    return { success: true, user: sessionUser };
  } catch (err) {
    return {
      success: false,
      error: err?.message || 'Failed to create admin account in Firebase.'
    };
  }
};

/**
 * Signs in an admin user using either Firebase Email & Password authentication
 * or a Firestore-stored admin account (username & password).
 * @param {string} identifier - Email address or username
 * @param {string} password
 * @returns {Promise<{ success: boolean, user?: object, error?: string }>}
 */
export const loginAdmin = async (identifier, password) => {
  const normalizedIdentifier = String(identifier || '').trim();
  const rawPassword = String(password || '');

  if (!normalizedIdentifier || !rawPassword) {
    return {
      success: false,
      error: 'Please enter both email/username and password.'
    };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (emailPattern.test(normalizedIdentifier)) {
    try {
      const credential = await signInWithEmailAndPassword(auth, normalizedIdentifier, rawPassword);
      setStoredAdminSession(null);
      return { success: true, user: credential.user };
    } catch (err) {
      // If not found in Firebase Auth, allow fallback check in Firestore admin_accounts
      if (err?.code !== 'auth/user-not-found' && err?.code !== 'auth/invalid-credential') {
        return {
          success: false,
          error: getFriendlyAuthError(err?.code)
        };
      }
    }
  }

  try {
    const accountsRef = collection(db, ADMIN_ACCOUNTS_COLLECTION);
    const q = query(accountsRef, where('username', '==', normalizedIdentifier));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
      const matchedDoc = snapshot.docs.find((docSnap) => docSnap.data()?.password === rawPassword);
      if (matchedDoc) {
        const data = matchedDoc.data();
        const sessionUser = {
          uid: matchedDoc.id,
          username: data.username,
          phone: data.phone,
          loginType: 'firestore'
        };
        setStoredAdminSession(sessionUser);
        return { success: true, user: sessionUser };
      }
    }

    return {
      success: false,
      error: 'Invalid email/username or password. Please check your credentials.'
    };
  } catch (err) {
    return {
      success: false,
      error: err?.message || 'Unable to sign in. Please try again.'
    };
  }
};

/**
 * Signs out the current admin user (Firebase Auth and/or Firestore session).
 * @returns {Promise<void>}
 */
export const logoutAdmin = async () => {
  setStoredAdminSession(null);
  if (auth.currentUser) {
    await signOut(auth);
  }
};

/**
 * Subscribes to admin auth state changes (Firebase Auth + Firestore session).
 * @param {(user: object | null) => void} callback
 * @returns {() => void} Unsubscribe function
 */
export const subscribeToAuthState = (callback) => {
  let firebaseUser = auth.currentUser;

  const emitCurrentUser = () => {
    callback(firebaseUser || getStoredAdminSession());
  };

  const unsubscribeFirebase = onAuthStateChanged(auth, (user) => {
    firebaseUser = user;
    emitCurrentUser();
  });

  const handleSessionChange = () => {
    emitCurrentUser();
  };

  window.addEventListener(AUTH_CHANGE_EVENT, handleSessionChange);

  return () => {
    unsubscribeFirebase();
    window.removeEventListener(AUTH_CHANGE_EVENT, handleSessionChange);
  };
};

/**
 * Synchronously checks current admin authentication state.
 * @returns {boolean}
 */
export const isAdminAuthenticated = () => {
  return Boolean(auth.currentUser || getStoredAdminSession());
};
