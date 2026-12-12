/**
 * The OS themes. A theme changes the selection colour and the wallpaper; the
 * styling itself lives in CSS (`.theme-<id>` on the OS screen, see
 * features/os/os.component.scss and home.component.scss).
 */
export const THEMES = [
    { id: 'default', name: 'Default' },
    { id: 'lavender', name: 'Lavender' },
] as const;

export type ThemeId = typeof THEMES[number]['id'];

export const DEFAULT_THEME: ThemeId = 'default';

export function isThemeId(value: unknown): value is ThemeId {
    return THEMES.some(theme => theme.id === value);
}
