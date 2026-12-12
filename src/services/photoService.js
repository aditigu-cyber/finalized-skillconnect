import {
  collection,
  addDoc,
  deleteDoc,
  updateDoc,
  doc,
  query,
  orderBy,
  onSnapshot,
  serverTimestamp,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import { db } from '../firebase/config';

export function compressImageToDataUrl(file, maxWidth = 720, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image file.'));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(dataUrl);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

export function subscribeWorkshopPhotos(onData, onError) {
  if (!db) return () => {};
  const q = query(collection(db, 'workshopPhotos'), orderBy('createdAt', 'desc'));
  return onSnapshot(
    q,
    (snap) => {
      onData(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    },
    onError
  );
}

export async function postWorkshopPhoto({
  workshopId,
  workshopTitle,
  userId,
  userName,
  userAvatar,
  caption,
  imageUrl,
}) {
  if (!db) throw new Error('Firebase is not configured.');
  const docRef = await addDoc(collection(db, 'workshopPhotos'), {
    workshopId,
    workshopTitle,
    userId,
    userName,
    userAvatar: userAvatar || '/assets/stitch/avatar_default.png',
    caption: caption.trim(),
    imageUrl,
    likedBy: [],
    createdAt: serverTimestamp(),
  });
  return { id: docRef.id };
}

export async function toggleLikeWorkshopPhoto(photoId, userId, alreadyLiked) {
  if (!db) throw new Error('Firebase is not configured.');
  await updateDoc(doc(db, 'workshopPhotos', photoId), {
    likedBy: alreadyLiked ? arrayRemove(userId) : arrayUnion(userId),
  });
}

export async function deleteWorkshopPhoto(photoId) {
  if (!db) throw new Error('Firebase is not configured.');
  await deleteDoc(doc(db, 'workshopPhotos', photoId));
}
