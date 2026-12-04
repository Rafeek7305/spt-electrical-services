/**
 * Firebase Authentication Service (Email & Password only)
 * for S.P.T. Electrical Services Admin Panel.
 */
import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from 'firebase/auth';
import { auth } from './firebaseConfig';

const getFriendlyAuthError = (errorCode) => {
  switch (errorCode) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please check your credentials.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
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
 * Signs in an admin user using Firebase Email & Password authentication.
 * @param {string} email
 * @param {string} password
 * @returns {Promise<{ success: boolean, user?: object, error?: string }>}
 */
export const loginAdmin = async (email, password) => {
  const normalizedEmail = String(email || '').trim();
  const rawPassword = String(password || '');

  if (!normalizedEmail || !rawPassword) {
    return {
      success: false,
      error: 'Please enter both email and password.'
    };
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(normalizedEmail)) {
    return {
      success: false,
      error: 'Please enter a valid email address.'
    };
  }

  try {
    const credential = await signInWithEmailAndPassword(auth, normalizedEmail, rawPassword);
    return { success: true, user: credential.user };
  } catch (err) {
    return {
      success: false,
      error: getFriendlyAuthError(err?.code)
    };
  }
};

/**
 * Signs out the current Firebase admin user.
 * @returns {Promise<void>}
 */
export const logoutAdmin = async () => {
  await signOut(auth);
};

/**
 * Subscribes to Firebase auth state changes.
 * @param {(user: object | null) => void} callback
 * @returns {() => void} Unsubscribe function
 */
export const subscribeToAuthState = (callback) => {
  return onAuthStateChanged(auth, callback);
};

/**
 * Synchronously checks current Firebase auth user (may be null while initializing).
 * Prefer subscribeToAuthState for route guards.
 * @returns {boolean}
 */
export const isAdminAuthenticated = () => {
  return Boolean(auth.currentUser);
};
