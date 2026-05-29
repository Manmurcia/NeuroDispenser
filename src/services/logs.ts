import { db } from "../config/firebase";
import {
  collection, doc, getDocs, getDoc,
  addDoc, updateDoc, deleteDoc,
  query, orderBy, serverTimestamp,
} from "firebase/firestore";

const colName = "logs";

function normalizeDate(val: any): string {
  if (!val) return new Date().toISOString();
  if (typeof val.toDate === "function") return val.toDate().toISOString();
  if (typeof val === "string") return val;
  return new Date().toISOString();
}

export async function getLogs() {
  const q = query(collection(db, colName), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as any),
    createdAt: normalizeDate(d.data().createdAt),
  }));
}

export async function getLog(id: string) {
  const snap = await getDoc(doc(db, colName, id));
  if (!snap.exists()) return null;
  return {
    id: snap.id,
    ...(snap.data() as any),
    createdAt: normalizeDate(snap.data().createdAt),
  };
}

export async function createLog(payload: any) {
  const res = await addDoc(collection(db, colName), {
    ...payload,
    createdAt: serverTimestamp(),
  });
  return res.id;
}

export async function updateLog(id: string, payload: any) {
  await updateDoc(doc(db, colName, id), payload);
}

export async function deleteLog(id: string) {
  await deleteDoc(doc(db, colName, id));
}