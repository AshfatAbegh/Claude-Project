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

function foodItemsRef(userId) {
  return collection(db, 'users', userId, 'foodItems')
}

export async function listFoodItems(userId) {
  const snap = await getDocs(query(foodItemsRef(userId), orderBy('name')))
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
}

export function createFoodItem(userId, item) {
  return addDoc(foodItemsRef(userId), {
    ...item,
    createdAt: new Date().toISOString(),
  })
}

export function updateFoodItem(userId, foodItemId, partialItem) {
  return updateDoc(doc(db, 'users', userId, 'foodItems', foodItemId), partialItem)
}

export function deleteFoodItem(userId, foodItemId) {
  return deleteDoc(doc(db, 'users', userId, 'foodItems', foodItemId))
}
