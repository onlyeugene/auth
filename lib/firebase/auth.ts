import { auth } from './config'; // From your Firebase config
import { 
  GoogleAuthProvider, 
  signInWithPopup, 
  onAuthStateChanged, 
  onIdTokenChanged, 
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  sendPasswordResetEmail, // Optional: for password reset
  updateProfile, // Optional: to set display name
  linkWithPopup
} from 'firebase/auth';
import Cookies from 'js-cookie'; 

// Listener for auth state changes (used in context)
export function listenAuthState(cb: (user: any) => void) {
  onAuthStateChanged(auth, cb);
}

// Listener for ID token changes (for cookie sync)
export function listenIdToken(cb: (user: any) => void) {
  onIdTokenChanged(auth, cb);
}

// Google sign-in function (from initial setup)
export async function signInWithGoogle() {
  const provider = new GoogleAuthProvider();
  try {
    await signInWithPopup(auth, provider);
  } catch (error) {
    console.error('Sign-in error:', error);
    throw error;
  }
}

// Sign-out function (shared for all providers)
export async function signOut() {
  try {
    await firebaseSignOut(auth);
    Cookies.remove('__session'); // Clear cookie if using SSR sync
  } catch (error) {
    console.error('Sign-out error:', error);
  }
}

// Email/password functions (added in the last response)
export async function signUpWithEmail(email: string, password: string, displayName?: string) {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(userCredential.user, { displayName });
    }
    return userCredential.user;
  } catch (error) {
    console.error('Sign-up error:', error);
    throw error; // Handle specific Firebase errors in UI, e.g., weak-password
  }
}

export async function signInWithEmail(email: string, password: string) {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  } catch (error) {
    console.error('Sign-in error:', error);
    throw error; 
  }
}


export async function linkGoogleToCurrentUser() {
  const provider = new GoogleAuthProvider();
  try {
    if (auth.currentUser) {
      await linkWithPopup(auth.currentUser, provider);
    }
  } catch (error) {
    console.error('Linking error:', error);
    throw error; // Handle 'auth/credential-already-in-use' if already linked
  }
}

export async function resetPassword(email: string) {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error) {
    console.error('Password reset error:', error);
    throw error;
  }
}