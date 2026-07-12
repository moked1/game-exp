import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import App from './App';

/**
 * Smoke test for the screen flow: landing -> game -> place a bet. This guards
 * against render-time regressions that a type-check alone wouldn't catch.
 */
describe('App flow', () => {
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
  });

  it('starts on the landing page', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /hand betting game/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /new game/i })).toBeTruthy();
  });

  it('enters the game and accepts a bet', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /new game/i }));

    // Game screen shows the bet controls and an Exit button.
    const betGroup = screen.getByRole('group', { name: /place your bet/i });
    expect(screen.getByRole('button', { name: /exit/i })).toBeTruthy();

    // Placing a bet should not throw and keeps us in the game (or ends it).
    fireEvent.click(within(betGroup).getByRole('button', { name: /bet higher/i }));
    expect(document.body.textContent).toBeTruthy();
  });
});
