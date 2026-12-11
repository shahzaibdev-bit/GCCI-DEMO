'use client';

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { createSeed, DATA_VERSION } from './seed';
import type { DemoState } from './types';
import { nowIso } from './format';

export type Role = 'Secretary General' | 'President' | 'Membership Officer' | 'Accounts Officer' | 'Services Officer' | 'Record Room';
export const ROLES: { role: Role; name: string; initials: string }[] = [
  { role: 'Secretary General', name: 'Shahid Mehmood', initials: 'SM' },
  { role: 'President', name: 'Haroon Rasheed Butt', initials: 'HB' },
  { role: 'Membership Officer', name: 'Ahmed Raza', initials: 'AR' },
  { role: 'Accounts Officer', name: 'Nabeel Akram', initials: 'NA' },
  { role: 'Services Officer', name: 'Umer Farooq', initials: 'UF' },
  { role: 'Record Room', name: 'Rashid Mehmood', initials: 'RM' },
];

export interface Toast { id: number; title: string; detail?: string; tone: 'good' | 'info' | 'warning' | 'critical' }

interface Ctx {
  state: DemoState;
  update: (fn: (draft: DemoState) => void) => void;
  role: Role;
  user: (typeof ROLES)[number];
  setRole: (role: Role) => void;
  toast: (title: string, detail?: string, tone?: Toast['tone']) => void;
  toasts: Toast[];
  dismiss: (id: number) => void;
  log: (action: string, record: string, detail?: string, sensitive?: boolean) => void;
  reset: () => void;
  ready: boolean;
}

const DemoContext = createContext<Ctx | null>(null);
const KEY = 'gcci-erp-demo';

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(() => createSeed());
  const [role, setRoleState] = useState<Role>('Secretary General');
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [ready, setReady] = useState(false);
  const seq = useRef(1);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { state: DemoState; role: Role };
        if (parsed.state?.version === DATA_VERSION) { setState(parsed.state); setRoleState(parsed.role ?? 'Secretary General'); }
      }
    } catch { /* ignore corrupt cache */ }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => localStorage.setItem(KEY, JSON.stringify({ state, role })), 250);
    return () => clearTimeout(t);
  }, [state, role, ready]);

  const update = useCallback((fn: (draft: DemoState) => void) => {
    setState((prev) => {
      const draft = structuredClone(prev);
      fn(draft);
      return draft;
    });
  }, []);

  const toast = useCallback((title: string, detail?: string, tone: Toast['tone'] = 'good') => {
    const id = seq.current++;
    setToasts((t) => [...t.slice(-3), { id, title, detail, tone }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4200);
  }, []);

  const user = ROLES.find((r) => r.role === role) ?? ROLES[0];

  const log = useCallback((action: string, record: string, detail = '—', sensitive = false) => {
    setState((prev) => ({
      ...prev,
      audit: [{ id: `au-${Date.now()}`, at: nowIso(), user: `${user.name} (${role})`, action, record, detail, ip: '192.168.10.24', sensitive }, ...prev.audit],
    }));
  }, [user.name, role]);

  const setRole = useCallback((next: Role) => {
    setRoleState(next);
    toast(`Signed in as ${next}`, 'Menus and approvals now follow this role', 'info');
  }, [toast]);

  const reset = useCallback(() => {
    localStorage.removeItem(KEY);
    setState(createSeed());
    toast('Demo data reset', 'All records restored to the starting dataset', 'info');
  }, [toast]);

  const value = useMemo(() => ({ state, update, role, user, setRole, toast, toasts, dismiss: (id: number) => setToasts((t) => t.filter((x) => x.id !== id)), log, reset, ready }), [state, update, role, user, setRole, toast, toasts, log, reset, ready]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo outside provider');
  return ctx;
}

export function useMember(id: string | undefined) {
  const { state } = useDemo();
  return state.members.find((m) => m.id === id);
}
