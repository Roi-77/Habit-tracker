'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUsers, saveSession } from '@/lib/storage';

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    const user = getUsers().find(
      (candidate) => candidate.email === normalizedEmail && candidate.password === password
    );

    if (!user) {
      setError('Invalid email or password');
      return;
    }

    saveSession({ userId: user.id, email: user.email });
    router.push('/dashboard');
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5" aria-label="Login form">
      <div>
        <label htmlFor="login-email" className="block text-sm font-medium text-slate-800">
          Email
        </label>
        <input
          id="login-email"
          data-testid="auth-login-email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200"
        />
      </div>
      <div>
        <label htmlFor="login-password" className="block text-sm font-medium text-slate-800">
          Password
        </label>
        <input
          id="login-password"
          data-testid="auth-login-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200"
        />
      </div>
      {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}
      <button
        data-testid="auth-login-submit"
        type="submit"
        className="w-full rounded-md bg-emerald-700 px-4 py-2 font-semibold text-white outline-none hover:bg-emerald-800 focus:ring-2 focus:ring-emerald-300"
      >
        Log in
      </button>
    </form>
  );
}