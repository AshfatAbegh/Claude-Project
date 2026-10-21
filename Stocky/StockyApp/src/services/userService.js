import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore'
import { db } from './firebase'

function userDocRef(userId) {
  return doc(db, 'users', userId)
}

export async function getUserProfile(userId) {
  const snap = await getDoc(userDocRef(userId))
  return snap.exists() ? snap.data() : null
}

export function createUserProfile(userId, profile) {
  return setDoc(userDocRef(userId), {
    createdAt: new Date().toISOString(),
    ...profile,
  })
}

export function updateUserProfile(userId, partialProfile) {
  return updateDoc(userDocRef(userId), partialProfile)
}
