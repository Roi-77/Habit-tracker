import { describe, expect, it } from 'vitest';
import { toggleHabitCompletion } from '../../src/lib/habits';
import type { Habit } from '../../src/types/habit';

const habit: Habit = {
  id: 'habit-1',
  userId: 'user-1',
  name: 'Drink Water',
  description: '',
  frequency: 'daily',
  createdAt: '2026-04-29T00:00:00.000Z',
  completions: ['2026-04-28']
};

describe('toggleHabitCompletion', () => {
  it('adds a completion date when the date is not present', () => {
    expect(toggleHabitCompletion(habit, '2026-04-29').completions).toContain('2026-04-29');
  });

  it('removes a completion date when the date already exists', () => {
    expect(toggleHabitCompletion(habit, '2026-04-28').completions).not.toContain('2026-04-28');
  });

  it('does not mutate the original habit object', () => {
    const original = { ...habit, completions: [...habit.completions] };

    toggleHabitCompletion(habit, '2026-04-29');

    expect(habit).toEqual(original);
  });

  it('does not return duplicate completion dates', () => {
    const result = toggleHabitCompletion({ ...habit, completions: ['2026-04-28', '2026-04-28'] }, '2026-04-29');

    expect(result.completions).toEqual(['2026-04-28', '2026-04-29']);
  });
});