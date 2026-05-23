/**
 * useFirebase — Hybrid Offline/Cloud data hook
 * 
 * Default: Pure localStorage (works offline, zero setup)
 * Activated: When owner pastes Firebase config → real-time Firestore sync
 */

import { useState, useEffect, useRef, useCallback } from 'react';

const FIREBASE_CONFIG_KEY = 'oresta_firebase_config';
const SYNC_STATUS_KEY = 'oresta_sync_status';

// Collections we sync
const COLLECTIONS = {
  SHOES: 'shoes',
  ORDERS: 'orders',
  OWNER_DETAILS: 'ownerDetails',
};

export function useFirebase() {
  const [syncStatus, setSyncStatus] = useState('offline'); // 'offline' | 'connecting' | 'live' | 'error'
  const [syncError, setSyncError] = useState(null);
  const [firebaseConfig, setFirebaseConfig] = useState(null);

  // Firebase module refs (loaded dynamically only when config is provided)
  const dbRef = useRef(null);
  const unsubscribersRef = useRef([]);

  // Load saved config on mount
  useEffect(() => {
    const saved = localStorage.getItem(FIREBASE_CONFIG_KEY);
    if (saved) {
      try {
        const config = JSON.parse(saved);
        setFirebaseConfig(config);
      } catch {
        localStorage.removeItem(FIREBASE_CONFIG_KEY);
      }
    }
  }, []);

  // Dynamically import Firebase and initialize when config is set
  useEffect(() => {
    if (!firebaseConfig) return;

    let cancelled = false;

    async function initFirebase() {
      setSyncStatus('connecting');
      setSyncError(null);

      try {
        // Dynamic imports — Firebase only loads when owner activates cloud sync
        const { initializeApp, getApps, getApp } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
        const { getFirestore } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');

        if (cancelled) return;

        // Avoid re-initializing if already done
        const app = getApps().length === 0
          ? initializeApp(firebaseConfig)
          : getApp();

        const db = getFirestore(app);
        dbRef.current = db;

        if (!cancelled) {
          setSyncStatus('live');
          localStorage.setItem(SYNC_STATUS_KEY, 'live');
        }
      } catch (err) {
        if (!cancelled) {
          setSyncStatus('error');
          setSyncError(err.message || 'Firebase connection failed');
        }
      }
    }

    initFirebase();

    return () => {
      cancelled = true;
    };
  }, [firebaseConfig]);

  // Cleanup listeners on unmount
  useEffect(() => {
    return () => {
      unsubscribersRef.current.forEach(unsub => unsub());
    };
  }, []);

  /**
   * Activate cloud sync with a Firebase config object
   */
  const activateCloudSync = useCallback((config) => {
    localStorage.setItem(FIREBASE_CONFIG_KEY, JSON.stringify(config));
    setFirebaseConfig(config);
  }, []);

  /**
   * Deactivate cloud sync — go back to offline mode
   */
  const deactivateCloudSync = useCallback(() => {
    unsubscribersRef.current.forEach(unsub => unsub());
    unsubscribersRef.current = [];
    dbRef.current = null;
    setFirebaseConfig(null);
    setSyncStatus('offline');
    setSyncError(null);
    localStorage.removeItem(FIREBASE_CONFIG_KEY);
    localStorage.removeItem(SYNC_STATUS_KEY);
  }, []);

  /**
   * Write a document to Firestore (if live) AND localStorage
   * Falls back silently to localStorage-only if offline
   */
  const syncWrite = useCallback(async (collection, docId, data) => {
    // Always write to localStorage first (offline safety net)
    localStorage.setItem(`oresta_${collection}`, JSON.stringify(data));

    if (dbRef.current && syncStatus === 'live') {
      try {
        const { doc, setDoc } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
        await setDoc(doc(dbRef.current, collection, docId), { data, updatedAt: Date.now() });
      } catch (err) {
        console.warn('[CloudSync] Write failed, data saved locally:', err.message);
      }
    }
  }, [syncStatus]);

  /**
   * Subscribe to real-time updates from Firestore
   * Returns unsubscribe function. Falls back to localStorage read if offline.
   */
  const syncSubscribe = useCallback(async (collection, docId, localKey, onData) => {
    // Always load from localStorage immediately (instant offline load)
    const local = localStorage.getItem(localKey);
    if (local) {
      try { onData(JSON.parse(local)); } catch { /* ignore */ }
    }

    if (!dbRef.current || syncStatus !== 'live') return () => {};

    try {
      const { doc, onSnapshot } = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
      const unsub = onSnapshot(doc(dbRef.current, collection, docId), (snap) => {
        if (snap.exists()) {
          const remoteData = snap.data().data;
          onData(remoteData);
          // Keep localStorage in sync with cloud
          localStorage.setItem(localKey, JSON.stringify(remoteData));
        }
      }, (err) => {
        console.warn('[CloudSync] Snapshot error:', err.message);
      });

      unsubscribersRef.current.push(unsub);
      return unsub;
    } catch (err) {
      console.warn('[CloudSync] Subscribe failed:', err.message);
      return () => {};
    }
  }, [syncStatus]);

  return {
    syncStatus,       // 'offline' | 'connecting' | 'live' | 'error'
    syncError,
    firebaseConfig,
    activateCloudSync,
    deactivateCloudSync,
    syncWrite,
    syncSubscribe,
    db: dbRef.current,
  };
}
