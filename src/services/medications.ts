import { db } from "../config/firebase";
import {
  collection, doc, getDocs, getDoc,
  addDoc, updateDoc, deleteDoc,
  query, orderBy, serverTimestamp,
} from "firebase/firestore";

const colName = "medications";

export async function getMedications() {
  const q = query(collection(db, colName), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}

export async function createMedication(payload: any) {
  const col = collection(db, colName);
  const res = await addDoc(col, { ...payload, createdAt: serverTimestamp() });
  return res.id;
}

export async function updateMedication(id: string, payload: any) {
  await updateDoc(doc(db, colName, id), payload);
}

export async function deleteMedication(id: string) {
  await deleteDoc(doc(db, colName, id));
}