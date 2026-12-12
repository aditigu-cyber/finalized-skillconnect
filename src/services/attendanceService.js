import {
  collection,
  doc,
  query,
  where,
  onSnapshot,
  setDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export function subscribeUserAttendance(uid, onData, onError) {
  if (!db || !uid) return () => {};
  const q = query(collection(db, 'attendance'), where('participantId', '==', uid));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export function subscribeAllAttendance(onData, onError) {
  if (!db) return () => {};
  return onSnapshot(
    collection(db, 'attendance'),
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export function subscribeAttendanceForWorkshops(workshopIds, onData, onError) {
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
    const q = query(collection(db, 'attendance'), where('workshopId', 'in', chunk));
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

export async function markAttendanceRecord({ workshopId, participantId, status, markedBy }) {
  if (!db) throw new Error('Firebase is not configured.');
  const attId = `${workshopId}_${participantId}`;
  await setDoc(doc(db, 'attendance', attId), {
    workshopId,
    userId: participantId,
    participantId,
    attendanceStatus: status,
    status,
    markedBy,
    markedAt: serverTimestamp(),
  });
}
