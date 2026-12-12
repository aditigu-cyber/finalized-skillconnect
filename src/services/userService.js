import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export async function getUserProfile(uid) {
  if (!db) throw new Error('Firebase is not configured.');
  const snap = await getDoc(doc(db, 'users', uid));
  if (!snap.exists()) return null;
  return { id: snap.id, ...snap.data() };
}

export async function createUserProfile({ uid, name, email, role = 'PARTICIPANT' }) {
  if (!db) throw new Error('Firebase is not configured.');
  const upperRole = String(role || 'PARTICIPANT').toUpperCase();
  const validRole = ['PARTICIPANT', 'CONDUCTOR', 'ADMIN'].includes(upperRole)
    ? upperRole
    : 'PARTICIPANT';
  const userRef = doc(db, 'users', uid);
  const payload = {
    uid,
    name: name.trim(),
    fullName: name.trim(),
    email: email.trim().toLowerCase(),
    role: validRole,
    phone: '',
    city: 'Bengaluru',
    organization: '',
    bio: 'Excited to learn and connect with local skill-building communities.',
    interests: [],
    learningMode: 'Hybrid',
    avatar: '/assets/stitch/avatar_default.png',
    onboardingCompleted: false,
    notifications: {
      workshopReminders: true,
      communityMessages: true,
      cityUpdates: true,
    },
    createdAt: serverTimestamp(),
  };
  await setDoc(userRef, payload);
  return { id: uid, ...payload };
}

export async function updateUserProfile(uid, updates) {
  if (!db) throw new Error('Firebase is not configured.');
  const safeUpdates = { ...updates };
  delete safeUpdates.role;
  delete safeUpdates.uid;
  delete safeUpdates.createdAt;

  if (safeUpdates.fullName && !safeUpdates.name) {
    safeUpdates.name = safeUpdates.fullName;
  }
  if (safeUpdates.name && !safeUpdates.fullName) {
    safeUpdates.fullName = safeUpdates.name;
  }

  await updateDoc(doc(db, 'users', uid), safeUpdates);
}

export function subscribeAllUsers(onData, onError) {
  if (!db) return () => {};
  return onSnapshot(
    collection(db, 'users'),
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export async function updateUserRole(uid, role) {
  if (!db) throw new Error('Firebase is not configured.');
  const normalized = String(role).toUpperCase();
  if (!['PARTICIPANT', 'CONDUCTOR', 'ADMIN'].includes(normalized)) {
    throw new Error('Invalid role.');
  }
  await updateDoc(doc(db, 'users', uid), { role: normalized });
}
