'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { ROLES, type RoleKey } from './data';

type ToastItem = { id: number; message: string };

type AppContextValue = {
  role: RoleKey;
  setRole: (role: RoleKey) => void;
  toast: (message: string) => void;
  modal: (content: ReactNode) => void;
  closeModal: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [role, setRoleState] = useState<RoleKey>('membre');
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [modalContent, setModalContent] = useState<ReactNode>(null);

  useEffect(() => {
    const saved = window.localStorage.getItem('epifoot-role');
    if (saved && saved in ROLES) setRoleState(saved as RoleKey);
  }, []);

  const setRole = useCallback((next: RoleKey) => {
    setRoleState(next);
    window.localStorage.setItem('epifoot-role', next);
  }, []);

  const toast = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 2600);
  }, []);

  const modal = useCallback((content: ReactNode) => setModalContent(content), []);
  const closeModal = useCallback(() => setModalContent(null), []);

  return (
    <AppContext.Provider value={{ role, setRole, toast, modal, closeModal }}>
      {children}
      {modalContent !== null && (
        <div className="modal" onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
          <div className="modal-box">{modalContent}</div>
        </div>
      )}
      {toasts.map((t) => <div className="toast" key={t.id}>{t.message}</div>)}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
