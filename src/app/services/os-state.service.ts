import { Injectable, signal } from '@angular/core';

export type AppState = 'home' | 'menu' | 'settings' | 'contacts';

@Injectable({
    providedIn: 'root'
})
export class OsStateService {
    readonly activeApp = signal<AppState>('home');

    openApp(app: AppState) {
        this.activeApp.set(app);
    }
}