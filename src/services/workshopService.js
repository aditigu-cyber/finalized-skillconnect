import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  getDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../firebase/config';
import { DEMO_WORKSHOPS } from '../data/demoWorkshops';
import { formatDisplayDate, localToday, rollForwardDates } from '../utils/dates';
import { isValidPrice } from '../utils/pricing';

export function subscribeWorkshops({ role = 'participant', uid = '' }, onData, onError) {
  if (!db) return () => {};
  const colRef = collection(db, 'workshops');
  const q =
    role === 'admin'
      ? colRef
      : role === 'conductor' && uid
      ? query(colRef, where('conductorId', '==', uid))
      : query(colRef, where('published', '==', true));

  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      list.sort((a, b) => (a.date || '').localeCompare(b.date || ''));
      onData(list);
    },
    onError
  );
}

export async function createWorkshopDoc(data, organizerUser) {
  if (!db) throw new Error('Firebase is not configured.');
  const conductorId = data.conductorId || '';
  const conductorName = data.conductorName || organizerUser.name || organizerUser.fullName;

  const payload = {
    title: data.title.trim(),
    description: data.description.trim(),
    category: data.category,
    venue: data.venue.trim(),
    location: data.city,
    city: data.city,
    date: data.date,
    displayDate: formatDisplayDate(data.date),
    startTime: data.startTime,
    endTime: data.endTime,
    time: `${data.startTime} – ${data.endTime}`,
    capacity: Number(data.capacity) || 30,
    price: isValidPrice(data.price) ? data.price : 0,
    registeredCount: 0,
    registrationDeadline: data.registrationDeadline || data.date,
    registrationStatus: 'open',
    status: data.status || 'upcoming',
    published: data.published ?? true,
    conductorId,
    conductorName,
    organizerId: conductorId || organizerUser.uid,
    createdBy: organizerUser.uid,
    organizerName: conductorName,
    organizerRole: conductorId ? 'Workshop Conductor' : organizerUser.organization || 'SkillConnect Admin',
    organizerAvatar: organizerUser.avatar || '/assets/stitch/avatar_default.png',
    coverImage:
      data.coverImage?.trim() ||
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=900&q=80',
    learningMode: data.learningMode || 'In-person',
    communityName: data.communityName?.trim() || `${data.title.trim()} Community`,
    skillsCovered: Array.isArray(data.skillsCovered)
      ? data.skillsCovered
      : ['Hands-on Practice', 'Peer Collaboration'],
    learningOutcomes: Array.isArray(data.learningOutcomes)
      ? data.learningOutcomes
      : ['Practical mastery of core concepts'],
    durationHours: Number(data.durationHours) || 2,
    isDemo: false,
    createdAt: serverTimestamp(),
  };

  const docRef = await addDoc(collection(db, 'workshops'), payload);
  return { id: docRef.id, ...payload };
}

export async function updateWorkshopDoc(workshopId, updates) {
  if (!db) throw new Error('Firebase is not configured.');
  const payload = { ...updates };
  if (payload.city) payload.location = payload.city;
  if (payload.date) payload.displayDate = formatDisplayDate(payload.date);
  if (payload.startTime && payload.endTime) {
    payload.time = `${payload.startTime} – ${payload.endTime}`;
  }
  if (payload.conductorName) {
    payload.organizerName = payload.conductorName;
  }
  await updateDoc(doc(db, 'workshops', workshopId), payload);
}

export async function deleteWorkshopDoc(workshopId) {
  if (!db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'workshops', workshopId));
}

// Creates the missing demo workshops and, in the same batch, brings the existing ones up to date:
// a demo price where the document has none, and new dates for an upcoming one whose registration
// deadline has passed (moved forward by whole weeks).
export async function seedDemoWorkshops(adminUser) {
  if (!db) throw new Error('Firebase is not configured.');
  const today = localToday();
  const checks = await Promise.all(
    DEMO_WORKSHOPS.map(async (ws) => {
      const ref = doc(db, 'workshops', ws.id);
      const snap = await getDoc(ref);
      return { ws, ref, snap };
    })
  );

  const batch = writeBatch(db);
  let createdCount = 0;
  let updatedCount = 0;
  for (const { ws, ref, snap } of checks) {
    if (!snap.exists()) {
      batch.set(ref, {
        ...ws,
        ...rollForwardDates(ws, today),
        createdBy: adminUser.uid,
        organizerId: ws.conductorId || adminUser.uid,
        createdAt: serverTimestamp(),
      });
      createdCount += 1;
      continue;
    }

    const current = snap.data();
    const updates = {};
    // An invalid price counts as none, so the rules (validPrice) never reject the whole batch.
    if (!isValidPrice(current.price)) updates.price = ws.price;
    if (current.status === 'upcoming') {
      Object.assign(updates, rollForwardDates(current, today));
    }
    if (Object.keys(updates).length > 0) {
      batch.update(ref, updates);
      updatedCount += 1;
    }
  }

  if (createdCount + updatedCount > 0) await batch.commit();

  return {
    createdCount,
    skippedCount: DEMO_WORKSHOPS.length - createdCount,
    updatedCount,
  };
}
