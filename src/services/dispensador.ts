import { rtdb, db } from "../config/firebase";
import { ref as rtdbRef, onValue, set } from "firebase/database";
import { collection, addDoc, doc, updateDoc, getDocs, getDoc, query, orderBy } from "firebase/firestore";

// Firestore collection helpers for dispenser-related records
const colName = "dispensador";

export async function getDispensadorRecords() {
  const q = query(collection(db, colName), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as any) }));
}

export async function createDispensadorRecord(payload: any) {
  const col = collection(db, colName);
  const res = await addDoc(col, payload as any);
  return res.id;
}

export async function updateDispensadorRecord(id: string, payload: any) {
  const ref = doc(db, colName, id);
  await updateDoc(ref, payload as any);
}

// Realtime Database: hardware state subscription
export function subscribeHardwareState(id: string, callback: (state: any) => void) {
  const ref = rtdbRef(rtdb, `hardware/${id}`);
  return onValue(ref, (snap) => {
    callback(snap.val());
  });
}

export async function setHardwareState(id: string, state: any) {
  const ref = rtdbRef(rtdb, `hardware/${id}`);
  await set(ref, state);
}
