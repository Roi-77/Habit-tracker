'use client';

import { FormEvent, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getTodayDate } from '@/lib/dates';
import { toggleHabitCompletion } from '@/lib/habits';
import { getHabitSlug } from '@/lib/slug';
import { calculateCurrentStreak } from '@/lib/streaks';
import { clearSession, createId, saveHabits } from '@/lib/storage';
import { validateHabitName } from '@/lib/validators';
import type { Session } from '@/types/auth';
import type { Habit } from '@/types/habit';

type HabitDashboardProps = {
  initialSession: Session;
  initialHabits: Habit[];
};

type HabitFormState = {
  name: string;
  description: string;
};

const emptyForm: HabitFormState = {
  name: '',
  description: ''
};

export function HabitDashboard({ initialSession, initialHabits }: HabitDashboardProps) {
  const router = useRouter();
  const [habits, setHabits] = useState<Habit[]>(initialHabits);
  const [formVisible, setFormVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<HabitFormState>(emptyForm);
  const [error, setError] = useState('');
  const today = getTodayDate();

  const userHabits = useMemo(
    () => habits.filter((habit) => habit.userId === initialSession.userId),
    [habits, initialSession.userId]
  );

  function persist(nextHabits: Habit[]) {
    setHabits(nextHabits);
    saveHabits(nextHabits);
  }

  function openCreateForm() {
    setEditingId(null);
    setForm(emptyForm);
    setError('');
    setFormVisible(true);
  }

  function openEditForm(habit: Habit) {
    setEditingId(habit.id);
    setForm({ name: habit.name, description: habit.description });
    setError('');
    setFormVisible(true);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateHabitName(form.name);

    if (!validation.valid) {
      setError(validation.error ?? 'Habit name is required');
      return;
    }

    if (editingId) {
      persist(
        habits.map((habit) =>
          habit.id === editingId
            ? {
                ...habit,
                name: validation.value,
                description: form.description.trim(),
                frequency: 'daily'
              }
            : habit
        )
      );
    } else {
      const habit: Habit = {
        id: createId('habit'),
        userId: initialSession.userId,
        name: validation.value,
        description: form.description.trim(),
        frequency: 'daily',
        createdAt: new Date().toISOString(),
        completions: []
      };
      persist([...habits, habit]);
    }

    setForm(emptyForm);
    setEditingId(null);
    setFormVisible(false);
    setError('');
  }

  function handleToggle(habit: Habit) {
    persist(habits.map((candidate) => (candidate.id === habit.id ? toggleHabitCompletion(habit, today) : candidate)));
  }

  function handleDelete(id: string) {
    persist(habits.filter((habit) => habit.id !== id));
    setPendingDeleteId(null);
  }

  function handleLogout() {
    clearSession();
    router.push('/login');
  }

  return (
    <main data-testid="dashboard-page" className="min-h-screen bg-slate-50 px-4 py-5 text-slate-950 sm:px-6">
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-5">
        <header className="flex flex-col gap-4 rounded-md border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-slate-600">{initialSession.email}</p>
            <h1 className="text-2xl font-bold">Habit Tracker</h1>
          </div>
          <button
            data-testid="auth-logout-button"
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-slate-300 px-4 py-2 font-semibold outline-none hover:bg-slate-100 focus:ring-2 focus:ring-emerald-300"
          >
            Log out
          </button>
        </header>

        <section className="rounded-md border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Today</h2>
            <button
              data-testid="create-habit-button"
              type="button"
              onClick={openCreateForm}
              className="rounded-md bg-emerald-700 px-4 py-2 text-sm font-semibold text-white outline-none hover:bg-emerald-800 focus:ring-2 focus:ring-emerald-300"
            >
              New habit
            </button>
          </div>

          {formVisible ? (
            <form data-testid="habit-form" onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label htmlFor="habit-name" className="block text-sm font-medium">
                  Habit name
                </label>
                <input
                  id="habit-name"
                  data-testid="habit-name-input"
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200"
                />
              </div>
              <div>
                <label htmlFor="habit-description" className="block text-sm font-medium">
                  Description
                </label>
                <textarea
                  id="habit-description"
                  data-testid="habit-description-input"
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  className="mt-2 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-200"
                />
              </div>
              <div>
                <label htmlFor="habit-frequency" className="block text-sm font-medium">
                  Frequency
                </label>
                <select
                  id="habit-frequency"
                  data-testid="habit-frequency-select"
                  value="daily"
                  disabled
                  className="mt-2 w-full rounded-md border border-slate-300 bg-slate-100 px-3 py-2"
                >
                  <option value="daily">Daily</option>
                </select>
              </div>
              {error ? <p className="text-sm font-medium text-red-700">{error}</p> : null}
              <button
                data-testid="habit-save-button"
                type="submit"
                className="rounded-md bg-emerald-700 px-4 py-2 font-semibold text-white outline-none hover:bg-emerald-800 focus:ring-2 focus:ring-emerald-300"
              >
                Save habit
              </button>
            </form>
          ) : null}
        </section>

        {userHabits.length === 0 ? (
          <section data-testid="empty-state" className="rounded-md border border-dashed border-slate-300 bg-white p-6 text-center text-slate-600">
            No habits yet.
          </section>
        ) : (
          <section className="space-y-3" aria-label="Habit list">
            {userHabits.map((habit) => {
              const slug = getHabitSlug(habit.name);
              const completed = habit.completions.includes(today);
              const streak = calculateCurrentStreak(habit.completions, today);

              return (
                <article
                  key={habit.id}
                  data-testid={`habit-card-${slug}`}
                  className={`rounded-md border p-4 shadow-sm ${
                    completed ? 'border-emerald-300 bg-emerald-50' : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">{habit.name}</h3>
                      {habit.description ? <p className="text-sm text-slate-600">{habit.description}</p> : null}
                      <p data-testid={`habit-streak-${slug}`} className="mt-2 text-sm font-semibold text-emerald-800">
                        Current streak: {streak}
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        data-testid={`habit-complete-${slug}`}
                        type="button"
                        onClick={() => handleToggle(habit)}
                        className="rounded-md border border-emerald-700 px-3 py-2 text-sm font-semibold text-emerald-800 outline-none hover:bg-emerald-100 focus:ring-2 focus:ring-emerald-300"
                      >
                        {completed ? 'Unmark' : 'Complete'}
                      </button>
                      <button
                        data-testid={`habit-edit-${slug}`}
                        type="button"
                        onClick={() => openEditForm(habit)}
                        className="rounded-md border border-slate-300 px-3 py-2 text-sm font-semibold outline-none hover:bg-slate-100 focus:ring-2 focus:ring-emerald-300"
                      >
                        Edit
                      </button>
                      <button
                        data-testid={`habit-delete-${slug}`}
                        type="button"
                        onClick={() => setPendingDeleteId(habit.id)}
                        className="rounded-md border border-red-300 px-3 py-2 text-sm font-semibold text-red-700 outline-none hover:bg-red-50 focus:ring-2 focus:ring-red-200"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                  {pendingDeleteId === habit.id ? (
                    <div className="mt-3 rounded-md bg-red-50 p-3">
                      <p className="text-sm text-red-900">Delete this habit?</p>
                      <button
                        data-testid="confirm-delete-button"
                        type="button"
                        onClick={() => handleDelete(habit.id)}
                        className="mt-2 rounded-md bg-red-700 px-3 py-2 text-sm font-semibold text-white outline-none hover:bg-red-800 focus:ring-2 focus:ring-red-200"
                      >
                        Confirm delete
                      </button>
                    </div>
                  ) : null}
                </article>
              );
            })}
          </section>
        )}
      </section>
    </main>
  );
}