import { describe, expect, it } from 'vitest';
import { validateHabitName } from '../../src/lib/validators';

describe('validateHabitName', () => {
  it('returns an error when habit name is empty', () => {
    expect(validateHabitName('   ')).toEqual({
      valid: false,
      value: '',
      error: 'Habit name is required'
    });
  });

  it('returns an error when habit name exceeds 60 characters', () => {
    const result = validateHabitName('a'.repeat(61));

    expect(result.valid).toBe(false);
    expect(result.error).toBe('Habit name must be 60 characters or fewer');
  });

  it('returns a trimmed value when habit name is valid', () => {
    expect(validateHabitName('  Stretch  ')).toEqual({
      valid: true,
      value: 'Stretch',
      error: null
    });
  });
});