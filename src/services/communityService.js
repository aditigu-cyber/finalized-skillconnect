import {
  collection,
  addDoc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export function subscribeCommunityMessages(workshopId, onData, onError) {
  if (!db || !workshopId) return () => {};
  const q = query(
    collection(db, 'communities', workshopId, 'messages'),
    orderBy('createdAt', 'asc')
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export async function sendCommunityMessage(workshopId, msg) {
  if (!db) throw new Error('Firebase is not configured.');
  await addDoc(collection(db, 'communities', workshopId, 'messages'), {
    senderId: msg.senderId,
    senderName: msg.senderName,
    senderRole: msg.senderRole,
    senderAvatar: msg.senderAvatar || '/assets/stitch/avatar_default.png',
    text: msg.text.trim(),
    timestamp: new Date().toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    }),
    isPinned: Boolean(msg.isPinned),
    createdAt: serverTimestamp(),
  });
}

export function subscribeCommunityAnnouncements(workshopId, onData, onError) {
  if (!db || !workshopId) return () => {};
  const q = query(
    collection(db, 'communities', workshopId, 'announcements'),
    orderBy('createdAt', 'desc')
  );
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export async function postCommunityAnnouncement(workshopId, { title, body, author }) {
  if (!db) throw new Error('Firebase is not configured.');
  await addDoc(collection(db, 'communities', workshopId, 'announcements'), {
    title: title.trim(),
    body: body.trim(),
    author,
    createdAtLabel: 'Just now',
    createdAt: serverTimestamp(),
  });
}
