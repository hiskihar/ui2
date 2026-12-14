import { Injectable, inject, signal } from '@angular/core';
import { KeyboardService, dismissesNotice } from './keyboard.service';
import { DialerService } from './dialer.service';
import { OsStateService } from './os-state.service';
import { KeyEvent } from '../models/keypress.models';

/** The lock screen's modal closes after this long without any key press. */
export const LOCK_MODAL_MS = 5_000;
/** A locked phone turns its screen off after this long without any key press. */
export const SCREEN_OFF_MS = 10_000;

/** How long the "Keypad locked / unlocked" notice stays up. */
export const NOTICE_MS = 2_000;

/** What the lock screen's modal says. */
export type LockMessage = 'press-unlock' | 'press-star';

/**
 * Whether the phone is locked and whether its screen is on. The phone starts
 * locked with the screen off.
 *
 * - Any key wakes a dark screen to the lock screen (that key does nothing else).
 * - Select then `*` unlocks. Select alone says "Now press *"; any other key
 *   says how to unlock.
 * - The modal closes after 5 s and the screen goes dark after 10 s, both
 *   counted from the last key press.
 */
@Injectable({
    providedIn: 'root'
})
export class LockService {
    private keyboard = inject(KeyboardService);
    private osState = inject(OsStateService);
    private dialer = inject(DialerService);
    /** When Select was last pressed on the home screen, for Select + * locking. */
    private selectedAt: number | null = null;

    private readonly _screenOn = signal(false);
    private readonly _locked = signal(true);
    private readonly _message = signal<LockMessage | null>(null);

    readonly screenOn = this._screenOn.asReadonly();
    readonly locked = this._locked.asReadonly();
    /** The modal on the lock screen, or null while it is closed. */
    readonly message = this._message.asReadonly();

    private readonly _notice = signal<'locked' | 'unlocked' | null>(null);
    /** The "Keypad locked / unlocked" notice, for 2 s after each lock or unlock. */
    readonly notice = this._notice.asReadonly();
    private noticeTimer?: ReturnType<typeof setTimeout>;
    private releaseCapture?: () => void;

    private modalTimer?: ReturnType<typeof setTimeout>;
    private sleepTimer?: ReturnType<typeof setTimeout>;

    constructor() {
        this.keyboard.keyEvents$.subscribe(event => this.onKey(event));
    }

    /**
     * Call the moment any key goes down: turns the screen on and restarts the
     * 10 seconds before a locked phone turns it off again.
     */
    wake() {
        this._screenOn.set(true);
        if (this._locked()) this.restartSleepTimer();
    }

    private onKey(event: KeyEvent) {
        this.wake();

        if (!this._locked()) {
            this.onKeyUnlocked(event);
            return;
        }

        if (event.id === 'select') {
            this.showMessage('press-star');
        } else if (event.id === '*' && this._message() === 'press-star') {
            this.unlock();
        } else {
            this.showMessage('press-unlock');
        }
    }

    /** Select on the home screen, then * within 5 s, locks the phone. */
    private onKeyUnlocked(event: KeyEvent) {
        const selectedAt = this.selectedAt;
        this.selectedAt = null;

        if (event.id === 'select' && this.osState.activeApp() === 'home' && !this.dialer.number()) {
            // The home screen's own handler opens the menu after this.
            this.selectedAt = event.timestamp;
        } else if (event.id === '*' && selectedAt !== null && event.timestamp - selectedAt <= LOCK_MODAL_MS) {
            this.lockPhone();
        }
    }

    private lockPhone() {
        this.osState.goHome();
        this.showNotice('locked');
        this._locked.set(true);
        this._message.set(null);
        this.restartSleepTimer();
    }

    private showMessage(message: LockMessage) {
        this.hideNotice();
        this._message.set(message);
        clearTimeout(this.modalTimer);
        this.modalTimer = setTimeout(() => this._message.set(null), LOCK_MODAL_MS);
    }

    private showNotice(notice: 'locked' | 'unlocked') {
        this.hideNotice();
        this._notice.set(notice);
        this.noticeTimer = setTimeout(() => this.hideNotice(), NOTICE_MS);
        // A modal: no key does anything else until it is gone; Back / Decline dismiss it.
        this.releaseCapture = this.keyboard.capture(event => {
            if (dismissesNotice(event)) this.hideNotice();
        });
    }

    private hideNotice() {
        this._notice.set(null);
        clearTimeout(this.noticeTimer);
        this.releaseCapture?.();
        this.releaseCapture = undefined;
    }

    private unlock() {
        this.showNotice('unlocked');
        this._locked.set(false);
        this._message.set(null);
        clearTimeout(this.modalTimer);
        clearTimeout(this.sleepTimer);
    }

    private restartSleepTimer() {
        clearTimeout(this.sleepTimer);
        this.sleepTimer = setTimeout(() => {
            this._screenOn.set(false);
            this._message.set(null);
            this.hideNotice();
            clearTimeout(this.modalTimer);
        }, SCREEN_OFF_MS);
    }
}
