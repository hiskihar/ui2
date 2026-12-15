import { Injectable, signal } from '@angular/core';
import { Contact } from '../models/contact.models';

export type CallTarget = Contact;

export type AppState = 'home' | 'menu' | 'settings' | 'themes' | 'contacts' | 'gallery' | 'store' | 'internet' | 'messages' | 'call' | 'shutdown';

@Injectable({
    providedIn: 'root'
})
export class OsStateService {
    private readonly _isPoweredOn = signal<boolean>(true);
    private readonly _activeApp = signal<AppState>('home');

    readonly isTurnedOn = this._isPoweredOn.asReadonly();
    readonly activeApp = this._activeApp.asReadonly();

    private readonly _currentCall = signal<CallTarget | null>(null);
    /** Who the call screen is calling (or in a call with). */
    readonly currentCall = this._currentCall.asReadonly();

    /**
     * Opens the call screen for the given contact
     */
    startCall(target: CallTarget) {
        if (!this._isPoweredOn()) return;
        this._currentCall.set(target);
        this._activeApp.set('call');
    }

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