import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { HabitDashboard } from '../../src/components/dashboard/HabitDashboard';
import { HABITS_KEY } from '../../src/lib/storage';
import type { Habit } from '../../src/types/habit';

const session = { userId: 'user-1', email: 'user@example.com' };

const baseHabit: Habit = {
  id: 'habit-1',
  userId: 'user-1',
  name: 'Drink Water',
  description: 'Eight cups',
  frequency: 'daily',
  createdAt: '2026-04-29T00:00:00.000Z',
  completions: []
};

function renderDashboard(initialHabits: Habit[] = []) {
  render(<HabitDashboard initialSession={session} initialHabits={initialHabits} />);
}

describe('habit form', () => {
  it('shows a validation error when habit name is empty', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(screen.getByTestId('create-habit-button'));
    await user.click(screen.getByTestId('habit-save-button'));

    expect(screen.getByText('Habit name is required')).toBeInTheDocument();
  });

  it('creates a new habit and renders it in the list', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await user.click(screen.getByTestId('create-habit-button'));
    await user.type(screen.getByTestId('habit-name-input'), 'Drink Water');
    await user.type(screen.getByTestId('habit-description-input'), 'Eight cups');
    await user.click(screen.getByTestId('habit-save-button'));

    expect(screen.getByTestId('habit-card-drink-water')).toBeInTheDocument();
    expect(screen.queryByTestId('empty-state')).not.toBeInTheDocument();
  });

  it('edits an existing habit and preserves immutable fields', async () => {
    const user = userEvent.setup();
    renderDashboard([baseHabit]);

    await user.click(screen.getByTestId('habit-edit-drink-water'));
    await user.clear(screen.getByTestId('habit-name-input'));
    await user.type(screen.getByTestId('habit-name-input'), 'Read Books');
    await user.clear(screen.getByTestId('habit-description-input'));
    await user.type(screen.getByTestId('habit-description-input'), 'Ten pages');
    await user.click(screen.getByTestId('habit-save-button'));

    const stored = JSON.parse(window.localStorage.getItem(HABITS_KEY) ?? '[]') as Habit[];
    expect(screen.getByTestId('habit-card-read-books')).toBeInTheDocument();
    expect(stored[0]).toMatchObject({
      id: baseHabit.id,
      userId: baseHabit.userId,
      createdAt: baseHabit.createdAt,
      completions: baseHabit.completions,
      name: 'Read Books',
      description: 'Ten pages',
      frequency: 'daily'
    });
  });

  it('deletes a habit only after explicit confirmation', async () => {
    const user = userEvent.setup();
    renderDashboard([baseHabit]);

    await user.click(screen.getByTestId('habit-delete-drink-water'));
    expect(screen.getByTestId('habit-card-drink-water')).toBeInTheDocument();

    await user.click(screen.getByTestId('confirm-delete-button'));
    expect(screen.queryByTestId('habit-card-drink-water')).not.toBeInTheDocument();
  });

  it('toggles completion and updates the streak display', async () => {
    const user = userEvent.setup();
    renderDashboard([baseHabit]);
    const card = screen.getByTestId('habit-card-drink-water');

    expect(within(card).getByTestId('habit-streak-drink-water')).toHaveTextContent('Current streak: 0');
    await user.click(within(card).getByTestId('habit-complete-drink-water'));

    expect(screen.getByTestId('habit-streak-drink-water')).toHaveTextContent('Current streak: 1');
  });
});