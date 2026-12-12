import { Injectable, signal } from '@angular/core';

export type AppState = 'home' | 'menu' | 'settings' | 'themes' | 'contacts' | 'shutdown';

@Injectable({
    providedIn: 'root'
})
export class OsStateService {
    private readonly _isPoweredOn = signal<boolean>(true);
    private readonly _activeApp = signal<AppState>('home');

    readonly isTurnedOn = this._isPoweredOn.asReadonly();
    readonly activeApp = this._activeApp.asReadonly();

    /**
     * Navigates to a specific application/view
     */
    openApp(app: AppState) {
        if (!this._isPoweredOn()) return;
        this._activeApp.set(app);
    }

    /**
     * Global "Back to Home" utility
     */
    goHome() {
        if (this._activeApp() !== 'home') {
            this._activeApp.set('home');
        }
    }

    /**
     * Triggered by the extraLongPress on the decline key
     */
    powerOff() {
        console.log('Shutting down...');
        this._activeApp.set('shutdown');
        
        setTimeout(() => {
            this._isPoweredOn.set(false);
            console.log('Power off.');
        }, 3000);
    }

    /**
     * Power on sequence
     */
    powerOn() {
        this._isPoweredOn.set(true);
        this._activeApp.set('home');
    }
}