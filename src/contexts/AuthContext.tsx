import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as firebaseSignOut,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  ADMIN_BOOTSTRAP_EMAIL,
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import { Language, UserProfileData } from '../types';

interface AuthContextValue {
  user: User | null;
  profile: UserProfileData | null;
  authReady: boolean;
  isAdmin: boolean;
  isSigningIn: boolean;
  authError: string | null;
  clearAuthError: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  saveProfile: (updates: Partial<UserProfileData>) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children, defaultLang }: { children: ReactNode; defaultLang: Language }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const loadUserProfile = useCallback(
    async (u: User) => {
      const ref = doc(db, 'users', u.uid);
      try {
        const snap = await getDoc(ref);
        if (snap.exists()) {
          setProfile(snap.data() as UserProfileData);
        } else if (u.emailVerified) {
          const initial: UserProfileData = {
            uid: u.uid,
            displayName: (u.displayName || 'Farmer').slice(0, 120),
            email: (u.email || '').slice(0, 160),
            preferredLanguage: defaultLang,
            state: 'Tamil Nadu',
          };
          await setDoc(ref, {
            ...initial,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          setProfile(initial);
        }
      } catch (err) {
        console.warn('Profile load note:', err);
      }

      if (u.emailVerified && u.email === ADMIN_BOOTSTRAP_EMAIL) {
        setIsAdmin(true);
      } else {
        try {
          const adminSnap = await getDoc(doc(db, 'admins', u.uid));
          setIsAdmin(adminSnap.exists());
        } catch {
          setIsAdmin(false);
        }
      }
    },
    [defaultLang]
  );

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        await loadUserProfile(u);
      } else {
        setProfile(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [loadUserProfile]);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const signInWithGoogle = async () => {
    if (isSigningIn) return;
    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code: unknown }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        // User closed or superseded the sign-in window; do not log or throw an unhandled error.
        setAuthError(null);
      } else if (code === 'auth/popup-blocked') {
        setAuthError('Sign-in popup was blocked by your browser. Please allow popups for this site and try again.');
      } else if (code === 'auth/unauthorized-domain') {
        setAuthError('This domain is not yet authorized for Google Sign-In in Firebase Authentication settings.');
      } else {
        setAuthError(err instanceof Error ? err.message : 'Unable to sign in with Google.');
      }
    } finally {
      setIsSigningIn(false);
    }
  };

  const signOut = async () => {
    setAuthError(null);
    await firebaseSignOut(auth);
  };

  const saveProfile = async (updates: Partial<UserProfileData>) => {
    if (!user) throw new Error('Please sign in first.');
    const ref = doc(db, 'users', user.uid);
    const sanitized: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.displayName !== undefined) sanitized.displayName = updates.displayName.trim().slice(0, 120);
    if (updates.phone !== undefined) sanitized.phone = updates.phone.trim().slice(0, 24);
    if (updates.village !== undefined) sanitized.village = updates.village.trim().slice(0, 100);
    if (updates.district !== undefined) sanitized.district = updates.district.trim().slice(0, 100);
    if (updates.state !== undefined) sanitized.state = updates.state.trim().slice(0, 80);
    if (updates.preferredLanguage !== undefined) sanitized.preferredLanguage = updates.preferredLanguage;
    if (updates.landOwnership !== undefined) sanitized.landOwnership = updates.landOwnership;
    if (updates.totalAreaAcres !== undefined && Number.isFinite(updates.totalAreaAcres)) {
      sanitized.totalAreaAcres = Math.max(0, Math.min(100000, updates.totalAreaAcres));
    }

    try {
      await updateDoc(ref, sanitized);
      setProfile((prev) => (prev ? { ...prev, ...updates } : null));
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        authReady,
        isAdmin,
        isSigningIn,
        authError,
        clearAuthError,
        signInWithGoogle,
        signOut,
        saveProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
