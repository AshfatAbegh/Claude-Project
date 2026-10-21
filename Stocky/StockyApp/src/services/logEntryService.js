import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  where,
} from 'firebase/firestore'
import { db } from './firebase'

function logEntriesRef(userId) {
  return collection(db, 'users', userId, 'logEntries')
}

export async function listLogEntriesForDate(userId, date) {
  const snap = await getDocs(query(logEntriesRef(userId), where('date', '==', date)))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function createLogEntry(userId, entry) {
  return addDoc(logEntriesRef(userId), {
    ...entry,
    loggedAt: new Date().toISOString(),
  })
}

export function updateLogEntry(userId, entryId, partialEntry) {
  return updateDoc(doc(db, 'users', userId, 'logEntries', entryId), partialEntry)
}

export function deleteLogEntry(userId, entryId) {
  return deleteDoc(doc(db, 'users', userId, 'logEntries', entryId))
}
