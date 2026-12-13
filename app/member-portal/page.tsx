'use client';

import React, { Suspense, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Toaster } from '@/components/ui';
import { useDemo } from '@/lib/store';
import { pickDemoMember } from '@/lib/portal';
import { AuthScreen, findAccount } from '@/components/portal/auth';
import { AccountHome } from '@/components/portal/guest';
import { PortalShell, type Page } from '@/components/portal/shell';
import { HomePage, MembershipPage } from '@/components/portal/home';
import { PaymentsPage, ServicesPage } from '@/components/portal/money';
import { DirectoryPage, EventsPage, OpportunitiesPage } from '@/components/portal/engage';
import { AssistantPage, HelpPage, InboxPage, SettingsPage } from '@/components/portal/assist';

const KEY = 'gcci-portal-session';

function Pages({ page }: { page: Page }) {
  switch (page) {
    case 'membership': return <MembershipPage />;
    case 'payments': return <PaymentsPage />;
    case 'services': return <ServicesPage />;
    case 'opportunities': return <OpportunitiesPage />;
    case 'events': return <EventsPage />;
    case 'directory': return <DirectoryPage />;
    case 'assistant': return <AssistantPage />;
    case 'inbox': return <InboxPage />;
    case 'help': return <HelpPage />;
    case 'settings': return <SettingsPage />;
    default: return <HomePage />;
  }
}

function Portal() {
  const { state, ready } = useDemo();
  const params = useSearchParams();
  const demo = useMemo(() => pickDemoMember(state), [state]);
  // A session is either a member (id) or a portal account that has not joined yet (email).
  const [session, setSession] = useState<{ id?: string; email?: string; how: string } | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try { const s = sessionStorage.getItem(KEY); if (s) setSession(JSON.parse(s)); } catch { /* ignore */ }
    setLoaded(true);
  }, []);

  if (!ready || !loaded) return null;
  const save = (s: typeof session) => { if (s) sessionStorage.setItem(KEY, JSON.stringify(s)); setSession(s); };
  const logout = () => { sessionStorage.removeItem(KEY); setSession(null); history.replaceState(null, '', '/member-portal'); };
  const account = session?.email ? findAccount(session.email) : undefined;
  // An approved application turns the account into a member: email sign-in then opens the full portal.
  const approved = account?.memberId ? state.members.find((m) => m.id === account.memberId && m.status !== 'Applied') : undefined;
  const member = session?.id ? state.members.find((m) => m.id === session.id) : approved;

  if (member) return <PortalShell memberId={member.id} signedInWith={session!.how} onSignOut={logout}>{(p) => <Pages page={p} />}</PortalShell>;
  if (account) {
    return <AccountHome key={account.email} account={account} demo={demo} onSignOut={logout}
      onOpenMember={(id) => save({ id, how: session!.how })} />;
  }
  return <AuthScreen demo={demo} startJoin={params.get('join') === '1'} onLogin={(how) => save({ id: demo.id, how })}
    onAccount={(email, how) => { save({ email, how }); history.replaceState(null, '', '/member-portal'); }} />;
}

export default function PortalPage() {
  return (
    <>
      <Suspense fallback={null}><Portal /></Suspense>
      <Toaster />
    </>
  );
}
