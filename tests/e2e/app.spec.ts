import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';

const users = [
  { id: 'user-1', email: 'one@example.com', password: 'secret123', createdAt: '2026-04-29T00:00:00.000Z' },
  { id: 'user-2', email: 'two@example.com', password: 'secret123', createdAt: '2026-04-29T00:00:00.000Z' }
];

const habits = [
  {
    id: 'habit-1',
    userId: 'user-1',
    name: 'Drink Water',
    description: 'Eight cups',
    frequency: 'daily',
    createdAt: '2026-04-29T00:00:00.000Z',
    completions: []
  },
  {
    id: 'habit-2',
    userId: 'user-2',
    name: 'Read Books',
    description: 'Ten pages',
    frequency: 'daily',
    createdAt: '2026-04-29T00:00:00.000Z',
    completions: []
  }
];

async function seedStorage(page: Page, session = users[0]) {
  await page.addInitScript(
    ({ storedUsers, storedHabits, activeSession }) => {
      if (!window.localStorage.getItem('habit-tracker-users')) {
        window.localStorage.setItem('habit-tracker-users', JSON.stringify(storedUsers));
      }

      if (!window.localStorage.getItem('habit-tracker-habits')) {
        window.localStorage.setItem('habit-tracker-habits', JSON.stringify(storedHabits));
      }

      if (!window.localStorage.getItem('habit-tracker-session')) {
        window.localStorage.setItem(
          'habit-tracker-session',
          JSON.stringify({ userId: activeSession.id, email: activeSession.email })
        );
      }
    },
    { storedUsers: users, storedHabits: habits, activeSession: session }
  );
}

test.describe('Habit Tracker app', () => {
  test('shows the splash screen and redirects unauthenticated users to /login', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByTestId('splash-screen')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/, { timeout: 15000 });
  });

  test('redirects authenticated users from / to /dashboard', async ({ page }) => {
    await seedStorage(page);
    await page.goto('/');

    await expect(page.getByTestId('splash-screen')).toBeVisible();
    await expect(page).toHaveURL(/\/dashboard$/);
  });

  test('prevents unauthenticated access to /dashboard', async ({ page }) => {
    await page.goto('/dashboard');

    await expect(page).toHaveURL(/\/login$/, { timeout: 15000 });
  });

  test('signs up a new user and lands on the dashboard', async ({ page }) => {
    await page.goto('/signup');

    await page.getByTestId('auth-signup-email').fill('fresh@example.com');
    await page.getByTestId('auth-signup-password').fill('secret123');
    await page.getByTestId('auth-signup-submit').click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByTestId('dashboard-page')).toBeVisible();
  });

  test("logs in an existing user and loads only that user's habits", async ({ page }) => {
    await page.addInitScript(
      ({ storedUsers, storedHabits }) => {
        window.localStorage.setItem('habit-tracker-users', JSON.stringify(storedUsers));
        window.localStorage.setItem('habit-tracker-habits', JSON.stringify(storedHabits));
      },
      { storedUsers: users, storedHabits: habits }
    );
    await page.goto('/login');

    await page.getByTestId('auth-login-email').fill('one@example.com');
    await page.getByTestId('auth-login-password').fill('secret123');
    await page.getByTestId('auth-login-submit').click();

    await expect(page.getByTestId('habit-card-drink-water')).toBeVisible();
    await expect(page.getByTestId('habit-card-read-books')).toHaveCount(0);
  });

  test('creates a habit from the dashboard', async ({ page }) => {
    await seedStorage(page);
    await page.goto('/dashboard');

    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Morning Walk');
    await page.getByTestId('habit-description-input').fill('Twenty minutes');
    await page.getByTestId('habit-save-button').click();

    await expect(page.getByTestId('habit-card-morning-walk')).toBeVisible();
  });

  test('completes a habit for today and updates the streak', async ({ page }) => {
    await seedStorage(page);
    await page.goto('/dashboard');

    await page.getByTestId('habit-complete-drink-water').click();

    await expect(page.getByTestId('habit-streak-drink-water')).toContainText('Current streak: 1');
  });

  test('persists session and habits after page reload', async ({ page }) => {
    await seedStorage(page);
    await page.goto('/dashboard');

    await page.getByTestId('create-habit-button').click();
    await page.getByTestId('habit-name-input').fill('Journal');
    await page.getByTestId('habit-save-button').click();
    await expect(page.getByTestId('habit-card-journal')).toBeVisible();

    await page.reload();

    await expect(page.getByTestId('dashboard-page')).toBeVisible();
    await expect(page.getByTestId('habit-card-journal')).toBeVisible();
  });

  test('logs out and redirects to /login', async ({ page }) => {
    await seedStorage(page);
    await page.goto('/dashboard');

    await page.getByTestId('auth-logout-button').click();

    await expect(page).toHaveURL(/\/login$/, { timeout: 15000 });
  });

  test('loads the cached app shell when offline after the app has been loaded once', async ({ page, context }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.waitForFunction(() => navigator.serviceWorker.ready);

    await context.setOffline(true);
    await page.goto('/login');

    await expect(page.getByRole('heading', { name: 'Log in' })).toBeVisible();
    await context.setOffline(false);
  });
});