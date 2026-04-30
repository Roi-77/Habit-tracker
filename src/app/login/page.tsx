import Link from 'next/link';
import { LoginForm } from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <section className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Log in</h1>
        <p className="mt-1 text-sm text-slate-600">Continue tracking your daily habits.</p>
        <div className="mt-6">
          <LoginForm />
        </div>
        <p className="mt-5 text-sm text-slate-600">
          Need an account?{' '}
          <Link className="font-semibold text-emerald-800 underline" href="/signup">
            Sign up
          </Link>
        </p>
      </section>
    </main>
  );
}