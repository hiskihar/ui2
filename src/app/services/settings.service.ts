import { Injectable, PLATFORM_ID, effect, inject, signal } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { DEFAULT_THEME, ThemeId, isThemeId } from '../models/theme.models';

const STORAGE_KEY = 'dumbphone.settings';

interface StoredSettings {
    darkMode: boolean;
    theme: ThemeId;
    backlight: boolean;
}

/**
 * The phone's user settings. They're remembered between visits.
 */
@Injectable({
    providedIn: 'root'
})
export class SettingsService {
    private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    private readonly _darkMode = signal(this.load().darkMode);
    readonly darkMode = this._darkMode.asReadonly();

    private readonly _theme = signal<ThemeId>(this.load().theme);
    readonly theme = this._theme.asReadonly();

    /** Whether the keys light up when pressed. */
    private readonly _backlight = signal(this.load().backlight);
    readonly backlight = this._backlight.asReadonly();

    constructor() {
        effect(() => this.save({ darkMode: this._darkMode(), theme: this._theme(), backlight: this._backlight() }));
    }

    toggleBacklight() {
        this._backlight.update(on => !on);
    }

    setTheme(theme: ThemeId) {
        this._theme.set(theme);
    }

    toggleDarkMode() {
        this._darkMode.update(on => !on);
    }

    private load(): StoredSettings {
        const defaults: StoredSettings = { darkMode: false, theme: DEFAULT_THEME, backlight: true };
        if (!this.isBrowser) return defaults;

        try {
            const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
            return {
                darkMode: stored.darkMode === true,
                theme: isThemeId(stored.theme) ? stored.theme : DEFAULT_THEME,
                backlight: stored.backlight !== false,
            };
        } catch {
            return defaults; // unreadable or storage unavailable
        }
    }

    private save(settings: StoredSettings) {
        if (!this.isBrowser) return;

        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
        } catch {
            // Storage full or blocked: the setting just won't persist.
        }
    }
}
