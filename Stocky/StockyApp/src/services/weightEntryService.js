import {
  collection,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  getDocs,
  query,
  orderBy,
} from 'firebase/firestore'
import { db } from './firebase'

function weightEntriesRef(userId) {
  return collection(db, 'users', userId, 'weightEntries')
}

export async function listWeightEntries(userId) {
  const snap = await getDocs(query(weightEntriesRef(userId), orderBy('date', 'desc')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function createWeightEntry(userId, entry) {
  return addDoc(weightEntriesRef(userId), {
    ...entry,
    createdAt: new Date().toISOString(),
  })
}

export function updateWeightEntry(userId, entryId, partialEntry) {
  return updateDoc(doc(db, 'users', userId, 'weightEntries', entryId), partialEntry)
}

export function deleteWeightEntry(userId, entryId) {
  return deleteDoc(doc(db, 'users', userId, 'weightEntries', entryId))
}
