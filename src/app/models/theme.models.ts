/**
 * The OS themes. A theme changes the selection colour and the wallpaper (named
 * after its file in public/assets/wallpapers); the colours live in CSS (`.theme-<id>` on the OS screen, see
 * features/os/os.component.scss and home.component.scss).
 */
export const THEMES = [
    { id: 'morning_dew', name: 'Morning dew' },
    { id: 'architecture', name: 'Architecture' },
    { id: 'droplets', name: 'Droplets' },
    { id: 'gold', name: 'Gold' },
    { id: 'lavender', name: 'Lavender' },
    { id: 'ocean', name: 'Ocean' },
    { id: 'savannah', name: 'Savannah' },
] as const;

export type ThemeId = typeof THEMES[number]['id'];

export const DEFAULT_THEME: ThemeId = 'morning_dew';

/** The theme's wallpaper (public/assets/wallpapers/<id>.jpg), relative to the page's base href. */
export function wallpaperUrl(id: ThemeId): string {
    return `url('assets/wallpapers/${id}.jpg')`;
}

export function isThemeId(value: unknown): value is ThemeId {
    return THEMES.some(theme => theme.id === value);
}
