import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { LoginForm } from '../../src/components/auth/LoginForm';
import { SignupForm } from '../../src/components/auth/SignupForm';
import { SESSION_KEY, USERS_KEY } from '../../src/lib/storage';
import type { User } from '../../src/types/auth';

describe('auth flow', () => {
  it('submits the signup form and creates a session', async () => {
    const user = userEvent.setup();
    render(<SignupForm />);

    await user.type(screen.getByTestId('auth-signup-email'), 'new@example.com');
    await user.type(screen.getByTestId('auth-signup-password'), 'secret123');
    await user.click(screen.getByTestId('auth-signup-submit'));

    const users = JSON.parse(window.localStorage.getItem(USERS_KEY) ?? '[]') as User[];
    const session = JSON.parse(window.localStorage.getItem(SESSION_KEY) ?? 'null');

    expect(users).toHaveLength(1);
    expect(users[0]).toMatchObject({ email: 'new@example.com', password: 'secret123' });
    expect(session).toMatchObject({ userId: users[0].id, email: 'new@example.com' });
  });

  it('shows an error for duplicate signup email', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      USERS_KEY,
      JSON.stringify([{ id: 'user-1', email: 'dupe@example.com', password: 'secret', createdAt: '2026-04-29' }])
    );
    render(<SignupForm />);

    await user.type(screen.getByTestId('auth-signup-email'), 'dupe@example.com');
    await user.type(screen.getByTestId('auth-signup-password'), 'secret');
    await user.click(screen.getByTestId('auth-signup-submit'));

    expect(screen.getByText('User already exists')).toBeInTheDocument();
  });

  it('submits the login form and stores the active session', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      USERS_KEY,
      JSON.stringify([{ id: 'user-1', email: 'login@example.com', password: 'secret', createdAt: '2026-04-29' }])
    );
    render(<LoginForm />);

    await user.type(screen.getByTestId('auth-login-email'), 'login@example.com');
    await user.type(screen.getByTestId('auth-login-password'), 'secret');
    await user.click(screen.getByTestId('auth-login-submit'));

    expect(JSON.parse(window.localStorage.getItem(SESSION_KEY) ?? 'null')).toEqual({
      userId: 'user-1',
      email: 'login@example.com'
    });
  });

  it('shows an error for invalid login credentials', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      USERS_KEY,
      JSON.stringify([{ id: 'user-1', email: 'login@example.com', password: 'secret', createdAt: '2026-04-29' }])
    );
    render(<LoginForm />);

    await user.type(screen.getByTestId('auth-login-email'), 'login@example.com');
    await user.type(screen.getByTestId('auth-login-password'), 'wrong');
    await user.click(screen.getByTestId('auth-login-submit'));

    expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
  });
});