import { act, renderHook } from '@testing-library/react';

import { ThemeProvider, useTheme } from '@/processes/app/providers/theme-provider';
import { THEME_STORAGE_KEY } from '@/shared/config/theme';

describe('theme preferences', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.className = '';
    delete document.documentElement.dataset.theme;
  });

  it.each(['light', 'dark'] as const)('restores the saved %s preference when the provider mounts', (theme) => {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);

    const { result } = renderHook(useTheme, { wrapper: ThemeProvider });

    expect(result.current.isReady).toBe(true);
    expect(result.current.theme).toBe(theme);
    expect(document.documentElement).toHaveClass(theme);
    expect(document.documentElement.dataset.theme).toBe(theme);
  });

  it('applies and persists an explicit theme selection', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    const { result } = renderHook(useTheme, { wrapper: ThemeProvider });

    await act(async () => result.current.setTheme('light'));

    expect(result.current.theme).toBe('light');
    expect(document.documentElement).toHaveClass('light');
    expect(document.documentElement).not.toHaveClass('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });

  it('persists successive toggles between light and dark', async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'light');
    const { result } = renderHook(useTheme, { wrapper: ThemeProvider });

    await act(async () => result.current.toggleTheme());
    expect(result.current.theme).toBe('dark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');

    await act(async () => result.current.toggleTheme());
    expect(result.current.theme).toBe('light');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
  });
});
