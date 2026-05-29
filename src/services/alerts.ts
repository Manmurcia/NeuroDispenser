import { db } from "../config/firebase";
import {
  collection, query, where, orderBy,
  onSnapshot, getDocs, doc, updateDoc, addDoc,
} from "firebase/firestore";

export type Alert = {
  id: string;
  type?: string;
  title?: string;
  message?: string;
  patientName?: string;
  medicationName?: string;
  priority: string;
  dismissed: boolean;
  createdAt: any;
};

function normalizeDate(val: any): string {
  if (!val) return new Date().toISOString();
  if (typeof val.toDate === "function") return val.toDate().toISOString();
  if (typeof val === "string") return val;
  return new Date().toISOString();
}

export function subscribeToActiveAlerts(callback: (alerts: Alert[]) => void) {
  const q = query(
    collection(db, "alerts"),
    where("dismissed", "==", false),
    orderBy("createdAt", "desc")
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const data = snapshot.docs.map((d) => ({
        id: d.id,
        ...(d.data() as any),
        createdAt: normalizeDate(d.data().createdAt),
      }));
      callback(data as Alert[]);
    },
    (error) => {
      console.error("Error alertas — puede necesitar índice:", error);
      // Fallback sin índice compuesto
      getDocs(collection(db, "alerts")).then((snap) => {
        const data = snap.docs
          .map((d) => ({
            id: d.id,
            ...(d.data() as any),
            createdAt: normalizeDate(d.data().createdAt),
          }))
          .filter((a: any) => !a.dismissed)
          .sort((a: any, b: any) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        callback(data as Alert[]);
      });
    }
  );
}

export async function fetchAlerts() {
  const snap = await getDocs(query(collection(db, "alerts"), orderBy("createdAt", "desc")));
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as any),
    createdAt: normalizeDate(d.data().createdAt),
  }));
}

export async function dismissAlert(id: string) {
  await updateDoc(doc(db, "alerts", id), { dismissed: true });
}

export async function createAlert(alert: Omit<Alert, "id">) {
  const res = await addDoc(collection(db, "alerts"), { ...alert, dismissed: false });
  return res.id;
}