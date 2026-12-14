import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from './AuthContext';
import { isFirebaseConfigured } from '../firebase/config';
import {
  subscribeWorkshops,
  createWorkshopDoc,
  updateWorkshopDoc,
  deleteWorkshopDoc,
  seedDemoWorkshops,
} from '../services/workshopService';
import {
  subscribeUserRegistrations,
  subscribeAllRegistrations,
  subscribeRegistrationsForWorkshops,
  cancelRegistrationAtomic,
} from '../services/registrationService';
import {
  subscribeUserAttendance,
  subscribeAllAttendance,
  subscribeAttendanceForWorkshops,
  markAttendanceRecord,
} from '../services/attendanceService';
import { subscribeAllUsers, updateUserRole } from '../services/userService';
import {
  sendCommunityMessage,
  postCommunityAnnouncement,
} from '../services/communityService';
import {
  subscribeAnnouncements,
  publishAnnouncement,
  deleteAnnouncement,
} from '../services/announcementService';
import {
  subscribeWorkshopPhotos,
  postWorkshopPhoto,
  toggleLikeWorkshopPhoto,
  deleteWorkshopPhoto,
} from '../services/photoService';
import { storage } from '../utils/storage';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const { currentUser } = useAuth();

  const [workshops, setWorkshops] = useState([]);
  const [rawRegistrations, setRawRegistrations] = useState([]);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [workshopPhotos, setWorkshopPhotos] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [dataError, setDataError] = useState('');
  // Loading is derived, not set by an effect: it is true from the very first render with a signed-in
  // user (and again after a user or role change) until that user's first workshops snapshot or a
  // listener error arrives, so no page ever judges an empty list that simply has not loaded yet.
  const listenKey = isFirebaseConfigured && currentUser?.uid ? `${currentUser.uid}:${currentUser.role}` : null;
  const [loadedKey, setLoadedKey] = useState(null);
  const loadingData = listenKey !== null && loadedKey !== listenKey;
  const [recentlyViewed, setRecentlyViewed] = useState(() => storage.get('recentlyViewed', []));
  const [unreadCounts, setUnreadCounts] = useState({});

  useEffect(() => {
    storage.set('recentlyViewed', recentlyViewed);
  }, [recentlyViewed]);

  // Primary role-based Firestore listeners
  useEffect(() => {
    if (!isFirebaseConfigured || !currentUser?.uid) {
      setWorkshops([]);
      setRawRegistrations([]);
      setAttendanceRecords([]);
      setAnnouncements([]);
      setAllUsers([]);
      setLoadedKey(null);
      return () => {};
    }

    const key = listenKey; // the same uid and role this effect depends on
    setLoadedKey(null);
    setDataError('');
    const role = currentUser.role;
    const isAdmin = role === 'admin';
    const isConductor = role === 'conductor';

    const unsubWorkshops = subscribeWorkshops(
      { role, uid: currentUser.uid },
      (list) => {
        setWorkshops(list);
        setLoadedKey(key);
      },
      (err) => {
        console.error('Workshops listener error:', err);
        setDataError('Failed to load workshops from Firestore.');
        setLoadedKey(key);
      }
    );

    const unsubRegs = isAdmin
      ? subscribeAllRegistrations(setRawRegistrations, (err) =>
          console.error('Registrations listener error:', err)
        )
      : !isConductor
      ? subscribeUserRegistrations(currentUser.uid, setRawRegistrations, (err) =>
          console.error('User registrations listener error:', err)
        )
      : () => {};

    const unsubAtt = isAdmin
      ? subscribeAllAttendance(setAttendanceRecords, (err) =>
          console.error('Attendance listener error:', err)
        )
      : !isConductor
      ? subscribeUserAttendance(currentUser.uid, setAttendanceRecords, (err) =>
          console.error('User attendance listener error:', err)
        )
      : () => {};

    const unsubUsers = isAdmin
      ? subscribeAllUsers(setAllUsers, (err) => console.error('Users listener error:', err))
      : () => {};

    const unsubAnnouncements = subscribeAnnouncements(setAnnouncements, (err) =>
      console.error('Announcements listener error:', err)
    );

    const unsubPhotos = subscribeWorkshopPhotos(setWorkshopPhotos, (err) =>
      console.error('Photos listener error:', err)
    );

    return () => {
      unsubWorkshops();
      unsubRegs();
      unsubAtt();
      unsubUsers();
      unsubAnnouncements();
      unsubPhotos();
    };
  }, [currentUser?.uid, currentUser?.role]);

  // Conductor-scoped registrations & attendance listeners based on assigned workshops
  const assignedWorkshopKey = useMemo(() => {
    if (currentUser?.role !== 'conductor') return '';
    return workshops.map((w) => w.id).join(',');
  }, [currentUser?.role, workshops]);

  useEffect(() => {
    if (currentUser?.role !== 'conductor') return () => {};
    const ids = assignedWorkshopKey ? assignedWorkshopKey.split(',') : [];
    const unsubRegs = subscribeRegistrationsForWorkshops(ids, setRawRegistrations, (err) =>
      console.error('Conductor registrations listener error:', err)
    );
    const unsubAtt = subscribeAttendanceForWorkshops(ids, setAttendanceRecords, (err) =>
      console.error('Conductor attendance listener error:', err)
    );
    return () => {
      unsubRegs();
      unsubAtt();
    };
  }, [currentUser?.role, assignedWorkshopKey]);

  const registrations = useMemo(() => {
    const attMap = new Map();
    attendanceRecords.forEach((a) => {
      attMap.set(`${a.workshopId}_${a.participantId || a.userId}`, a.attendanceStatus || a.status);
    });

    return rawRegistrations.map((r) => {
      const uid = r.participantId || r.userId;
      const key = `${r.workshopId}_${uid}`;
      return {
        ...r,
        docId: r.id,
        id: r.passCode || r.id,
        userId: uid,
        participantId: uid,
        userName: r.participantName,
        userEmail: r.participantEmail,
        userCity: r.participantCity,
        attendance: attMap.get(key) || 'unmarked',
      };
    });
  }, [rawRegistrations, attendanceRecords]);

  const trackWorkshopView = useCallback((workshopId) => {
    setRecentlyViewed((prev) => [workshopId, ...prev.filter((id) => id !== workshopId)].slice(0, 6));
  }, []);

  const cancelRegistration = useCallback(
    async (regIdOrWorkshopId) => {
      if (!currentUser) return { ok: false, error: 'Not authenticated.' };
      try {
        const match = registrations.find(
          (r) => r.id === regIdOrWorkshopId || r.docId === regIdOrWorkshopId || r.workshopId === regIdOrWorkshopId
        );
        const workshopId = match ? match.workshopId : regIdOrWorkshopId;
        const participantId = match ? match.participantId : currentUser.uid;
        await cancelRegistrationAtomic({ workshopId, participantId });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Could not cancel registration.' };
      }
    },
    [currentUser, registrations]
  );

  const createWorkshop = useCallback(
    async (data) => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Only admins can create workshops.' };
      }
      try {
        const ws = await createWorkshopDoc(data, currentUser);
        return { ok: true, workshop: ws };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to create workshop.' };
      }
    },
    [currentUser]
  );

  const updateWorkshop = useCallback(
    async (workshopId, updates) => {
      if (!currentUser || !['admin', 'conductor'].includes(currentUser.role)) {
        return { ok: false, error: 'Unauthorized to edit workshops.' };
      }
      try {
        const safeUpdates = { ...updates };
        if (currentUser.role === 'conductor') {
          delete safeUpdates.conductorId;
          delete safeUpdates.conductorName;
          delete safeUpdates.organizerId;
          delete safeUpdates.createdBy;
          delete safeUpdates.createdAt;
          delete safeUpdates.isDemo;
          delete safeUpdates.registeredCount;
          delete safeUpdates.capacity;
          delete safeUpdates.published;
          delete safeUpdates.status;
        }
        await updateWorkshopDoc(workshopId, safeUpdates);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to update workshop.' };
      }
    },
    [currentUser]
  );

  const deleteWorkshop = useCallback(
    async (workshopId) => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Only admins can delete workshops.' };
      }
      try {
        await deleteWorkshopDoc(workshopId);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to delete workshop.' };
      }
    },
    [currentUser]
  );

  const togglePublishWorkshop = useCallback(
    async (workshopId) => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Only admins can change publish status.' };
      }
      const ws = workshops.find((w) => w.id === workshopId);
      if (!ws) return { ok: false, error: 'Workshop not found.' };
      try {
        await updateWorkshopDoc(workshopId, { published: !ws.published });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to update status.' };
      }
    },
    [currentUser, workshops]
  );

  const markAttendance = useCallback(
    async (regIdOrDocId, status) => {
      if (!currentUser || !['admin', 'conductor'].includes(currentUser.role)) {
        return { ok: false, error: 'Only admins or assigned conductors can update attendance.' };
      }
      const reg = registrations.find((r) => r.id === regIdOrDocId || r.docId === regIdOrDocId);
      if (!reg) return { ok: false, error: 'Registration record not found.' };
      try {
        await markAttendanceRecord({
          workshopId: reg.workshopId,
          participantId: reg.participantId,
          status,
          markedBy: currentUser.uid,
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to mark attendance.' };
      }
    },
    [currentUser, registrations]
  );

  const assignUserRole = useCallback(
    async (uid, nextRole) => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Only admins can assign roles.' };
      }
      if (uid === currentUser.uid) {
        return { ok: false, error: 'You cannot change your own role here.' };
      }
      try {
        await updateUserRole(uid, nextRole);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to update role.' };
      }
    },
    [currentUser]
  );

  const sendMessage = useCallback(
    async (workshopId, text) => {
      if (!currentUser || !text.trim()) return { ok: false };
      try {
        await sendCommunityMessage(workshopId, {
          senderId: currentUser.uid,
          senderName: currentUser.fullName,
          senderRole:
            currentUser.role === 'admin'
              ? 'Admin'
              : currentUser.role === 'conductor'
              ? 'Conductor'
              : 'Participant',
          senderAvatar: currentUser.avatar,
          text,
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to send message.' };
      }
    },
    [currentUser]
  );

  const sendAnnouncement = useCallback(
    async (workshopId, title, body) => {
      if (!currentUser || !['admin', 'conductor'].includes(currentUser.role)) {
        return { ok: false, error: 'Unauthorized to post community announcements.' };
      }
      try {
        await postCommunityAnnouncement(workshopId, {
          title,
          body,
          author: currentUser.fullName,
        });
        await sendCommunityMessage(workshopId, {
          senderId: currentUser.uid,
          senderName: currentUser.fullName,
          senderRole: currentUser.role === 'admin' ? 'Admin' : 'Conductor',
          senderAvatar: currentUser.avatar,
          text: `📢 ${title.trim()}: ${body.trim()}`,
          isPinned: true,
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to post announcement.' };
      }
    },
    [currentUser]
  );

  const publishPlatformAnnouncement = useCallback(
    async ({ title, message }) => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Only admins can publish announcements.' };
      }
      try {
        await publishAnnouncement({
          title,
          message,
          createdBy: currentUser.uid,
          authorName: currentUser.fullName,
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to publish announcement.' };
      }
    },
    [currentUser]
  );

  const removePlatformAnnouncement = useCallback(
    async (announcementId) => {
      if (!currentUser || currentUser.role !== 'admin') {
        return { ok: false, error: 'Only admins can delete announcements.' };
      }
      try {
        await deleteAnnouncement(announcementId);
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to delete announcement.' };
      }
    },
    [currentUser]
  );

  const postPhoto = useCallback(
    async ({ workshopId, workshopTitle, caption, imageUrl }) => {
      if (!currentUser) return { ok: false, error: 'Not signed in.' };
      try {
        await postWorkshopPhoto({
          workshopId,
          workshopTitle,
          userId: currentUser.uid,
          userName: currentUser.fullName,
          userAvatar: currentUser.avatar,
          caption,
          imageUrl,
        });
        return { ok: true };
      } catch (err) {
        return { ok: false, error: err?.message || 'Failed to post photo.' };
      }
    },
    [currentUser]
  );

  const toggleLikePhoto = useCallback(
    async (photoId, alreadyLiked) => {
      if (!currentUser) return;
      await toggleLikeWorkshopPhoto(photoId, currentUser.uid, alreadyLiked).catch(() => {});
    },
    [currentUser]
  );

  const removePhoto = useCallback(async (photoId) => {
    await deleteWorkshopPhoto(photoId).catch(() => {});
  }, []);

  const seedWorkshops = useCallback(async () => {
    if (!currentUser || currentUser.role !== 'admin') {
      return { ok: false, error: 'Only admins can seed demo workshops.' };
    }
    try {
      const result = await seedDemoWorkshops(currentUser);
      return { ok: true, ...result };
    } catch (err) {
      return { ok: false, error: err?.message || 'Failed to seed workshops.' };
    }
  }, [currentUser]);

  const markCommunityRead = useCallback((workshopId) => {
    setUnreadCounts((prev) => ({ ...prev, [workshopId]: 0 }));
  }, []);

  const canAccessCommunity = useCallback(
    (workshopId) => {
      if (!currentUser) return false;
      if (currentUser.role === 'admin') return true;
      if (currentUser.role === 'conductor') {
        return workshops.some((w) => w.id === workshopId && w.conductorId === currentUser.uid);
      }
      return registrations.some(
        (r) =>
          r.workshopId === workshopId &&
          r.participantId === currentUser.uid &&
          r.status !== 'cancelled'
      );
    },
    [currentUser, workshops, registrations]
  );

  return (
    <AppContext.Provider
      value={{
        workshops,
        registrations,
        announcements,
        workshopPhotos,
        allUsers,
        loadingData,
        dataError,
        recentlyViewed,
        unreadCounts,
        trackWorkshopView,
        cancelRegistration,
        createWorkshop,
        updateWorkshop,
        deleteWorkshop,
        togglePublishWorkshop,
        markAttendance,
        assignUserRole,
        sendMessage,
        sendAnnouncement,
        publishPlatformAnnouncement,
        removePlatformAnnouncement,
        postPhoto,
        toggleLikePhoto,
        removePhoto,
        seedWorkshops,
        markCommunityRead,
        canAccessCommunity,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
