'use client';

import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import type { ClubData } from './types';

type ToastItem = { id: number; message: string; kind?: 'ok' | 'error' };

type AppContextValue = {
  data: ClubData | null;
  setData: (data: ClubData) => void;
  refresh: () => Promise<void>;
  mutate: (url: string, body?: unknown, method?: string) => Promise<{ ok: boolean; error?: string; json?: unknown }>;
  toast: (message: string, kind?: 'ok' | 'error') => void;
  modal: (content: ReactNode) => void;
  closeModal: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children, initialData = null }: { children: ReactNode; initialData?: ClubData | null }) {
  const [data, setData] = useState<ClubData | null>(initialData);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [modalContent, setModalContent] = useState<ReactNode>(null);

  const toast = useCallback((message: string, kind: 'ok' | 'error' = 'ok') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, kind }]);
    window.setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3200);
  }, []);

  const refresh = useCallback(async () => {
    const res = await fetch('/api/data', { cache: 'no-store' });
    if (res.ok) setData(await res.json());
  }, []);

  const mutate = useCallback(async (url: string, body?: unknown, method = 'POST') => {
    const res = await fetch(url, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    let json: Record<string, unknown> = {};
    try { json = await res.json(); } catch { json = {}; }
    if (res.ok) await refresh();
    else toast(String(json.error || 'Erreur.'), 'error');
    return { ok: res.ok, error: json.error ? String(json.error) : undefined, json };
  }, [refresh, toast]);

  const modal = useCallback((content: ReactNode) => setModalContent(content), []);
  const closeModal = useCallback(() => setModalContent(null), []);

  return (
    <AppContext.Provider value={{ data, setData, refresh, mutate, toast, modal, closeModal }}>
      {children}
      {modalContent !== null && (
        <div className="modal" onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
          <div className="modal-box">{modalContent}</div>
        </div>
      )}
      {toasts.map((t) => (
        <div className="toast" key={t.id} style={t.kind === 'error' ? { background: 'var(--red)' } : undefined}>{t.message}</div>
      ))}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
