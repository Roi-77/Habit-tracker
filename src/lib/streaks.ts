function toDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

function toCalendarDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function calculateCurrentStreak(completions: string[], today?: string): number {
  const currentDay = today ?? toCalendarDate(new Date());
  const completedDays = new Set([...new Set(completions)].sort());

  if (!completedDays.has(currentDay)) {
    return 0;
  }

  let streak = 0;
  const cursor = toDate(currentDay);

  while (completedDays.has(toCalendarDate(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}