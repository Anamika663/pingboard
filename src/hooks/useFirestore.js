import { useEffect, useRef } from 'react';
import {
  collection, doc, setDoc, deleteDoc,
  onSnapshot, query, orderBy,
} from 'firebase/firestore';
import { db, getDeviceId } from '../firebase';

/**
 * Syncs AppContext tasks to Firestore.
 * Call this once in Dashboard or App.
 * Falls back silently if Firebase isn't configured.
 */
export function useFirestoreSync({ tasks, addTask, deleteTask }) {
  const deviceId = getDeviceId();
  const initialized = useRef(false);
  const localIds = useRef(new Set(tasks.map(t => String(t.id))));

  // ── Save task to Firestore whenever tasks changes ────────────────────────
  useEffect(() => {
    if (!db) return;
    tasks.forEach(task => {
      const ref = doc(db, 'users', deviceId, 'tasks', String(task.id));
      setDoc(ref, task, { merge: true }).catch(() => {});
    });
  }, [tasks, deviceId]);

  // ── Real-time listener — loads from Firestore on first mount ─────────────
  useEffect(() => {
    if (!db || initialized.current) return;
    const q = query(
      collection(db, 'users', deviceId, 'tasks'),
      orderBy('createdAt', 'asc')
    );
    const unsub = onSnapshot(q, (snap) => {
      if (initialized.current) return; // only run once to seed local state
      snap.docs.forEach(d => {
        const data = d.data();
        if (!localIds.current.has(d.id)) {
          addTask(data.text, data.priority, data.source);
        }
      });
      initialized.current = true;
    }, () => { initialized.current = true; }); // fail silently
    return unsub;
  }, [deviceId, addTask]);

  // ── Delete from Firestore ────────────────────────────────────────────────
  const firestoreDelete = (id) => {
    if (!db) return;
    deleteDoc(doc(db, 'users', deviceId, 'tasks', String(id))).catch(() => {});
  };

  return { firestoreDelete };
}