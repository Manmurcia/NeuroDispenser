import { db } from "../config/firebase";
import {
  collection, doc, getDocs, getDoc,
  addDoc, updateDoc, deleteDoc,
  query, orderBy, serverTimestamp,
} from "firebase/firestore";

const colName = "schedules";

export async function getSchedules() {
  const q = query(collection(db, colName), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}

export async function createSchedule(payload: any) {
  const col = collection(db, colName);
  const res = await addDoc(col, { ...payload, createdAt: serverTimestamp() });
  return res.id;
}

export async function updateSchedule(id: string, payload: any) {
  await updateDoc(doc(db, colName, id), payload);
}

export async function deleteSchedule(id: string) {
  await deleteDoc(doc(db, colName, id));
}