'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { HabitDashboard } from '@/components/dashboard/HabitDashboard';
import { getHabits, getSession, getUsers } from '@/lib/storage';
import type { Session } from '@/types/auth';
import type { Habit } from '@/types/habit';

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const activeSession = getSession();
    const validSession = activeSession
      ? getUsers().some((user) => user.id === activeSession.userId && user.email === activeSession.email)
      : false;

    if (!activeSession || !validSession) {
      router.replace('/login');
      return;
    }

    setSession(activeSession);
    setHabits(getHabits());
    setReady(true);
  }, [router]);

  if (!ready || !session) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <p className="font-semibold text-slate-700">Loading...</p>
      </main>
    );
  }

  return <HabitDashboard initialSession={session} initialHabits={habits} />;
}