import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import { KeyEvent } from '../models/keypress.models';

@Injectable({
    providedIn: 'root'
})
export class KeyboardService {
    private keyStream = new Subject<KeyEvent>();
    private captures: ((event: KeyEvent) => void)[] = [];

    keyEvents$ = this.keyStream.asObservable();

    emitKey(event: KeyEvent) {
        // While a modal notice is up, the newest one gets every key instead of
        // the apps, so nothing else can be done until it is dismissed.
        const capture = this.captures[this.captures.length - 1];
        if (capture) {
            capture(event);
            return;
        }

        this.keyStream.next(event);
    }

    /**
     * Takes every key press for `handler` instead of the apps, until the
     * returned function is called. Use it for modal notices, which can only be
     * dismissed (with {@link dismissesNotice}).
     */
    capture(handler: (event: KeyEvent) => void): () => void {
        this.captures.push(handler);
        return () => {
            this.captures = this.captures.filter(h => h !== handler);
        };
    }
}

/** Back and Decline dismiss a modal notice. */
export function dismissesNotice(event: KeyEvent): boolean {
    return event.id === 'back' || event.id === 'decline';
}
