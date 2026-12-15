import { Injectable, signal } from '@angular/core';

/**
 * The number being typed on the home screen. While it isn't empty the number
 * modal is open.
 */
@Injectable({
    providedIn: 'root'
})
export class DialerService {
    private readonly _number = signal('');
    readonly number = this._number.asReadonly();

    append(char: string) {
        this._number.update(n => n + char);
    }

    /** Removes the last character. */
    backspace() {
        this._number.update(n => n.slice(0, -1));
    }

    clear() {
        this._number.set('');
    }
}
