'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createId, getUsers, saveSession, saveUsers } from '@/lib/storage';
import type { User } from '@/types/auth';

export function SignupForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      setError('Email and password are required');
      return;
    }

    const users = getUsers();
    if (users.some((user) => user.email === normalizedEmail)) {
      setError('User already exists');
      return;
    }

    const user: User = {
      id: createId('user'),
      email: normalizedEmail,
      password,
      createdAt: new Date().toISOString()
    };

    saveUsers([...users, user]);
    saveSession({ userId: user.id, email: user.email });
    router.push('/dashboard');
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" aria-label="Sign up form">
      <div>
        <label htmlFor="signup-email" className="block text-sm font-medium text-slate-800">
          Email
        </label>
        <input
          id="signup-email"
          data-testid="auth-signup-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200"
        />
      </div>
      <div>
        <label htmlFor="signup-password" className="block text-sm font-medium text-slate-800">
          Password
        </label>
        <input
          id="signup-password"
          data-testid="auth-signup-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200"
        />
      </div>
      {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}
      <button
        data-testid="auth-signup-submit"
        type="submit"
        className="w-full rounded-md bg-emerald-700 px-4 py-2 font-semibold text-white outline-none hover:bg-emerald-800 focus:ring-2 focus:ring-emerald-300"
      >
        Sign up
      </button>
    </form>
  );
}