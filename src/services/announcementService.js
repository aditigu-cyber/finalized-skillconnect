import {
  collection,
  addDoc,
  deleteDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export function subscribeAnnouncements(onData, onError) {
  if (!db) return () => {};
  const q = query(collection(db, 'announcements'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export async function publishAnnouncement({ title, message, createdBy, authorName }) {
  if (!db) throw new Error('Firebase is not configured.');
  const docRef = await addDoc(collection(db, 'announcements'), {
    title: title.trim(),
    message: message.trim(),
    createdBy,
    authorName: authorName || 'SkillConnect Admin',
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id };
}

export async function deleteAnnouncement(announcementId) {
  if (!db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'announcements', announcementId));
}
