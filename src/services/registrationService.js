import {
  collection,
  doc,
  query,
  where,
  onSnapshot,
  runTransaction,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export function subscribeUserRegistrations(uid, onData, onError) {
  if (!db || !uid) return () => {};
  const q = query(collection(db, 'registrations'), where('participantId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export function subscribeAllRegistrations(onData, onError) {
  if (!db) return () => {};
  return onSnapshot(
    collection(db, 'registrations'),
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export function subscribeRegistrationsForWorkshops(workshopIds, onData, onError) {
  if (!db || !workshopIds || workshopIds.length === 0) {
    onData([]);
    return () => {};
  }
  const chunks = [];
  for (let i = 0; i < workshopIds.length; i += 10) {
    chunks.push(workshopIds.slice(i, i + 10));
  }
  const resultsByChunk = new Map();
  const unsubs = chunks.map((chunk, idx) => {
    const q = query(collection(db, 'registrations'), where('workshopId', 'in', chunk));
    return onSnapshot(
      q,
      (snap) => {
        resultsByChunk.set(
          idx,
          snap.docs.map((d) => ({ id: d.id, ...d.data() }))
        );
        onData(Array.from(resultsByChunk.values()).flat());
      },
      onError
    );
  });
  return () => unsubs.forEach((u) => u());
}

export async function registerForWorkshopAtomic({ workshopId, user }) {
  if (!db) throw new Error('Firebase is not configured.');
  if (!user?.uid) throw new Error('You must be signed in to register.');

  const regId = `${workshopId}_${user.uid}`;
  const workshopRef = doc(db, 'workshops', workshopId);
  const regRef = doc(db, 'registrations', regId);

  return runTransaction(db, async (tx) => {
    const wsSnap = await tx.get(workshopRef);
    if (!wsSnap.exists()) {
      throw new Error('Workshop not found.');
    }
    const ws = wsSnap.data();
    if (!ws.published) {
      throw new Error('This workshop is not currently open for registration.');
    }
    if (ws.status === 'completed') {
      throw new Error('This workshop has already completed.');
    }

    const regSnap = await tx.get(regRef);
    if (regSnap.exists() && regSnap.data().status !== 'cancelled') {
      throw new Error('You are already registered for this workshop.');
    }

    const currentCount = ws.registeredCount || 0;
    if (currentCount >= ws.capacity) {
      throw new Error('No seats remaining for this workshop.');
    }

    const passCode = `REG-SC-${Math.floor(1000 + Math.random() * 9000)}`;
    const regData = {
      workshopId,
      userId: user.uid,
      participantId: user.uid,
      participantName: user.name || user.fullName || 'Participant',
      participantEmail: user.email,
      participantCity: user.city || ws.city,
      passCode,
      status: 'confirmed',
      registrationDate: serverTimestamp(),
      registeredAt: serverTimestamp(),
    };

    tx.set(regRef, regData);
    tx.update(workshopRef, { registeredCount: currentCount + 1 });

    return { id: regId, ...regData };
  });
}

export async function cancelRegistrationAtomic({ workshopId, participantId }) {
  if (!db) throw new Error('Firebase is not configured.');
  const regId = `${workshopId}_${participantId}`;
  const workshopRef = doc(db, 'workshops', workshopId);
  const regRef = doc(db, 'registrations', regId);

  return runTransaction(db, async (tx) => {
    const regSnap = await tx.get(regRef);
    if (!regSnap.exists() || regSnap.data().status === 'cancelled') {
      throw new Error('Active registration not found.');
    }
    const wsSnap = await tx.get(workshopRef);
    const currentCount = wsSnap.exists() ? wsSnap.data().registeredCount || 0 : 0;

    tx.update(regRef, { status: 'cancelled' });
    if (wsSnap.exists()) {
      tx.update(workshopRef, { registeredCount: Math.max(0, currentCount - 1) });
    }
  });
}
