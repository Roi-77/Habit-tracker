import Link from 'next/link';
import { SignupForm } from '@/components/auth/SignupForm';

export default function SignupPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 px-4 py-8">
      <section className="w-full max-w-sm rounded-md border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-950">Sign up</h1>
        <p className="mt-1 text-sm text-slate-600">Create a local account on this device.</p>
        <div className="mt-6">
          <SignupForm />
        </div>
        <p className="mt-5 text-sm text-slate-600">
          Already have an account?{' '}
          <Link className="font-semibold text-emerald-800 underline" href="/login">
            Log in
          </Link>
        </p>
      </section>
    </main>
  );
}