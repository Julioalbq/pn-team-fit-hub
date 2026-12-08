import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeProvider, ThemeToggle } from './theme';

beforeEach(() => { localStorage.clear(); document.documentElement.className = 'dark'; });
afterEach(cleanup);
describe('PN TEAM theme preference', () => {
  it('defaults to dark and toggles between light and dark', () => {
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Ativar tema claro' }));
    expect(document.documentElement.classList.contains('light')).toBe(true);
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    fireEvent.click(screen.getByRole('button', { name: 'Ativar tema escuro' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem('pn-team-theme')).toBe('dark');
  });
  it('restores the saved light theme after reopening', async () => {
    localStorage.setItem('pn-team-theme', 'light');
    render(<ThemeProvider><ThemeToggle /></ThemeProvider>);
    await waitFor(() => expect(document.documentElement.classList.contains('light')).toBe(true));
    expect(localStorage.getItem('pn-team-theme')).toBe('light');
  });
});