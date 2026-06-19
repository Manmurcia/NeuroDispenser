// src/contexts/AuthContext.tsx
// VERSIÓN COMPLETA — incluye soporte de "name" en el registro

import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { auth, db } from "../config/firebase";

export type UserRole = "caregiver" | "doctor" | null;

interface AuthContextType {
  role: UserRole;
  login: (role: UserRole) => void;
  logout: () => void;
  isAuthenticated: boolean;
  firebaseUser: User | null;
  userName: string | null;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, role: UserRole, name: string) => Promise<void>;
  authLoading: boolean;
  authError: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<UserRole>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, "users", user.uid));
          if (userDoc.exists()) {
            setRole(userDoc.data().role as UserRole);
            setUserName(userDoc.data().name ?? null);
          }
        } catch {
          const savedRole = localStorage.getItem("userRole") as UserRole;
          if (savedRole) setRole(savedRole);
        }
      } else {
        const savedRole = localStorage.getItem("userRole") as UserRole;
        if (savedRole) setRole(savedRole);
      }
      setAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const login = (userRole: UserRole) => {
    setRole(userRole);
    if (userRole) localStorage.setItem("userRole", userRole);
  };

  const logout = async () => {
    setRole(null);
    setUserName(null);
    localStorage.removeItem("userRole");
    if (firebaseUser) {
      try { await signOut(auth); } catch { /* ignorar */ }
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    setAuthError(null);
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      const userDoc = await getDoc(doc(db, "users", credential.user.uid));
      if (userDoc.exists()) {
        const userRole = userDoc.data().role as UserRole;
        setRole(userRole);
        setUserName(userDoc.data().name ?? null);
        if (userRole) localStorage.setItem("userRole", userRole);
      }
    } catch (err: any) {
      const msg = err.code === "auth/invalid-credential"
        ? "Correo o contraseña incorrectos"
        : err.code === "auth/user-not-found"
        ? "Usuario no encontrado"
        : "Error al iniciar sesión";
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  // ── Registro con nombre, email, contraseña y rol ───────────────────────────
  const registerWithEmail = async (email: string, password: string, userRole: UserRole, name: string) => {
    setAuthError(null);
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await setDoc(doc(db, "users", credential.user.uid), {
        name,
        email,
        role: userRole,
        createdAt: new Date().toISOString(),
      });
      setRole(userRole);
      setUserName(name);
      if (userRole) localStorage.setItem("userRole", userRole);
    } catch (err: any) {
      const msg = err.code === "auth/email-already-in-use"
        ? "El correo ya está registrado"
        : err.code === "auth/weak-password"
        ? "La contraseña debe tener al menos 6 caracteres"
        : err.code === "auth/invalid-email"
        ? "El correo no es válido"
        : "Error al registrar usuario";
      setAuthError(msg);
      throw new Error(msg);
    }
  };

  return (
    <AuthContext.Provider value={{
      role,
      login,
      logout,
      isAuthenticated: role !== null,
      firebaseUser,
      userName,
      loginWithEmail,
      registerWithEmail,
      authLoading,
      authError,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}
