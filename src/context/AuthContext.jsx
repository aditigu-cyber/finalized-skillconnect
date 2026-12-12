import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile as updateFirebaseAuthProfile,
} from 'firebase/auth';
import { auth, isFirebaseConfigured } from '../firebase/config';
import {
  getUserProfile,
  createUserProfile,
  updateUserProfile,
} from '../services/userService';

const AuthContext = createContext(null);

function normalizeRole(rawRole) {
  const upper = String(rawRole || 'PARTICIPANT').toUpperCase();
  if (upper === 'ADMIN') return 'admin';
  if (upper === 'CONDUCTOR') return 'conductor';
  return 'participant';
}

function friendlyAuthError(err) {
  const code = err?.code || '';
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
    return 'Invalid email or password. Please check your credentials and try again.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account with this email already exists.';
  }
  if (code === 'auth/weak-password') {
    return 'Password should be at least 6 characters.';
  }
  if (code === 'auth/invalid-email') {
    return 'Please enter a valid email address.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Too many failed attempts. Please wait a moment and try again.';
  }
  return err?.message || 'Authentication failed. Please try again.';
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState('');
  const isRegisteringRef = useRef(false);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setAuthLoading(false);
      return () => {};
    }

    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      setAuthError('');
      if (!fbUser) {
        setCurrentUser(null);
        setAuthLoading(false);
        return;
      }

      // Skip profile check while registerAccount is creating the Firestore user document
      if (isRegisteringRef.current) {
        return;
      }

      try {
        const profile = await getUserProfile(fbUser.uid);
        if (!profile) {
          setAuthError('User profile not found in Firestore. Please contact an administrator.');
          await signOut(auth);
          setCurrentUser(null);
        } else {
          setCurrentUser({
            ...profile,
            uid: fbUser.uid,
            id: fbUser.uid,
            fullName: profile.fullName || profile.name || fbUser.displayName || 'User',
            name: profile.name || profile.fullName || fbUser.displayName || 'User',
            email: profile.email || fbUser.email,
            role: normalizeRole(profile.role),
            rawRole: profile.role,
          });
        }
      } catch (err) {
        console.error('Failed to load Firestore user profile:', err);
        setAuthError('Unable to load your profile. Check your Firestore permissions or connection.');
        setCurrentUser(null);
      } finally {
        setAuthLoading(false);
      }
    });

    return () => unsub();
  }, []);

  const login = useCallback(async (email, password) => {
    if (!isFirebaseConfigured || !auth) {
      return {
        ok: false,
        error: 'Firebase is not configured. Add your VITE_FIREBASE_* keys to .env.',
      };
    }
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const profile = await getUserProfile(cred.user.uid);
      if (!profile) {
        await signOut(auth);
        return {
          ok: false,
          error: 'User profile missing in Firestore. Please register or contact an admin.',
        };
      }
      const merged = {
        ...profile,
        uid: cred.user.uid,
        id: cred.user.uid,
        fullName: profile.fullName || profile.name || cred.user.displayName || 'User',
        name: profile.name || profile.fullName || cred.user.displayName || 'User',
        email: profile.email || cred.user.email,
        role: normalizeRole(profile.role),
        rawRole: profile.role,
      };
      setCurrentUser(merged);
      return { ok: true, user: merged };
    } catch (err) {
      return { ok: false, error: friendlyAuthError(err) };
    }
  }, []);

  const registerAccount = useCallback(async ({ fullName, email, password, role = 'PARTICIPANT' }) => {
    if (!isFirebaseConfigured || !auth) {
      return {
        ok: false,
        error: 'Firebase is not configured. Add your VITE_FIREBASE_* keys to .env.',
      };
    }
    let stage = 'firebase_auth';
    try {
      isRegisteringRef.current = true;
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);

      stage = 'update_profile';
      await updateFirebaseAuthProfile(cred.user, { displayName: fullName.trim() });

      stage = 'refresh_token';
      await cred.user.getIdToken(true);

      stage = 'firestore_create_profile';
      const profile = await createUserProfile({
        uid: cred.user.uid,
        name: fullName.trim(),
        email: email.trim(),
        role,
      });

      const merged = {
        ...profile,
        uid: cred.user.uid,
        id: cred.user.uid,
        fullName: profile.name,
        role: normalizeRole(profile.role),
        rawRole: profile.role,
      };
      setCurrentUser(merged);
      setAuthLoading(false);
      return { ok: true, user: merged };
    } catch (err) {
      console.error('Registration failed at stage:', stage, {
        code: err?.code,
        message: err?.message,
        error: err,
      });
      const detail = err?.code ? `[${stage} | ${err.code}] ` : `[${stage}] `;
      return { ok: false, error: `${detail}${friendlyAuthError(err)}` };
    } finally {
      isRegisteringRef.current = false;
    }
  }, []);

  const resetPassword = useCallback(async (email) => {
    if (!isFirebaseConfigured || !auth) {
      return {
        ok: false,
        error: 'Firebase is not configured. Add your VITE_FIREBASE_* keys to .env.',
      };
    }
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return { ok: true };
    } catch (err) {
      return { ok: false, error: friendlyAuthError(err) };
    }
  }, []);

  const updateProfile = useCallback(
    async (updates) => {
      if (!currentUser?.uid) return;
      const safe = { ...updates };
      delete safe.role;
      delete safe.uid;
      delete safe.createdAt;
      await updateUserProfile(currentUser.uid, safe);
      setCurrentUser((prev) => (prev ? { ...prev, ...safe } : null));
    },
    [currentUser?.uid]
  );

  const completeOnboarding = useCallback(async () => {
    await updateProfile({ onboardingCompleted: true });
  }, [updateProfile]);

  const logout = useCallback(async () => {
    if (auth) {
      await signOut(auth);
    }
    setCurrentUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        authLoading,
        authError,
        isFirebaseConfigured,
        login,
        registerAccount,
        resetPassword,
        updateProfile,
        completeOnboarding,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
