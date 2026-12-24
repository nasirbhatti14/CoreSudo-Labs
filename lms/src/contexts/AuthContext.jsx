import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import { ADMIN_EMAIL, auth, db, isFirebaseConfigured } from '../firebase';
import { todayIsoDate } from '../utils/security';

const AuthContext = createContext(null);

const INACTIVE_MESSAGE = 'Your account is not active. Contact CoreSudo Labs.';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authNotice, setAuthNotice] = useState('');

  const clearAuthNotice = useCallback(() => setAuthNotice(''), []);

  const loadAndValidateProfile = useCallback(async (firebaseUser) => {
    try {
      const userRef = doc(db, 'users', firebaseUser.uid);
      let snap = await getDoc(userRef);

      // Auto-bootstrap the verified founder admin profile on first sign-in
      const isVerifiedFounder =
        firebaseUser.emailVerified === true &&
        String(firebaseUser.email || '').toLowerCase() === ADMIN_EMAIL.toLowerCase();

      if (!snap.exists() && isVerifiedFounder) {
        const adminProfile = {
          fullName: firebaseUser.displayName || 'Nasir Iqbal',
          email: firebaseUser.email,
          phone: '',
          university: 'CoreSudo Labs',
          role: 'admin',
          track: 'Admin',
          internId: 'CSL-ADMIN',
          mustChangePassword: false,
          status: 'active',
          startDate: todayIsoDate(),
          feePaid: true,
          completed: true,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(userRef, adminProfile);
        snap = await getDoc(userRef);
      }

      if (!snap.exists()) {
        await signOut(auth);
        setUser(null);
        setProfile(null);
        setAuthNotice(INACTIVE_MESSAGE);
        return null;
      }

      const data = { id: snap.id, ...snap.data() };
      if (data.status !== 'active' || (data.role !== 'admin' && data.role !== 'intern')) {
        await signOut(auth);
        setUser(null);
        setProfile(null);
        setAuthNotice(INACTIVE_MESSAGE);
        return null;
      }

      setUser(firebaseUser);
      setProfile(data);
      return data;
    } catch {
      // Security rules deny read for Auth-only users or inactive users
      try {
        await signOut(auth);
      } catch {
        // Ignore sign-out error
      }
      setUser(null);
      setProfile(null);
      setAuthNotice(INACTIVE_MESSAGE);
      return null;
    }
  }, []);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setLoading(false);
      return undefined;
    }

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      await loadAndValidateProfile(firebaseUser);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [loadAndValidateProfile]);

  const refreshProfile = useCallback(async () => {
    if (!auth.currentUser) return null;
    return loadAndValidateProfile(auth.currentUser);
  }, [loadAndValidateProfile]);

  const signOutUser = useCallback(async () => {
    setAuthNotice('');
    await signOut(auth);
    setUser(null);
    setProfile(null);
  }, []);

  const value = {
    user,
    profile,
    loading,
    authNotice,
    clearAuthNotice,
    refreshProfile,
    signOutUser,
    isAdmin: Boolean(profile && profile.role === 'admin' && profile.status === 'active'),
    isIntern: Boolean(profile && profile.role === 'intern' && profile.status === 'active'),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
